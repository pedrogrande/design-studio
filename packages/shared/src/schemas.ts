/** @format */

import { z } from "zod";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const SpecStatus = z.enum([
  "draft",
  "in_review",
  "approved",
  "deprecated",
]);
export type SpecStatus = z.infer<typeof SpecStatus>;

export const RoleArchetype = z.enum([
  "Executor",
  "Reviewer",
  "Orchestrator",
  "Synthesiser",
  "Articulation",
  "Exploration",
]);
export type RoleArchetype = z.infer<typeof RoleArchetype>;

export const Reversibility = z.enum([
  "reversible",
  "partially_reversible",
  "irreversible",
]);
export type Reversibility = z.infer<typeof Reversibility>;

// ---------------------------------------------------------------------------
// Spec CRUD
// ---------------------------------------------------------------------------

export const CreateSpecSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "slug must be lowercase alphanumeric with dashes"),
  phase: z.number().int().min(1).max(4).nullable().optional(),
  tags: z.array(z.string()).optional(),
  parentSpecId: z.string().uuid().nullable().optional(),
});
export type CreateSpecInput = z.infer<typeof CreateSpecSchema>;

export const UpdateSpecSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  slug: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  status: SpecStatus.optional(),
  phase: z.number().int().min(1).max(4).nullable().optional(),
  tags: z.array(z.string()).optional(),
  reviewNotes: z.string().nullable().optional(),
});
export type UpdateSpecInput = z.infer<typeof UpdateSpecSchema>;

// ---------------------------------------------------------------------------
// Layer 1 — Purpose
// ---------------------------------------------------------------------------

export const UpdateLayerPurposeSchema = z.object({
  humanNeed: z.string().min(1).optional(),
  humanGain: z.string().nullable().optional(),
  goal: z.string().min(1).optional(),
  successInHumanTerms: z.string().nullable().optional(),
  complementarityBoundary: z.string().nullable().optional(),
  roleArchetype: RoleArchetype.nullable().optional(),
  humanInLoopRequirement: z.string().nullable().optional(),
});
export type UpdateLayerPurposeInput = z.infer<typeof UpdateLayerPurposeSchema>;

// ---------------------------------------------------------------------------
// Layer 2 — Identity
// ---------------------------------------------------------------------------

export const UpdateLayerIdentitySchema = z.object({
  roleArchetype: z.string().max(50).optional(),
  cognitiveOrientation: z.string().max(50).optional(),
  theoryOfMindNeeded: z.boolean().optional(),
  theoryOfMindScope: z.string().nullable().optional(),
  primaryCapabilities: z.array(z.string()).optional(),
  coreBeliefs: z.string().nullable().optional(),
  explicitlyOutOfScope: z.array(z.string()).optional(),
});
export type UpdateLayerIdentityInput = z.infer<
  typeof UpdateLayerIdentitySchema
>;

// ---------------------------------------------------------------------------
// Layer 3 — Specification
// ---------------------------------------------------------------------------

export const UpdateLayerSpecificationSchema = z.object({
  primaryDeliverable: z.string().nullable().optional(),
  outputFormat: z.string().nullable().optional(),
  qualityStandards: z.string().nullable().optional(),
  completionCriteria: z.string().nullable().optional(),
});
export type UpdateLayerSpecificationInput = z.infer<
  typeof UpdateLayerSpecificationSchema
>;

export const CreateAcceptanceCriterionSchema = z.object({
  criterionNumber: z.number().int().positive(),
  criterion: z.string().min(1),
});
export type CreateAcceptanceCriterionInput = z.infer<
  typeof CreateAcceptanceCriterionSchema
>;

// ---------------------------------------------------------------------------
// Layer 4 — Context
// ---------------------------------------------------------------------------

export const UpdateLayerContextSchema = z.object({
  inputSources: z.array(z.string()).optional(),
  contextWindow: z.string().nullable().optional(),
  priorKnowledge: z.string().nullable().optional(),
  dynamicContextSources: z.array(z.string()).optional(),
  contextLimitations: z.string().nullable().optional(),
});
export type UpdateLayerContextInput = z.infer<typeof UpdateLayerContextSchema>;

// ---------------------------------------------------------------------------
// Layer 5 — Trust
// ---------------------------------------------------------------------------

export const UpdateLayerTrustSchema = z.object({
  verificationMethods: z.array(z.string()).optional(),
  humanCheckpoints: z.string().nullable().optional(),
  outputValidation: z.string().nullable().optional(),
  uncertaintyHandling: z.string().nullable().optional(),
  trustSignals: z.array(z.string()).optional(),
});
export type UpdateLayerTrustInput = z.infer<typeof UpdateLayerTrustSchema>;

