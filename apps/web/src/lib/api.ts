/** @format */

import type {
  SpecSummary,
  CompletionStatus,
  CreateSpecInput,
  UpdateSpecInput,
  CreateVersionInput,
} from "@agent-design/shared";

export type { SpecSummary, CompletionStatus };

export type AcceptanceCriterion = {
  id: string;
  specId: string;
  criterionNumber: number;
  criterion: string;
  createdAt: string;
};

export type Layer1Data = {
  specId: string;
  humanNeed: string;
  humanGain: string | null;
  goal: string;
  successInHumanTerms: string | null;
  complementarityBoundary: string | null;
  roleArchetype: string | null;
  humanInLoopRequirement: string | null;
  completionPercentage: number;
};

export type Layer2Data = {
  specId: string;
  roleArchetype: string;
  cognitiveOrientation: string;
  theoryOfMindNeeded: boolean;
  theoryOfMindScope: string | null;
  primaryCapabilities: string[] | null;
  coreBeliefs: string | null;
  explicitlyOutOfScope: string[] | null;
  completionPercentage: number;
};

export type Layer3Data = {
  specId: string;
  primaryDeliverable: string | null;
  outputFormat: string | null;
  qualityStandards: string | null;
  completionCriteria: string | null;
  criteria: AcceptanceCriterion[];
  completionPercentage: number;
};

export type Layer4Data = {
  specId: string;
  inputSources: string[] | null;
  contextWindow: string | null;
  priorKnowledge: string | null;
  dynamicContextSources: string[] | null;
  contextLimitations: string | null;
  completionPercentage: number;
};

export type Layer5Data = {
  specId: string;
  verificationMethods: string[] | null;
  humanCheckpoints: string | null;
  outputValidation: string | null;
  uncertaintyHandling: string | null;
  trustSignals: string[] | null;
  completionPercentage: number;
};

export type Layer6Data = {
  specId: string;
  failureModes: string[] | null;
  fallbackBehavior: string | null;
  humanEscalationTriggers: string[] | null;
  boundaryConditions: string | null;
  completionPercentage: number;
};

export type Layer7Data = {
  specId: string;
  upstreamDependencies: string[] | null;
  downstreamConsumers: string[] | null;
  toolsAndIntegrations: string[] | null;
  teamPosition: string | null;
  handoffProtocols: string | null;
  completionPercentage: number;
};

export type Layer8Data = {
  specId: string;
  learningMechanisms: string[] | null;
  feedbackLoops: string | null;
  versioningStrategy: string | null;
  experimentationApproach: string | null;
  completionPercentage: number;
};

export type Layer9Data = {
  specId: string;
  humanCapabilityGains: string[] | null;
  skillsTransferred: string[] | null;
  autonomyPreserved: string | null;
  dependencyRisks: string | null;
  enrichmentMeasures: string | null;
  completionPercentage: number;
};

export type SpecDetail = {
  id: string;
  name: string;
  slug: string;
  status: string;
  phase: number | null;
  tags: string[] | null;
  reviewNotes: string | null;
  parentSpecId: string | null;
  createdAt: string;
  updatedAt: string;
  layers: {
    1: Layer1Data | null;
    2: Layer2Data | null;
    3: Layer3Data | null;
    4: Layer4Data | null;
    5: Layer5Data | null;
    6: Layer6Data | null;
    7: Layer7Data | null;
    8: Layer8Data | null;
    9: Layer9Data | null;
  };
};

export type VersionSnapshot = {
  id: string;
  versionNumber: number;
  changeNote: string | null;
  createdAt: string;
};

export type AuditEntry = {
  id: string;
  specId: string;
  action: string;
  actorId: string | null;
  details: Record<string, unknown>;
  timestamp: string;
};

export type FieldSuggestion = {
  fieldName: string;
  suggestedValue: string;
  reasoning: string;
  confidence: number;
};

export type AiCompletionResult = {
  specId: string;
  layerNumber: number;
  suggestions: FieldSuggestion[];
  agentThoughts: string | null;
};

