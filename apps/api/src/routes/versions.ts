/** @format */

import { Hono } from "hono";
import { eq, desc, max, and, isNull } from "drizzle-orm";
import {
  agentSpecs,
  specVersions,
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
import { CreateVersionSchema } from "@agent-design/shared";
import { getDb } from "../lib/db.js";
import type { AppEnv } from "../types.js";
import { STUB_USER_ID } from "../types.js";

export const versionsRouter = new Hono<AppEnv>();

// GET /specs/:id/versions — list version snapshots
versionsRouter.get("/:id/versions", async (c) => {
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

    const versions = await db
      .select({
        id: specVersions.id,
        versionNumber: specVersions.versionNumber,
        changeNote: specVersions.changeNote,
        createdAt: specVersions.createdAt,
      })
      .from(specVersions)
      .where(eq(specVersions.specId, id))
      .orderBy(desc(specVersions.versionNumber));

    return c.json({ data: versions }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// POST /specs/:id/versions — create snapshot
versionsRouter.post("/:id/versions", async (c) => {
  try {
    const id = c.req.param("id");
    const parseResult = CreateVersionSchema.safeParse(await c.req.json());
    if (!parseResult.success) {
      return c.json(
        { error: "Validation failed", issues: parseResult.error.issues },
        400,
      );
    }

    const db = getDb(c.env.DATABASE_URL);

    const specRows = await db
      .select()
      .from(agentSpecs)
      .where(and(eq(agentSpecs.id, id), isNull(agentSpecs.deletedAt)))
      .limit(1);

    if (specRows.length === 0) {
      return c.json({ error: "Not found" }, 404);
    }

    // Gather all layer data for the snapshot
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

    const snapshot = {
      spec: specRows[0],
      layers: {
        1: l1[0] ?? null,
        2: l2[0] ?? null,
        3: { ...(l3[0] ?? null), criteria },
        4: l4[0] ?? null,
        5: l5[0] ?? null,
        6: l6[0] ?? null,
        7: l7[0] ?? null,
        8: l8[0] ?? null,
        9: l9[0] ?? null,
      },
    };

    // Auto-increment version number
    const [maxRow] = await db
      .select({ maxVer: max(specVersions.versionNumber) })
      .from(specVersions)
      .where(eq(specVersions.specId, id));

    const nextVersion = (maxRow?.maxVer ?? 0) + 1;
    const versionId = crypto.randomUUID();

    await db.insert(specVersions).values({
      id: versionId,
      specId: id,
      versionNumber: nextVersion,
      snapshot,
      changeNote: parseResult.data.changeNote ?? null,
      createdBy: STUB_USER_ID,
    });

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      specId: id,
      action: "version.created",
      actorId: STUB_USER_ID,
      details: {
        versionNumber: nextVersion,
        changeNote: parseResult.data.changeNote ?? null,
      },
    });

    return c.json({ data: { id: versionId, versionNumber: nextVersion } }, 201);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});