// ---------------------------------------------------------------------------
// Layer 6 — Safety
// ---------------------------------------------------------------------------

export const UpdateLayerSafetySchema = z.object({
  failureModes: z.array(z.string()).optional(),
  fallbackBehavior: z.string().nullable().optional(),
  humanEscalationTriggers: z.array(z.string()).optional(),
  boundaryConditions: z.string().nullable().optional(),
});
export type UpdateLayerSafetyInput = z.infer<typeof UpdateLayerSafetySchema>;

export const CreateReversibilityClassificationSchema = z.object({
  action: z.string().min(1),
  reversibility: Reversibility,
  humanGateRequired: z.boolean().optional().default(false),
});
export type CreateReversibilityClassificationInput = z.infer<
  typeof CreateReversibilityClassificationSchema
>;

// ---------------------------------------------------------------------------
// Layer 7 — Ecosystem
// ---------------------------------------------------------------------------

export const UpdateLayerEcosystemSchema = z.object({
  upstreamDependencies: z.array(z.string()).optional(),
  downstreamConsumers: z.array(z.string()).optional(),
  toolsAndIntegrations: z.array(z.string()).optional(),
  teamPosition: z.string().nullable().optional(),
  handoffProtocols: z.string().nullable().optional(),
});
export type UpdateLayerEcosystemInput = z.infer<
  typeof UpdateLayerEcosystemSchema
>;

// ---------------------------------------------------------------------------
// Layer 8 — Improvement
// ---------------------------------------------------------------------------

export const UpdateLayerImprovementSchema = z.object({
  learningMechanisms: z.array(z.string()).optional(),
  feedbackLoops: z.string().nullable().optional(),
  versioningStrategy: z.string().nullable().optional(),
  experimentationApproach: z.string().nullable().optional(),
});
export type UpdateLayerImprovementInput = z.infer<
  typeof UpdateLayerImprovementSchema
>;

export const CreatePerformanceMetricSchema = z.object({
  metricName: z.string().min(1).max(255),
  metricDefinition: z.string().nullable().optional(),
  targetValue: z.string().nullable().optional(),
});
export type CreatePerformanceMetricInput = z.infer<
  typeof CreatePerformanceMetricSchema
>;

// ---------------------------------------------------------------------------
// Layer 9 — Human Enrichment
// ---------------------------------------------------------------------------

export const UpdateLayerHumanEnrichmentSchema = z.object({
  humanCapabilityGains: z.array(z.string()).optional(),
  skillsTransferred: z.array(z.string()).optional(),
  autonomyPreserved: z.string().nullable().optional(),
  dependencyRisks: z.string().nullable().optional(),
  enrichmentMeasures: z.string().nullable().optional(),
});
export type UpdateLayerHumanEnrichmentInput = z.infer<
  typeof UpdateLayerHumanEnrichmentSchema
>;

// ---------------------------------------------------------------------------
// Version snapshots
// ---------------------------------------------------------------------------

export const CreateVersionSchema = z.object({
  changeNote: z.string().nullable().optional(),
});
export type CreateVersionInput = z.infer<typeof CreateVersionSchema>;

// ---------------------------------------------------------------------------
// API response shapes
// ---------------------------------------------------------------------------

export const SpecSummarySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  status: SpecStatus,
  phase: z.number().nullable(),
  tags: z.array(z.string()).nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  completionPercentage: z.number().int().min(0).max(100),
});
export type SpecSummary = z.infer<typeof SpecSummarySchema>;

export const CompletionStatusSchema = z.object({
  specId: z.string().uuid(),
  overall: z.number().int().min(0).max(100),
  layers: z.object({
    1: z.number().int().min(0).max(100),
    2: z.number().int().min(0).max(100),
    3: z.number().int().min(0).max(100),
    4: z.number().int().min(0).max(100),
    5: z.number().int().min(0).max(100),
    6: z.number().int().min(0).max(100),
    7: z.number().int().min(0).max(100),
    8: z.number().int().min(0).max(100),
    9: z.number().int().min(0).max(100),
  }),
});
export type CompletionStatus = z.infer<typeof CompletionStatusSchema>;

// ---------------------------------------------------------------------------
// AI Completion — request, suggestion, response, decision
// ---------------------------------------------------------------------------

export const AiCompletionRequestSchema = z.object({
  layerNumber: z.number().int().min(1).max(9),
  fieldName: z.string().min(1),
  currentValue: z.string().nullable().optional(),
  layerContext: z.record(z.unknown()).optional(),
  specContext: z.record(z.unknown()).optional(),
});
export type AiCompletionRequest = z.infer<typeof AiCompletionRequestSchema>;

