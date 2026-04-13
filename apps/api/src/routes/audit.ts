/** @format */

import { Hono } from "hono";
import { eq, desc, and, isNull } from "drizzle-orm";
import { agentSpecs, auditLog } from "@agent-design/db";
import { getDb } from "../lib/db.js";
import type { AppEnv } from "../types.js";

export const auditRouter = new Hono<AppEnv>();

// GET /specs/:id/audit — list audit entries for a spec, newest first
auditRouter.get("/:id/audit", async (c) => {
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

    const entries = await db
      .select()
      .from(auditLog)
      .where(eq(auditLog.specId, id))
      .orderBy(desc(auditLog.timestamp));

    return c.json({ data: entries }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});
