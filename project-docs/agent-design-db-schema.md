<!-- @format -->

# Database Schema for agent design

```sql
-- Core tables for Agent Design Studio

-- ═════════════════════════════════════════════════════════════════════════════
-- AGENT SPECIFICATIONS
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE agent_specs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,  -- URL-friendly identifier

    -- Design template status
    status VARCHAR(50) DEFAULT 'draft',  -- draft, in_review, approved, deprecated
    phase INTEGER CHECK (phase IN (1, 2, 3, 4)),

    -- Ownership and timestamps
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by UUID REFERENCES users(id),

    -- Approval workflow
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    review_notes TEXT,

    -- Metadata
    tags TEXT[],  -- ['orchestration', 'leadership', 'exploration']
    parent_spec_id UUID REFERENCES agent_specs(id),  -- For derived agents

    -- Soft delete
    deleted_at TIMESTAMP WITH TIME ZONE,
    deleted_by UUID REFERENCES users(id)
);

-- ═════════════════════════════════════════════════════════════════════════════
-- LAYER DATA (9 layers as separate tables for granular versioning)
-- ═════════════════════════════════════════════════════════════════════════════

-- Layer 1: Purpose
CREATE TABLE layer_purpose (
    spec_id UUID REFERENCES agent_specs(id) PRIMARY KEY,
    human_need TEXT NOT NULL,
    human_gain TEXT,
    goal TEXT NOT NULL,
    success_in_human_terms TEXT,
    complementarity_boundary TEXT,
    role_archetype VARCHAR(50) CHECK (role_archetype IN ('Executor', 'Reviewer', 'Orchestrator', 'Synthesiser', 'Articulation', 'Exploration')),
    human_in_loop_requirement TEXT,
    completion_percentage INTEGER DEFAULT 0,  -- 0-100
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Layer 2: Identity
CREATE TABLE layer_identity (
    spec_id UUID REFERENCES agent_specs(id) PRIMARY KEY,
    role_archetype VARCHAR(50) NOT NULL,
    cognitive_orientation VARCHAR(50) NOT NULL,
    theory_of_mind_needed BOOLEAN DEFAULT FALSE,
    theory_of_mind_scope TEXT,
    tools_held TEXT[],  -- Array of tool names
    tools_excluded TEXT[],
    model_heaviness VARCHAR(50) DEFAULT 'medium',
    model_selection VARCHAR(100),
    temperature DECIMAL(3,2) DEFAULT 0.7,
    reasoning_enabled BOOLEAN DEFAULT FALSE,
    explicitly_out_of_scope TEXT[],
    completion_percentage INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Layer 3: Specification
CREATE TABLE layer_specification (
    spec_id UUID REFERENCES agent_specs(id) PRIMARY KEY,

    -- Stage 1: Explore
    alternative_approaches TEXT[],
    alternatives_considered TEXT[],
    direction_rationale TEXT,

    -- Stage 2: Choose
    committed_direction TEXT,
    alternatives_set_aside TEXT[],

    -- Stage 3: Specify
    validated_problem TEXT,
    evidence_of_completion TEXT,
    minimum_viable_version TEXT,

    completion_percentage INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Layer 3: Acceptance Criteria (separate for multiple rows)
CREATE TABLE acceptance_criteria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spec_id UUID REFERENCES agent_specs(id),
    criterion_number INTEGER NOT NULL,
    criterion TEXT NOT NULL,
    pass_condition TEXT NOT NULL,
    fail_condition TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(spec_id, criterion_number)
);

-- Layer 4: Context
CREATE TABLE layer_context (
    spec_id UUID REFERENCES agent_specs(id) PRIMARY KEY,
    minimum_information_needed TEXT[],
    context_card_content TEXT,
    knowledge_base_queries TEXT[],
    epistemic_context_from_upstream TEXT,
    forbidden_reads TEXT[],
    lifecycle_phase VARCHAR(50) DEFAULT 'Exploration',
    completion_percentage INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Layer 5: Trust
CREATE TABLE layer_trust (
    spec_id UUID REFERENCES agent_specs(id) PRIMARY KEY,
    verifier_role TEXT NOT NULL,
    separation_mechanism TEXT NOT NULL,
    verification_gates TEXT[],
    belief_revision_protocol TEXT,
    proof_deliverable TEXT,
    audit_trail_contents TEXT[],
    completion_percentage INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Layer 6: Safety
CREATE TABLE layer_safety (
    spec_id UUID REFERENCES agent_specs(id) PRIMARY KEY,
    fail_safe_default TEXT NOT NULL,
    uncertainty_surfacing_protocol TEXT NOT NULL,
    irreversible_actions TEXT[],
    prompt_injection_defense TEXT,
    cognitive_diversity_preservation TEXT,
    completion_percentage INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reversibility classifications (separate table for multiple rows)
CREATE TABLE reversibility_classifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spec_id UUID REFERENCES agent_specs(id),
    action_type VARCHAR(50) NOT NULL,  -- 'Read-only', 'Reversible', 'Irreversible'
    examples TEXT[],
    human_gate_required BOOLEAN DEFAULT FALSE
);

-- Layer 7: Ecosystem
CREATE TABLE layer_ecosystem (
    spec_id UUID REFERENCES agent_specs(id) PRIMARY KEY,
    minimum_toolset TEXT[],
    human_decision_points TEXT[],
    pipeline_position VARCHAR(100),
    trust_from_upstream TEXT,
    guarantee_to_downstream TEXT,
    tool_unavailable_protocol TEXT,
    api_rate_limited_protocol TEXT,
    model_timeout_protocol TEXT,
    completion_percentage INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pipeline relationships (separate table)
CREATE TABLE pipeline_relationships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spec_id UUID REFERENCES agent_specs(id),
    upstream_agent_id UUID REFERENCES agent_specs(id),
    downstream_agent_id UUID REFERENCES agent_specs(id),
    trust_type VARCHAR(50),  -- 'full', 'verified', 'conditional'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Layer 8: Improvement
CREATE TABLE layer_improvement (
    spec_id UUID REFERENCES agent_specs(id) PRIMARY KEY,
    success_patterns TEXT[],
    failure_patterns TEXT[],
    pattern_capture_method TEXT,
    retrospective_discipline TEXT,
    completion_percentage INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Performance metrics (separate table)
CREATE TABLE performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spec_id UUID REFERENCES agent_specs(id),
    metric_name VARCHAR(100) NOT NULL,
    target_value TEXT,
    measurement_method TEXT,
    UNIQUE(spec_id, metric_name)
);

-- Layer 9: Human Enrichment
CREATE TABLE layer_human_enrichment (
    spec_id UUID REFERENCES agent_specs(id) PRIMARY KEY,
    perspective_multiplication TEXT,
    reasoning_visibility BOOLEAN DEFAULT FALSE,
    frameworks_before_conclusions BOOLEAN DEFAULT FALSE,
    progressive_empowerment TEXT,
    tacit_knowledge_activation TEXT,
    cognitive_diversity_management TEXT,
    completion_percentage INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ═════════════════════════════════════════════════════════════════════════════
-- VERSION CONTROL
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE spec_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spec_id UUID REFERENCES agent_specs(id),
    version_number INTEGER NOT NULL,

    -- Snapshot of all layers at this version
    layer_purpose_snapshot JSONB,
    layer_identity_snapshot JSONB,
    layer_specification_snapshot JSONB,
    layer_context_snapshot JSONB,
    layer_trust_snapshot JSONB,
    layer_safety_snapshot JSONB,
    layer_ecosystem_snapshot JSONB,
    layer_improvement_snapshot JSONB,
    layer_human_enrichment_snapshot JSONB,

    -- Version metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    version_note TEXT,  -- "Fixed safety layer", "Added acceptance criteria"

    -- Diff from previous version
    diff_from_previous JSONB,

    UNIQUE(spec_id, version_number)
);

-- ═════════════════════════════════════════════════════════════════════════════
-- AUDIT LOG
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spec_id UUID REFERENCES agent_specs(id),

    -- Action details
    action VARCHAR(50) NOT NULL,  -- 'create', 'update', 'approve', 'deprecate', 'delete', 'ai_complete', 'execute'
    layer_affected VARCHAR(50),  -- Which layer was modified, null if entire spec
    field_changed VARCHAR(100),
    old_value TEXT,
    new_value TEXT,

    -- Who and when
    user_id UUID REFERENCES users(id),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Context
    ip_address INET,
    user_agent TEXT,
    session_id UUID,

    -- AI completion context (if action = 'ai_complete')
    ai_prompt TEXT,
    ai_model VARCHAR(100),
    ai_completion_tokens INTEGER
);

-- ═════════════════════════════════════════════════════════════════════════════
-- TASKS & EXECUTION
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spec_id UUID REFERENCES agent_specs(id),

    -- Task definition
    task_name VARCHAR(255) NOT NULL,
    task_description TEXT NOT NULL,
    task_input JSONB,  -- Structured input for the task

    -- Task status
    status VARCHAR(50) DEFAULT 'queued',  -- queued, running, completed, failed, cancelled
    priority INTEGER DEFAULT 5,  -- 1-10, 1 = highest

    -- Assignment
    assigned_by UUID REFERENCES users(id),
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Execution
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    execution_duration_seconds INTEGER,

    -- Results
    result JSONB,  -- Structured output
    error_message TEXT,
    error_stack_trace TEXT,

    -- Token usage
    input_tokens INTEGER,
    output_tokens INTEGER,
    total_cost_usd DECIMAL(10,4),

    -- Retry logic
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3
);

CREATE TABLE task_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES tasks(id),
    step_number INTEGER NOT NULL,
    step_type VARCHAR(50),  -- 'tool_call', 'reasoning', 'knowledge_query', 'output'
    step_description TEXT,
    step_input JSONB,
    step_output JSONB,
    duration_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ═════════════════════════════════════════════════════════════════════════════
-- TEAMS & WORKFLOWS
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,

    -- Team configuration
    team_mode VARCHAR(50) DEFAULT 'coordinate',  -- 'coordinate', 'route', 'collaborate'
    team_instructions TEXT,

    -- Status
    status VARCHAR(50) DEFAULT 'draft',

    -- Timestamps
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID REFERENCES teams(id),
    spec_id UUID REFERENCES agent_specs(id),
    member_role VARCHAR(100),  -- 'lead', 'specialist', 'reviewer', etc.
    position_in_pipeline INTEGER,  -- Order in workflow
    UNIQUE(team_id, spec_id)
);

CREATE TABLE workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,

    -- Workflow definition
    workflow_definition JSONB,  -- Structured workflow steps

    -- Status
    status VARCHAR(50) DEFAULT 'draft',

    -- Timestamps
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ═════════════════════════════════════════════════════════════════════════════
-- USERS
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'user',  -- 'admin', 'designer', 'user', 'viewer'

    -- Preferences
    default_model VARCHAR(100) DEFAULT 'claude-3.5-sonnet',
    default_temperature DECIMAL(3,2) DEFAULT 0.7,

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- ═════════════════════════════════════════════════════════════════════════════
-- INDEXES FOR PERFORMANCE
-- ═════════════════════════════════════════════════════════════════════════════

CREATE INDEX idx_agent_specs_status ON agent_specs(status);
CREATE INDEX idx_agent_specs_created_by ON agent_specs(created_by);
CREATE INDEX idx_agent_specs_tags ON agent_specs USING GIN(tags);

CREATE INDEX idx_audit_log_spec_id ON audit_log(spec_id);
CREATE INDEX idx_audit_log_timestamp ON audit_log(timestamp DESC);

CREATE INDEX idx_tasks_spec_id ON tasks(spec_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);

CREATE INDEX idx_spec_versions_spec_id ON spec_versions(spec_id);

-- ═════════════════════════════════════════════════════════════════════════════
-- VIEWS FOR COMPLETION TRACKING
-- ═════════════════════════════════════════════════════════════════════════════

CREATE VIEW spec_completion_summary AS
SELECT
    asp.id,
    asp.name,
    asp.status,
    lp.completion_percentage AS purpose_completion,
    li.completion_percentage AS identity_completion,
    ls.completion_percentage AS specification_completion,
    lc.completion_percentage AS context_completion,
    lt.completion_percentage AS trust_completion,
    lsaf.completion_percentage AS safety_completion,
    le.completion_percentage AS ecosystem_completion,
    lim.completion_percentage AS improvement_completion,
    lhe.completion_percentage AS human_enrichment_completion,

    -- Overall completion
    (
        COALESCE(lp.completion_percentage, 0) +
        COALESCE(li.completion_percentage, 0) +
        COALESCE(ls.completion_percentage, 0) +
        COALESCE(lc.completion_percentage, 0) +
        COALESCE(lt.completion_percentage, 0) +
        COALESCE(lsaf.completion_percentage, 0) +
        COALESCE(le.completion_percentage, 0) +
        COALESCE(lim.completion_percentage, 0) +
        COALESCE(lhe.completion_percentage, 0)
    ) / 9 AS overall_completion,

    asp.updated_at
FROM agent_specs asp
LEFT JOIN layer_purpose lp ON asp.id = lp.spec_id
LEFT JOIN layer_identity li ON asp.id = li.spec_id
LEFT JOIN layer_specification ls ON asp.id = ls.spec_id
LEFT JOIN layer_context lc ON asp.id = lc.spec_id
LEFT JOIN layer_trust lt ON asp.id = lt.spec_id
LEFT JOIN layer_safety lsaf ON asp.id = lsaf.spec_id
LEFT JOIN layer_ecosystem le ON asp.id = le.spec_id
LEFT JOIN layer_improvement lim ON asp.id = lim.spec_id
LEFT JOIN layer_human_enrichment lhe ON asp.id = lhe.spec_id;
```

---
