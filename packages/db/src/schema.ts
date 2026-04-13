/** @format */

import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const specStatusEnum = pgEnum("spec_status", [
  "draft",
  "in_review",
  "approved",
  "deprecated",
]);

export const roleArchetypeEnum = pgEnum("role_archetype", [
  "Executor",
  "Reviewer",
  "Orchestrator",
  "Synthesiser",
  "Articulation",
  "Exploration",
]);

export const reversibilityEnum = pgEnum("reversibility", [
  "reversible",
  "partially_reversible",
  "irreversible",
]);

// ---------------------------------------------------------------------------
// Core entity
// ---------------------------------------------------------------------------

export const agentSpecs = pgTable("agent_specs", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  status: specStatusEnum("status").notNull().default("draft"),
  phase: integer("phase"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  updatedBy: uuid("updated_by"),
  approvedBy: uuid("approved_by"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  reviewNotes: text("review_notes"),
  tags: text("tags").array(),
  parentSpecId: uuid("parent_spec_id").references(
    (): AnyPgColumn => agentSpecs.id,
  ),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  deletedBy: uuid("deleted_by"),
});

// ---------------------------------------------------------------------------
// Layer 1 — Purpose
// ---------------------------------------------------------------------------

export const layerPurpose = pgTable("layer_purpose", {
  specId: uuid("spec_id")
    .primaryKey()
    .references(() => agentSpecs.id),
  humanNeed: text("human_need").notNull(),
  humanGain: text("human_gain"),
  goal: text("goal").notNull(),
  successInHumanTerms: text("success_in_human_terms"),
  complementarityBoundary: text("complementarity_boundary"),
  roleArchetype: roleArchetypeEnum("role_archetype"),
  humanInLoopRequirement: text("human_in_loop_requirement"),
  completionPercentage: integer("completion_percentage").default(0),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).defaultNow(),
});

// ---------------------------------------------------------------------------
// Layer 2 — Identity
// ---------------------------------------------------------------------------

export const layerIdentity = pgTable("layer_identity", {
  specId: uuid("spec_id")
    .primaryKey()
    .references(() => agentSpecs.id),
  roleArchetype: varchar("role_archetype", { length: 50 }).notNull(),
  cognitiveOrientation: varchar("cognitive_orientation", {
    length: 50,
  }).notNull(),
  theoryOfMindNeeded: boolean("theory_of_mind_needed").default(false),
  theoryOfMindScope: text("theory_of_mind_scope"),
  primaryCapabilities: text("primary_capabilities").array(),
  coreBeliefs: text("core_beliefs"),
  explicitlyOutOfScope: text("explicitly_out_of_scope").array(),
  completionPercentage: integer("completion_percentage").default(0),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).defaultNow(),
});

// ---------------------------------------------------------------------------
// Layer 3 — Specification
// ---------------------------------------------------------------------------

export const layerSpecification = pgTable("layer_specification", {
  specId: uuid("spec_id")
    .primaryKey()
    .references(() => agentSpecs.id),
  primaryDeliverable: text("primary_deliverable"),
  outputFormat: text("output_format"),
  qualityStandards: text("quality_standards"),
  completionCriteria: text("completion_criteria"),
  completionPercentage: integer("completion_percentage").default(0),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).defaultNow(),
});

// Acceptance criteria — multiple rows per spec
export const acceptanceCriteria = pgTable(
  "acceptance_criteria",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    specId: uuid("spec_id")
      .notNull()
      .references(() => agentSpecs.id),
    criterionNumber: integer("criterion_number").notNull(),
    criterion: text("criterion").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [unique().on(t.specId, t.criterionNumber)],
);

// ---------------------------------------------------------------------------
// Layer 4 — Context
// ---------------------------------------------------------------------------

export const layerContext = pgTable("layer_context", {
  specId: uuid("spec_id")
    .primaryKey()
    .references(() => agentSpecs.id),
  inputSources: text("input_sources").array(),
  contextWindow: text("context_window"),
  priorKnowledge: text("prior_knowledge"),
  dynamicContextSources: text("dynamic_context_sources").array(),
  contextLimitations: text("context_limitations"),
  completionPercentage: integer("completion_percentage").default(0),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).defaultNow(),
});

// ---------------------------------------------------------------------------
// Layer 5 — Trust
// ---------------------------------------------------------------------------

export const layerTrust = pgTable("layer_trust", {
  specId: uuid("spec_id")
    .primaryKey()
    .references(() => agentSpecs.id),
  verificationMethods: text("verification_methods").array(),
  humanCheckpoints: text("human_checkpoints"),
  outputValidation: text("output_validation"),
  uncertaintyHandling: text("uncertainty_handling"),
  trustSignals: text("trust_signals").array(),
  completionPercentage: integer("completion_percentage").default(0),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).defaultNow(),
});

// ---------------------------------------------------------------------------
// Layer 6 — Safety
// ---------------------------------------------------------------------------

export const layerSafety = pgTable("layer_safety", {
  specId: uuid("spec_id")
    .primaryKey()
    .references(() => agentSpecs.id),
  failureModes: text("failure_modes").array(),
  fallbackBehavior: text("fallback_behavior"),
  humanEscalationTriggers: text("human_escalation_triggers").array(),
  boundaryConditions: text("boundary_conditions"),
  completionPercentage: integer("completion_percentage").default(0),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).defaultNow(),
});

