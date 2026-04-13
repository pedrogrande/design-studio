/** @format */

import { Hono } from "hono";
import { eq, and, isNull } from "drizzle-orm";
import type { Context } from "hono";

interface SafeParseSchema {
  safeParse(
    data: unknown,
  ):
    | { success: true; data: Record<string, unknown> }
    | { success: false; error: { issues: unknown[] } };
}
import {
  agentSpecs,
  layerPurpose,
  layerIdentity,
  layerSpecification,
  layerContext,
  layerTrust,
  layerSafety,
  layerEcosystem,
  layerImprovement,
  layerHumanEnrichment,
  acceptanceCriteria,
  auditLog,
  type DbInstance,
} from "@agent-design/db";
import {
  UpdateLayerPurposeSchema,
  UpdateLayerIdentitySchema,
  UpdateLayerSpecificationSchema,
  UpdateLayerContextSchema,
  UpdateLayerTrustSchema,
  UpdateLayerSafetySchema,
  UpdateLayerEcosystemSchema,
  UpdateLayerImprovementSchema,
  UpdateLayerHumanEnrichmentSchema,
  CreateAcceptanceCriterionSchema,
} from "@agent-design/shared";
import { getDb } from "../lib/db.js";
import { calculateLayerCompletion } from "../lib/completion.js";
import type { AppEnv } from "../types.js";
import { STUB_USER_ID } from "../types.js";

export const layersRouter = new Hono<AppEnv>();

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

function stripUndefined(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  );
}

async function verifySpec(db: DbInstance, specId: string): Promise<boolean> {
  const rows = await db
    .select({ id: agentSpecs.id })
    .from(agentSpecs)
    .where(and(eq(agentSpecs.id, specId), isNull(agentSpecs.deletedAt)))
    .limit(1);
  return rows.length > 0;
}

async function insertAudit(
  db: DbInstance,
  specId: string,
  action: string,
  details: unknown,
): Promise<void> {
  await db.insert(auditLog).values({
    id: crypto.randomUUID(),
    specId,
    action,
    actorId: STUB_USER_ID,
    details: details as Record<string, unknown>,
  });
}

/**
 * Generic PATCH handler for any layer table.
 * Fetches the existing row, merges with incoming data, re-calculates completion,
 * then upserts and inserts an audit entry.
 */
