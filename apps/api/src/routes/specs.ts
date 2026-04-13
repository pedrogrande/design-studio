/** @format */

import { Hono } from "hono";
import { eq, isNull, and, desc, inArray } from "drizzle-orm";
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
} from "@agent-design/db";
import { CreateSpecSchema, UpdateSpecSchema } from "@agent-design/shared";
import { getDb } from "../lib/db.js";
import {
  calculateLayerCompletion,
  calculateOverallCompletion,
} from "../lib/completion.js";
import type { AppEnv } from "../types.js";
import { STUB_USER_ID } from "../types.js";

export const specsRouter = new Hono<AppEnv>();

// GET /specs — list all non-deleted specs with completion %
specsRouter.get("/", async (c) => {
  try {
    const db = getDb(c.env.DATABASE_URL);

    const specs = await db
      .select()
      .from(agentSpecs)
      .where(isNull(agentSpecs.deletedAt))
      .orderBy(desc(agentSpecs.createdAt));

    if (specs.length === 0) {
      return c.json({ data: [] }, 200);
    }

    const specIds = specs.map((s) => s.id);

    // Fetch stored completion percentages for all layers in parallel
    const [l1, l2, l3, l4, l5, l6, l7, l8, l9] = await Promise.all([
      db
        .select({
          specId: layerPurpose.specId,
          pct: layerPurpose.completionPercentage,
        })
        .from(layerPurpose)
        .where(inArray(layerPurpose.specId, specIds)),
      db
        .select({
          specId: layerIdentity.specId,
          pct: layerIdentity.completionPercentage,
        })
        .from(layerIdentity)
        .where(inArray(layerIdentity.specId, specIds)),
      db
        .select({
          specId: layerSpecification.specId,
          pct: layerSpecification.completionPercentage,
        })
        .from(layerSpecification)
        .where(inArray(layerSpecification.specId, specIds)),
      db
        .select({
          specId: layerContext.specId,
          pct: layerContext.completionPercentage,
        })
        .from(layerContext)
        .where(inArray(layerContext.specId, specIds)),
      db
        .select({
          specId: layerTrust.specId,
          pct: layerTrust.completionPercentage,
        })
        .from(layerTrust)
        .where(inArray(layerTrust.specId, specIds)),
      db
        .select({
          specId: layerSafety.specId,
          pct: layerSafety.completionPercentage,
        })
        .from(layerSafety)
        .where(inArray(layerSafety.specId, specIds)),
      db
        .select({
          specId: layerEcosystem.specId,
          pct: layerEcosystem.completionPercentage,
        })
        .from(layerEcosystem)
        .where(inArray(layerEcosystem.specId, specIds)),
      db
        .select({
          specId: layerImprovement.specId,
          pct: layerImprovement.completionPercentage,
        })
        .from(layerImprovement)
        .where(inArray(layerImprovement.specId, specIds)),
      db
        .select({
          specId: layerHumanEnrichment.specId,
          pct: layerHumanEnrichment.completionPercentage,
        })
        .from(layerHumanEnrichment)
        .where(inArray(layerHumanEnrichment.specId, specIds)),
    ]);

    const toMap = (rows: { specId: string; pct: number | null }[]) =>
      new Map(rows.map((r) => [r.specId, r.pct ?? 0]));

    const maps = [
      toMap(l1),
      toMap(l2),
      toMap(l3),
      toMap(l4),
      toMap(l5),
      toMap(l6),
      toMap(l7),
      toMap(l8),
      toMap(l9),
    ];

    const data = specs.map((spec) => {
      const layerPcts = maps.map((m) => m.get(spec.id) ?? 0);
      return {
        id: spec.id,
        name: spec.name,
        slug: spec.slug,
        status: spec.status,
        phase: spec.phase,
        tags: spec.tags,
        createdAt: spec.createdAt.toISOString(),
        updatedAt: spec.updatedAt.toISOString(),
        completionPercentage: calculateOverallCompletion(layerPcts),
      };
    });

    return c.json({ data }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// POST /specs — create a new spec
specsRouter.post("/", async (c) => {
  try {
    const parseResult = CreateSpecSchema.safeParse(await c.req.json());
    if (!parseResult.success) {
      return c.json(
        { error: "Validation failed", issues: parseResult.error.issues },
        400,
      );
    }

    const db = getDb(c.env.DATABASE_URL);
    const id = crypto.randomUUID();
    const now = new Date();

    const [spec] = await db
      .insert(agentSpecs)
      .values({
        id,
        ...parseResult.data,
        createdBy: STUB_USER_ID,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      specId: id,
      action: "spec.created",
      actorId: STUB_USER_ID,
      details: { after: spec },
    });

    return c.json({ data: spec }, 201);
  } catch (error) {
    const err = error as {
      code?: string;
      constraint?: string;
      message?: string;
    };
    if (
      err.code === "23505" ||
      (err.constraint && err.constraint.includes("slug")) ||
      (err.message && err.message.toLowerCase().includes("unique"))
    ) {
      return c.json({ error: "A spec with this slug already exists" }, 409);
    }
    return c.json({ error: "Internal server error" }, 500);
  }
});

// GET /specs/:id/completion — return CompletionStatus (before /:id to avoid shadowing)
specsRouter.get("/:id/completion", async (c) => {
  try {
    const id = c.req.param("id");
    const db = getDb(c.env.DATABASE_URL);

    const specRows = await db
      .select({ id: agentSpecs.id })
      .from(agentSpecs)
      .where(and(eq(agentSpecs.id, id), isNull(agentSpecs.deletedAt)))
      .limit(1);

    if (specRows.length === 0) {
      return c.json({ error: "Not found" }, 404);
    }

    const [l1, l2, l3, l4, l5, l6, l7, l8, l9] = await Promise.all([
      db
        .select()
        .from(layerPurpose)
        .where(eq(layerPurpose.specId, id))
        .limit(1),
      db
        .select()
        .from(layerIdentity)
        .where(eq(layerIdentity.specId, id))
        .limit(1),
      db
        .select()
        .from(layerSpecification)
        .where(eq(layerSpecification.specId, id))
        .limit(1),
      db
        .select()
        .from(layerContext)
        .where(eq(layerContext.specId, id))
        .limit(1),
      db.select().from(layerTrust).where(eq(layerTrust.specId, id)).limit(1),
      db.select().from(layerSafety).where(eq(layerSafety.specId, id)).limit(1),
      db
        .select()
        .from(layerEcosystem)
        .where(eq(layerEcosystem.specId, id))
        .limit(1),
      db
        .select()
        .from(layerImprovement)
        .where(eq(layerImprovement.specId, id))
        .limit(1),
      db
        .select()
        .from(layerHumanEnrichment)
        .where(eq(layerHumanEnrichment.specId, id))
        .limit(1),
    ]);

    const layerRows = [
      l1[0] ?? null,
      l2[0] ?? null,
      l3[0] ?? null,
      l4[0] ?? null,
      l5[0] ?? null,
      l6[0] ?? null,
      l7[0] ?? null,
      l8[0] ?? null,
      l9[0] ?? null,
    ];

    const layerPercentages = layerRows.map((row, idx) =>
      row
        ? calculateLayerCompletion(row as Record<string, unknown>, idx + 1)
        : 0,
    );

    return c.json(
      {
        data: {
          specId: id,
          overall: calculateOverallCompletion(layerPercentages),
          layers: {
            1: layerPercentages[0] ?? 0,
            2: layerPercentages[1] ?? 0,
            3: layerPercentages[2] ?? 0,
            4: layerPercentages[3] ?? 0,
            5: layerPercentages[4] ?? 0,
            6: layerPercentages[5] ?? 0,
            7: layerPercentages[6] ?? 0,
            8: layerPercentages[7] ?? 0,
            9: layerPercentages[8] ?? 0,
          },
        },
      },
      200,
    );
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// GET /specs/:id — full spec with all layer data
specsRouter.get("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = getDb(c.env.DATABASE_URL);

    const specRows = await db
      .select()
      .from(agentSpecs)
      .where(and(eq(agentSpecs.id, id), isNull(agentSpecs.deletedAt)))
      .limit(1);

    if (specRows.length === 0) {
      return c.json({ error: "Not found" }, 404);
    }

    const spec = specRows[0]!;

    const [l1, l2, l3, l4, l5, l6, l7, l8, l9, criteria] = await Promise.all([
      db
        .select()
        .from(layerPurpose)
        .where(eq(layerPurpose.specId, id))
        .limit(1),
      db
        .select()
        .from(layerIdentity)
        .where(eq(layerIdentity.specId, id))
        .limit(1),
      db
        .select()
        .from(layerSpecification)
        .where(eq(layerSpecification.specId, id))
        .limit(1),
      db
        .select()
        .from(layerContext)
        .where(eq(layerContext.specId, id))
        .limit(1),
      db.select().from(layerTrust).where(eq(layerTrust.specId, id)).limit(1),
      db.select().from(layerSafety).where(eq(layerSafety.specId, id)).limit(1),
      db
        .select()
        .from(layerEcosystem)
        .where(eq(layerEcosystem.specId, id))
        .limit(1),
      db
        .select()
        .from(layerImprovement)
        .where(eq(layerImprovement.specId, id))
        .limit(1),
      db
        .select()
        .from(layerHumanEnrichment)
        .where(eq(layerHumanEnrichment.specId, id))
        .limit(1),
      db
        .select()
        .from(acceptanceCriteria)
        .where(eq(acceptanceCriteria.specId, id))
        .orderBy(acceptanceCriteria.criterionNumber),
    ]);

    return c.json(
      {
        data: {
          ...spec,
          layers: {
            1: l1[0] ?? null,
            2: l2[0] ?? null,
            3: l3[0] ? { ...l3[0], criteria } : null,
            4: l4[0] ?? null,
            5: l5[0] ?? null,
            6: l6[0] ?? null,
            7: l7[0] ?? null,
            8: l8[0] ?? null,
            9: l9[0] ?? null,
          },
        },
      },
      200,
    );
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// PATCH /specs/:id — partial update
specsRouter.patch("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const parseResult = UpdateSpecSchema.safeParse(await c.req.json());
    if (!parseResult.success) {
      return c.json(
        { error: "Validation failed", issues: parseResult.error.issues },
        400,
      );
    }

    const db = getDb(c.env.DATABASE_URL);

    const existing = await db
      .select()
      .from(agentSpecs)
      .where(and(eq(agentSpecs.id, id), isNull(agentSpecs.deletedAt)))
      .limit(1);

    if (existing.length === 0) {
      return c.json({ error: "Not found" }, 404);
    }

    const [updated] = await db
      .update(agentSpecs)
      .set({
        ...parseResult.data,
        updatedAt: new Date(),
        updatedBy: STUB_USER_ID,
      })
      .where(eq(agentSpecs.id, id))
      .returning();

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      specId: id,
      action: "spec.updated",
      actorId: STUB_USER_ID,
      details: { before: existing[0], after: updated },
    });

    return c.json({ data: updated }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// DELETE /specs/:id — soft delete
specsRouter.delete("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = getDb(c.env.DATABASE_URL);

    const existing = await db
      .select()
      .from(agentSpecs)
      .where(and(eq(agentSpecs.id, id), isNull(agentSpecs.deletedAt)))
      .limit(1);

    if (existing.length === 0) {
      return c.json({ error: "Not found" }, 404);
    }

    await db
      .update(agentSpecs)
      .set({ deletedAt: new Date(), deletedBy: STUB_USER_ID })
      .where(eq(agentSpecs.id, id));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      specId: id,
      action: "spec.deleted",
      actorId: STUB_USER_ID,
      details: { before: existing[0] },
    });

    return c.json({ data: { success: true } }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});