export const FieldSuggestionSchema = z.object({
  fieldName: z.string(),
  suggestedValue: z.string(),
  reasoning: z.string(),
  confidence: z.number().min(0).max(1),
});
export type FieldSuggestion = z.infer<typeof FieldSuggestionSchema>;

export const AiCompletionResponseSchema = z.object({
  specId: z.string().uuid(),
  layerNumber: z.number().int().min(1).max(9),
  suggestions: z.array(FieldSuggestionSchema),
  agentThoughts: z.string().nullable().optional(),
});
export type AiCompletionResponse = z.infer<typeof AiCompletionResponseSchema>;

export const AiDecisionSchema = z.object({
  layerNumber: z.number().int().min(1).max(9),
  fieldName: z.string().min(1),
  decision: z.enum(["accepted", "rejected"]),
  acceptedValue: z.string().optional(),
  reasoning: z.string().optional(),
});
export type AiDecision = z.infer<typeof AiDecisionSchema>;

// ---------------------------------------------------------------------------
// Phase 3 — Task execution
// ---------------------------------------------------------------------------

export const TaskStatus = z.enum(["pending", "running", "completed", "failed"]);
export type TaskStatus = z.infer<typeof TaskStatus>;

export const StepType = z.enum([
  "tool_call",
  "tool_result",
  "agent_response",
  "error",
]);
export type StepType = z.infer<typeof StepType>;

export const CreateTaskSchema = z.object({
  specId: z.string().uuid(),
  title: z.string().min(1).max(255),
  description: z.string().nullable().optional(),
  input: z.record(z.unknown()).nullable().optional(),
  priority: z.number().int().min(1).max(10).optional().default(5),
});
export type CreateTaskInput = z.infer<typeof CreateTaskSchema>;

export const UpdateTaskSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().nullable().optional(),
  input: z.record(z.unknown()).nullable().optional(),
  priority: z.number().int().min(1).max(10).optional(),
  status: TaskStatus.optional(),
});
export type UpdateTaskInput = z.infer<typeof UpdateTaskSchema>;

export const TaskExecutionStepSchema = z.object({
  id: z.string().uuid(),
  taskId: z.string().uuid(),
  stepNumber: z.number().int(),
  stepType: StepType,
  content: z.string(),
  metadata: z.record(z.unknown()).nullable(),
  createdAt: z.string().datetime(),
});
export type TaskExecutionStep = z.infer<typeof TaskExecutionStepSchema>;

export const TaskSummarySchema = z.object({
  id: z.string().uuid(),
  specId: z.string().uuid(),
  title: z.string(),
  description: z.string().nullable(),
  status: TaskStatus,
  priority: z.number().int(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  startedAt: z.string().datetime().nullable(),
  completedAt: z.string().datetime().nullable(),
});
export type TaskSummary = z.infer<typeof TaskSummarySchema>;

export const TaskDetailSchema = TaskSummarySchema.extend({
  input: z.record(z.unknown()).nullable(),
  result: z.record(z.unknown()).nullable(),
  errorMessage: z.string().nullable(),
  steps: z.array(TaskExecutionStepSchema),
});
export type TaskDetail = z.infer<typeof TaskDetailSchema>;

export const ExecuteTaskSchema = z.object({
  input: z.record(z.unknown()).nullable().optional(),
});
export type ExecuteTaskInput = z.infer<typeof ExecuteTaskSchema>;

// ---------------------------------------------------------------------------
// Phase 4 — Analytics
// ---------------------------------------------------------------------------

export const SpecAnalyticsSchema = z.object({
  specId: z.string().uuid(),
  specName: z.string(),
  specStatus: SpecStatus,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  versionCount: z.number().int(),
  completion: z.object({
    overall: z.number().int().min(0).max(100),
    layers: z.object({
      1: z.number().int().min(0).max(100),
      2: z.number().int().min(0).max(100),
      3: z.number().int().min(0).max(100),
      4: z.number().int().min(0).max(100),
      5: z.number().int().min(0).max(100),
      6: z.number().int().min(0).max(100),
      7: z.number().int().min(0).max(100),
      8: z.number().int().min(0).max(100),
      9: z.number().int().min(0).max(100),
    }),
  }),
  tasks: z.object({
    total: z.number().int(),
    pending: z.number().int(),
    running: z.number().int(),
    completed: z.number().int(),
    failed: z.number().int(),
    successRate: z.number().min(0).max(100).nullable(),
  }),
  ai: z.object({
    suggestionsRequested: z.number().int(),
    suggestionsAccepted: z.number().int(),
    suggestionsRejected: z.number().int(),
    acceptanceRate: z.number().min(0).max(100).nullable(),
  }),
});
export type SpecAnalytics = z.infer<typeof SpecAnalyticsSchema>;