// Reversibility classifications — multiple rows per spec
export const reversibilityClassifications = pgTable(
  "reversibility_classifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    specId: uuid("spec_id")
      .notNull()
      .references(() => agentSpecs.id),
    action: text("action").notNull(),
    reversibility: reversibilityEnum("reversibility"),
    humanGateRequired: boolean("human_gate_required").default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
);

// ---------------------------------------------------------------------------
// Layer 7 — Ecosystem
// ---------------------------------------------------------------------------

export const layerEcosystem = pgTable("layer_ecosystem", {
  specId: uuid("spec_id")
    .primaryKey()
    .references(() => agentSpecs.id),
  upstreamDependencies: text("upstream_dependencies").array(),
  downstreamConsumers: text("downstream_consumers").array(),
  toolsAndIntegrations: text("tools_and_integrations").array(),
  teamPosition: text("team_position"),
  handoffProtocols: text("handoff_protocols"),
  completionPercentage: integer("completion_percentage").default(0),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).defaultNow(),
});

// Pipeline relationships — multiple rows per spec
export const pipelineRelationships = pgTable("pipeline_relationships", {
  id: uuid("id").primaryKey().defaultRandom(),
  specId: uuid("spec_id")
    .notNull()
    .references(() => agentSpecs.id),
  relatedSpecId: uuid("related_spec_id")
    .notNull()
    .references(() => agentSpecs.id),
  relationshipType: varchar("relationship_type", { length: 50 }),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// ---------------------------------------------------------------------------
// Layer 8 — Improvement
// ---------------------------------------------------------------------------

export const layerImprovement = pgTable("layer_improvement", {
  specId: uuid("spec_id")
    .primaryKey()
    .references(() => agentSpecs.id),
  learningMechanisms: text("learning_mechanisms").array(),
  feedbackLoops: text("feedback_loops"),
  versioningStrategy: text("versioning_strategy"),
  experimentationApproach: text("experimentation_approach"),
  completionPercentage: integer("completion_percentage").default(0),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).defaultNow(),
});

// Performance metrics — multiple rows per spec
export const performanceMetrics = pgTable(
  "performance_metrics",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    specId: uuid("spec_id")
      .notNull()
      .references(() => agentSpecs.id),
    metricName: varchar("metric_name", { length: 255 }).notNull(),
    metricDefinition: text("metric_definition"),
    targetValue: text("target_value"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [unique().on(t.specId, t.metricName)],
);

// ---------------------------------------------------------------------------
// Layer 9 — Human Enrichment
// ---------------------------------------------------------------------------

export const layerHumanEnrichment = pgTable("layer_human_enrichment", {
  specId: uuid("spec_id")
    .primaryKey()
    .references(() => agentSpecs.id),
  humanCapabilityGains: text("human_capability_gains").array(),
  skillsTransferred: text("skills_transferred").array(),
  autonomyPreserved: text("autonomy_preserved"),
  dependencyRisks: text("dependency_risks"),
  enrichmentMeasures: text("enrichment_measures"),
  completionPercentage: integer("completion_percentage").default(0),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).defaultNow(),
});

// ---------------------------------------------------------------------------
// Version snapshots
// ---------------------------------------------------------------------------

export const specVersions = pgTable(
  "spec_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    specId: uuid("spec_id")
      .notNull()
      .references(() => agentSpecs.id),
    versionNumber: integer("version_number").notNull(),
    snapshot: jsonb("snapshot").notNull(),
    changeNote: text("change_note"),
    createdBy: uuid("created_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [unique().on(t.specId, t.versionNumber)],
);

// ---------------------------------------------------------------------------
// Audit log — immutable action trail
// ---------------------------------------------------------------------------

export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  specId: uuid("spec_id").references(() => agentSpecs.id),
  action: varchar("action", { length: 100 }).notNull(),
  actorId: uuid("actor_id"),
  details: jsonb("details"),
  timestamp: timestamp("timestamp", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ---------------------------------------------------------------------------
// Task execution
// ---------------------------------------------------------------------------

export const taskStatusEnum = pgEnum("task_status", [
  "pending",
  "running",
  "completed",
  "failed",
]);

export const stepTypeEnum = pgEnum("step_type", [
  "tool_call",
  "tool_result",
  "agent_response",
  "error",
]);

export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  specId: uuid("spec_id")
    .notNull()
    .references(() => agentSpecs.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  input: jsonb("input"),
  status: taskStatusEnum("status").notNull().default("pending"),
  priority: integer("priority").notNull().default(5),
  assignedTo: uuid("assigned_to"),
  result: jsonb("result"),
  errorMessage: text("error_message"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export const taskExecutionSteps = pgTable("task_execution_steps", {
  id: uuid("id").primaryKey().defaultRandom(),
  taskId: uuid("task_id")
    .notNull()
    .references(() => tasks.id),
  stepNumber: integer("step_number").notNull(),
  stepType: stepTypeEnum("step_type").notNull(),
  content: text("content").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
