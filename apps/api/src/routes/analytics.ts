/** @format */

import { Hono } from "hono";
import { eq, and, isNull } from "drizzle-orm";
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
  tasks,
  auditLog,
} from "@agent-design/db";
import { getDb } from "../lib/db.js";
import type { AppEnv } from "../types.js";

export const analyticsRouter = new Hono<AppEnv>();

// GET /specs/:id/analytics — aggregated analytics for a spec
analyticsRouter.get("/:id/analytics", async (c) => {
  try {
    const id = c.req.param("id");
    const db = getDb(c.env.DATABASE_URL);

    const specRows = await db
      .select({
        id: agentSpecs.id,
        name: agentSpecs.name,
        status: agentSpecs.status,
        createdAt: agentSpecs.createdAt,
        updatedAt: agentSpecs.updatedAt,
      })
      .from(agentSpecs)
      .where(and(eq(agentSpecs.id, id), isNull(agentSpecs.deletedAt)))
      .limit(1);

    if (specRows.length === 0) {
      return c.json({ error: "Not found" }, 404);
    }

    const spec = specRows[0]!;

    // Run all independent queries in parallel
    const [
      versionRows,
      l1,
      l2,
      l3,
      l4,
      l5,
      l6,
      l7,
      l8,
      l9,
      taskRows,
      auditRows,
    ] = await Promise.all([
      db
        .select({ id: specVersions.id })
        .from(specVersions)
        .where(eq(specVersions.specId, id)),
      db
        .select({ pct: layerPurpose.completionPercentage })
        .from(layerPurpose)
        .where(eq(layerPurpose.specId, id))
        .limit(1),
      db
        .select({ pct: layerIdentity.completionPercentage })
        .from(layerIdentity)
        .where(eq(layerIdentity.specId, id))
        .limit(1),
      db
        .select({ pct: layerSpecification.completionPercentage })
        .from(layerSpecification)
        .where(eq(layerSpecification.specId, id))
        .limit(1),
      db
        .select({ pct: layerContext.completionPercentage })
        .from(layerContext)
        .where(eq(layerContext.specId, id))
        .limit(1),
      db
        .select({ pct: layerTrust.completionPercentage })
        .from(layerTrust)
        .where(eq(layerTrust.specId, id))
        .limit(1),
      db
        .select({ pct: layerSafety.completionPercentage })
        .from(layerSafety)
        .where(eq(layerSafety.specId, id))
        .limit(1),
      db
        .select({ pct: layerEcosystem.completionPercentage })
        .from(layerEcosystem)
        .where(eq(layerEcosystem.specId, id))
        .limit(1),
      db
        .select({ pct: layerImprovement.completionPercentage })
        .from(layerImprovement)
        .where(eq(layerImprovement.specId, id))
        .limit(1),
      db
        .select({ pct: layerHumanEnrichment.completionPercentage })
        .from(layerHumanEnrichment)
        .where(eq(layerHumanEnrichment.specId, id))
        .limit(1),
      db
        .select({ status: tasks.status })
        .from(tasks)
        .where(eq(tasks.specId, id)),
      db
        .select({ action: auditLog.action })
        .from(auditLog)
        .where(eq(auditLog.specId, id)),
    ]);

    // Layer completion
    const layerPcts = [l1, l2, l3, l4, l5, l6, l7, l8, l9].map(
      (rows) => rows[0]?.pct ?? 0,
    );
    const overall = Math.floor(layerPcts.reduce((sum, p) => sum + p, 0) / 9);
    const layers = {
      "1": layerPcts[0],
      "2": layerPcts[1],
      "3": layerPcts[2],
      "4": layerPcts[3],
      "5": layerPcts[4],
      "6": layerPcts[5],
      "7": layerPcts[6],
      "8": layerPcts[7],
      "9": layerPcts[8],
    };

    // Task counts
    const pending = taskRows.filter((t) => t.status === "pending").length;
    const running = taskRows.filter((t) => t.status === "running").length;
    const completed = taskRows.filter((t) => t.status === "completed").length;
    const failed = taskRows.filter((t) => t.status === "failed").length;
    const total = taskRows.length;
    const successRate =
      completed + failed > 0
        ? Math.round((completed / (completed + failed)) * 1000) / 10
        : null;

    // AI suggestion counts
    const suggestionsRequested = auditRows.filter(
      (a) => a.action === "ai_suggestion_requested",
    ).length;
    const suggestionsAccepted = auditRows.filter(
      (a) => a.action === "ai_suggestion_accepted",
    ).length;
    const suggestionsRejected = auditRows.filter(
      (a) => a.action === "ai_suggestion_rejected",
    ).length;
    const acceptanceRate =
      suggestionsAccepted + suggestionsRejected > 0
        ? Math.round(
            (suggestionsAccepted /
              (suggestionsAccepted + suggestionsRejected)) *
              1000,
          ) / 10
        : null;

    return c.json(
      {
        data: {
          specId: spec.id,
          specName: spec.name,
          specStatus: spec.status,
          createdAt: spec.createdAt,
          updatedAt: spec.updatedAt,
          versionCount: versionRows.length,
          completion: { overall, layers },
          tasks: { total, pending, running, completed, failed, successRate },
          ai: {
            suggestionsRequested,
            suggestionsAccepted,
            suggestionsRejected,
            acceptanceRate,
          },
        },
      },
      200,
    );
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});
