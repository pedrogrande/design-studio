/** @format */

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

// Re-export entire schema so consumers can import types and table references
// from '@agent-design/db' directly.
export * from "./schema.js";

// Inferred type helpers for consumers
export type AgentSpec = typeof schema.agentSpecs.$inferSelect;
export type NewAgentSpec = typeof schema.agentSpecs.$inferInsert;

export type SpecVersion = typeof schema.specVersions.$inferSelect;
export type NewSpecVersion = typeof schema.specVersions.$inferInsert;

export type AuditLogEntry = typeof schema.auditLog.$inferSelect;
export type NewAuditLogEntry = typeof schema.auditLog.$inferInsert;

export type AcceptanceCriterion = typeof schema.acceptanceCriteria.$inferSelect;
export type NewAcceptanceCriterion =
  typeof schema.acceptanceCriteria.$inferInsert;

export type ReversibilityClassification =
  typeof schema.reversibilityClassifications.$inferSelect;
export type NewReversibilityClassification =
  typeof schema.reversibilityClassifications.$inferInsert;

export type PipelineRelationship =
  typeof schema.pipelineRelationships.$inferSelect;
export type NewPipelineRelationship =
  typeof schema.pipelineRelationships.$inferInsert;

export type PerformanceMetric = typeof schema.performanceMetrics.$inferSelect;
export type NewPerformanceMetric =
  typeof schema.performanceMetrics.$inferInsert;

export type Task = typeof schema.tasks.$inferSelect;
export type NewTask = typeof schema.tasks.$inferInsert;
export type TaskExecutionStep = typeof schema.taskExecutionSteps.$inferSelect;
export type NewTaskExecutionStep =
  typeof schema.taskExecutionSteps.$inferInsert;

// ---------------------------------------------------------------------------
// DB connection helper
// ---------------------------------------------------------------------------

/**
 * Create a Drizzle db instance from a PostgreSQL connection string.
 *
 * Usage:
 *   import { createDb } from '@agent-design/db';
 *   const db = createDb(process.env.DATABASE_URL);
 */
export function createDb(connectionString: string) {
  const client = postgres(connectionString);
  return drizzle(client, { schema });
}

export type DbInstance = ReturnType<typeof createDb>;