async function handleLayerPatch(
  c: Context<AppEnv>,
  layerNumber: number,
  schema: SafeParseSchema,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  table: any,
  notNullDefaults: Record<string, string> = {},
): Promise<Response> {
  try {
    const specId = c.req.param("id") as string;
    const parseResult = schema.safeParse(await c.req.json());
    if (!parseResult.success) {
      return c.json(
        { error: "Validation failed", issues: parseResult.error.issues },
        400,
      );
    }

    const db = getDb(c.env.DATABASE_URL);

    if (!(await verifySpec(db, specId))) {
      return c.json({ error: "Not found" }, 404);
    }

    const existing = await db
      .select()
      .from(table)
      .where(eq(table.specId, specId))
      .limit(1);

    const provided = stripUndefined(
      parseResult.data as Record<string, unknown>,
    );
    const merged = { ...(existing[0] ?? {}), ...provided };
    const completion = calculateLayerCompletion(
      merged as Record<string, unknown>,
      layerNumber,
    );

    const insertValues = {
      specId,
      ...notNullDefaults,
      ...provided,
      completionPercentage: completion,
      lastUpdated: new Date(),
    };

    const updateSet = {
      ...provided,
      completionPercentage: completion,
      lastUpdated: new Date(),
    };

    const [upserted] = await db
      .insert(table)
      .values(insertValues)
      .onConflictDoUpdate({ target: table.specId, set: updateSet })
      .returning();

    await insertAudit(db, specId as string, `layer.${layerNumber}.updated`, {
      after: upserted,
    });

    return c.json({ data: upserted }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
}

// ---------------------------------------------------------------------------
// Layer 1 — Purpose
// ---------------------------------------------------------------------------

layersRouter.patch("/:id/layers/1", (c) =>
  handleLayerPatch(c, 1, UpdateLayerPurposeSchema, layerPurpose, {
    humanNeed: "",
    goal: "",
  }),
);

// ---------------------------------------------------------------------------
// Layer 2 — Identity
// ---------------------------------------------------------------------------

layersRouter.patch("/:id/layers/2", (c) =>
  handleLayerPatch(c, 2, UpdateLayerIdentitySchema, layerIdentity, {
    roleArchetype: "",
    cognitiveOrientation: "",
  }),
);

// ---------------------------------------------------------------------------
// Layer 3 — Specification
// ---------------------------------------------------------------------------

layersRouter.patch("/:id/layers/3", (c) =>
  handleLayerPatch(c, 3, UpdateLayerSpecificationSchema, layerSpecification),
);

// POST /specs/:id/layers/3/criteria
layersRouter.post("/:id/layers/3/criteria", async (c) => {
  try {
    const specId = c.req.param("id");
    const parseResult = CreateAcceptanceCriterionSchema.safeParse(
      await c.req.json(),
    );
    if (!parseResult.success) {
      return c.json(
        { error: "Validation failed", issues: parseResult.error.issues },
        400,
      );
    }

    const db = getDb(c.env.DATABASE_URL);

    if (!(await verifySpec(db, specId))) {
      return c.json({ error: "Not found" }, 404);
    }

    const id = crypto.randomUUID();
    await db.insert(acceptanceCriteria).values({
      id,
      specId,
      criterionNumber: parseResult.data.criterionNumber,
      criterion: parseResult.data.criterion,
    });

    await insertAudit(db, specId, "layer.3.criterion.created", {
      criterionId: id,
      after: parseResult.data,
    });

    return c.json({ data: { id, ...parseResult.data } }, 201);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// DELETE /specs/:id/layers/3/criteria/:criterionId
layersRouter.delete("/:id/layers/3/criteria/:criterionId", async (c) => {
  try {
    const specId = c.req.param("id");
    const criterionId = c.req.param("criterionId");
    const db = getDb(c.env.DATABASE_URL);

    if (!(await verifySpec(db, specId))) {
      return c.json({ error: "Not found" }, 404);
    }

    const existing = await db
      .select()
      .from(acceptanceCriteria)
      .where(
        and(
          eq(acceptanceCriteria.id, criterionId),
          eq(acceptanceCriteria.specId, specId),
        ),
      )
      .limit(1);

    if (existing.length === 0) {
      return c.json({ error: "Not found" }, 404);
    }

    await db
      .delete(acceptanceCriteria)
      .where(eq(acceptanceCriteria.id, criterionId));

    await insertAudit(db, specId, "layer.3.criterion.deleted", {
      before: existing[0],
    });

    return c.json({ data: { success: true } }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// ---------------------------------------------------------------------------
// Layer 4 — Context
// ---------------------------------------------------------------------------

layersRouter.patch("/:id/layers/4", (c) =>
  handleLayerPatch(c, 4, UpdateLayerContextSchema, layerContext),
);

// ---------------------------------------------------------------------------
// Layer 5 — Trust
// ---------------------------------------------------------------------------

layersRouter.patch("/:id/layers/5", (c) =>
  handleLayerPatch(c, 5, UpdateLayerTrustSchema, layerTrust),
);

// ---------------------------------------------------------------------------
// Layer 6 — Safety
// ---------------------------------------------------------------------------

layersRouter.patch("/:id/layers/6", (c) =>
  handleLayerPatch(c, 6, UpdateLayerSafetySchema, layerSafety),
);

// ---------------------------------------------------------------------------
// Layer 7 — Ecosystem
// ---------------------------------------------------------------------------

layersRouter.patch("/:id/layers/7", (c) =>
  handleLayerPatch(c, 7, UpdateLayerEcosystemSchema, layerEcosystem),
);

// ---------------------------------------------------------------------------
// Layer 8 — Improvement
// ---------------------------------------------------------------------------

layersRouter.patch("/:id/layers/8", (c) =>
  handleLayerPatch(c, 8, UpdateLayerImprovementSchema, layerImprovement),
);

// ---------------------------------------------------------------------------
// Layer 9 — Human Enrichment
// ---------------------------------------------------------------------------

layersRouter.patch("/:id/layers/9", (c) =>
  handleLayerPatch(
    c,
    9,
    UpdateLayerHumanEnrichmentSchema,
    layerHumanEnrichment,
  ),
);
