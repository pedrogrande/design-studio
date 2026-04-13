/** @format */

import { Hono } from "hono";
import { eq, isNull, and } from "drizzle-orm";
import { agentSpecs, auditLog } from "@agent-design/db";
import {
  AiCompletionRequestSchema,
  AiDecisionSchema,
} from "@agent-design/shared";
import { getDb } from "../lib/db.js";
import type { AppEnv } from "../types.js";
import { STUB_USER_ID } from "../types.js";

export const completionRouter = new Hono<AppEnv>();

// POST /specs/:id/complete — proxy completion request to AI service
completionRouter.post("/:id/complete", async (c) => {
  try {
    const id = c.req.param("id");
    const db = getDb(c.env.DATABASE_URL);

    // Validate request body
    const parseResult = AiCompletionRequestSchema.safeParse(await c.req.json());
    if (!parseResult.success) {
      return c.json({ error: parseResult.error.flatten() }, 400);
    }
    const body = parseResult.data;

    // Verify spec exists
    const [spec] = await db
      .select()
      .from(agentSpecs)
      .where(and(eq(agentSpecs.id, id), isNull(agentSpecs.deletedAt)))
      .limit(1);

    if (!spec) {
      return c.json({ error: "Spec not found" }, 404);
    }

    // Build specContext — body takes priority over derived context
    const specContext = { name: spec.name, ...body.specContext };

    // Proxy to AI service
    let aiResponse: Response;
    try {
      aiResponse = await fetch(`${c.env.AI_SERVICE_URL}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          specId: id,
          layerNumber: body.layerNumber,
          fieldName: body.fieldName,
          currentValue: body.currentValue ?? null,
          layerContext: body.layerContext ?? null,
          specContext,
        }),
      });
    } catch {
      return c.json({ error: "AI service unavailable" }, 502);
    }

    if (!aiResponse.ok) {
      return c.json({ error: "AI service unavailable" }, 502);
    }

    const aiData = (await aiResponse.json()) as {
      specId: string;
      layerNumber: number;
      suggestions: Array<{
        fieldName: string;
        suggestedValue: string;
        reasoning: string;
        confidence: number;
      }>;
      agentThoughts?: string | null;
    };

    // Insert audit log row
    await db.insert(auditLog).values({
      specId: id,
      action: "ai_suggestion_requested",
      actorId: STUB_USER_ID,
      details: {
        layerNumber: body.layerNumber,
        fieldName: body.fieldName,
        suggestionCount: aiData.suggestions.length,
      },
    });

    return c.json(
      {
        data: {
          specId: aiData.specId,
          layerNumber: aiData.layerNumber,
          suggestions: aiData.suggestions,
          agentThoughts: aiData.agentThoughts ?? null,
        },
      },
      200,
    );
  } catch (err) {
    console.error(err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// POST /specs/:id/complete/decision — record accept/reject decision in audit log
completionRouter.post("/:id/complete/decision", async (c) => {
  try {
    const id = c.req.param("id");
    const db = getDb(c.env.DATABASE_URL);

    // Validate request body
    const parseResult = AiDecisionSchema.safeParse(await c.req.json());
    if (!parseResult.success) {
      return c.json({ error: parseResult.error.flatten() }, 400);
    }
    const body = parseResult.data;

    // Verify spec exists
    const [spec] = await db
      .select()
      .from(agentSpecs)
      .where(and(eq(agentSpecs.id, id), isNull(agentSpecs.deletedAt)))
      .limit(1);

    if (!spec) {
      return c.json({ error: "Spec not found" }, 404);
    }

    const action =
      body.decision === "accepted"
        ? "ai_suggestion_accepted"
        : "ai_suggestion_rejected";

    await db.insert(auditLog).values({
      specId: id,
      action,
      actorId: STUB_USER_ID,
      details: {
        layerNumber: body.layerNumber,
        fieldName: body.fieldName,
        ...(body.acceptedValue !== undefined && {
          acceptedValue: body.acceptedValue,
        }),
        ...(body.reasoning !== undefined && { reasoning: body.reasoning }),
      },
    });

    return c.json({ data: { success: true } }, 200);
  } catch (err) {
    console.error(err);
    return c.json({ error: "Internal server error" }, 500);
  }
});