export type SpecAnalytics = {
  specId: string;
  specName: string;
  specStatus: string;
  createdAt: string;
  updatedAt: string;
  versionCount: number;
  completion: {
    overall: number;
    layers: Record<string, number>;
  };
  tasks: {
    total: number;
    pending: number;
    running: number;
    completed: number;
    failed: number;
    successRate: number | null;
  };
  ai: {
    suggestionsRequested: number;
    suggestionsAccepted: number;
    suggestionsRejected: number;
    acceptanceRate: number | null;
  };
};

// Phase 3 — Task types
export type TaskStatus = "pending" | "running" | "completed" | "failed";
export type StepType = "tool_call" | "tool_result" | "agent_response" | "error";

export type TaskExecutionStep = {
  id: string;
  taskId: string;
  stepNumber: number;
  stepType: StepType;
  content: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
};

export type TaskSummary = {
  id: string;
  specId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: number;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  completedAt: string | null;
};

export type TaskDetail = TaskSummary & {
  input: Record<string, unknown> | null;
  result: Record<string, unknown> | null;
  errorMessage: string | null;
  steps: TaskExecutionStep[];
};

const getBase = () => import.meta.env.PUBLIC_API_URL as string;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${getBase()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${body}`);
  }
  const json = (await res.json()) as { data: T };
  return json.data;
}

export const api = {
  specs: {
    list: () => request<SpecSummary[]>("/specs"),
    create: (body: CreateSpecInput) =>
      request<{ id: string }>("/specs", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    get: (id: string) => request<SpecDetail>(`/specs/${id}`),
    update: (id: string, body: UpdateSpecInput) =>
      request<SpecDetail>(`/specs/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    delete: (id: string) =>
      request<{ success: boolean }>(`/specs/${id}`, { method: "DELETE" }),
    completion: (id: string) =>
      request<CompletionStatus>(`/specs/${id}/completion`),
  },
  layers: {
    update: (specId: string, layerNumber: number, body: unknown) =>
      request<unknown>(`/specs/${specId}/layers/${layerNumber}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    addCriterion: (
      specId: string,
      body: { criterionNumber: number; criterion: string },
    ) =>
      request<AcceptanceCriterion>(`/specs/${specId}/layers/3/criteria`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    deleteCriterion: (specId: string, criterionId: string) =>
      request<{ success: boolean }>(
        `/specs/${specId}/layers/3/criteria/${criterionId}`,
        { method: "DELETE" },
      ),
  },
  versions: {
    list: (specId: string) =>
      request<VersionSnapshot[]>(`/specs/${specId}/versions`),
    create: (specId: string, body: CreateVersionInput) =>
      request<VersionSnapshot>(`/specs/${specId}/versions`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  audit: {
    list: (specId: string) => request<AuditEntry[]>(`/specs/${specId}/audit`),
  },
  ai: {
    complete: (
      specId: string,
      body: {
        layerNumber: number;
        fieldName: string;
        currentValue?: string | null;
        layerContext?: Record<string, unknown>;
        specContext?: Record<string, unknown>;
      },
    ) =>
      request<AiCompletionResult>(`/specs/${specId}/complete`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    decision: (
      specId: string,
      body: {
        layerNumber: number;
        fieldName: string;
        decision: "accepted" | "rejected";
        acceptedValue?: string;
        reasoning?: string;
      },
    ) =>
      request<{ success: boolean }>(`/specs/${specId}/complete/decision`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  tasks: {
    list: (specId: string) => request<TaskSummary[]>(`/tasks/spec/${specId}`),
    create: (body: {
      specId: string;
      title: string;
      description?: string | null;
      input?: Record<string, unknown> | null;
      priority?: number;
    }) =>
      request<TaskSummary>("/tasks", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    get: (id: string) => request<TaskDetail>(`/tasks/${id}`),
    update: (
      id: string,
      body: {
        title?: string;
        description?: string | null;
        input?: Record<string, unknown> | null;
        priority?: number;
      },
    ) =>
      request<TaskSummary>(`/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    execute: (id: string) =>
      request<TaskDetail>(`/tasks/${id}/execute`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
    delete: (id: string) =>
      fetch(`${getBase()}/tasks/${id}`, { method: "DELETE" }).then(
        () => undefined,
      ),
  },
  analytics: {
    get: (specId: string) =>
      request<SpecAnalytics>(`/specs/${specId}/analytics`),
  },
};
