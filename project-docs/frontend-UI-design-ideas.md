<!-- @format -->

# Frontend Interface Design - Agent design

```typescript
// React + TypeScript frontend structure

// ═════════════════════════════════════════════════════════════════════════════
// TYPES
// ═════════════════════════════════════════════════════════════════════════════

interface AgentSpec {
  id: string;
  name: string;
  slug: string;
  status: 'draft' | 'in_review' | 'approved' | 'deprecated';
  phase: 1 | 2 | 3 | 4;
  tags: string[];
  created_at: string;
  updated_at: string;
  created_by: User;

  // Layer completion percentages
  completion: {
    overall: number;
    purpose: number;
    identity: number;
    specification: number;
    context: number;
    trust: number;
    safety: number;
    ecosystem: number;
    improvement: number;
    human_enrichment: number;
  };

  // Layer data
  purpose: PurposeLayer;
  identity: IdentityLayer;
  // ... etc
}

// ═════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

// --- SPEC LIST VIEW ---

function SpecList() {
  const [specs, setSpecs] = useState<AgentSpec[]>([]);
  const [filter, setFilter] = useState({ status: '', tags: [] });

  return (
    <div className="spec-list">
      <div className="header">
        <h1>Agent Specifications</h1>
        <Button onClick={() => navigate('/specs/new')}>
          Create New Spec
        </Button>
      </div>

      <div className="filters">
        <StatusFilter value={filter.status} onChange={...} />
        <TagFilter value={filter.tags} onChange={...} />
      </div>

      <div className="grid">
        {specs.map(spec => (
          <SpecCard key={spec.id} spec={spec} />
        ))}
      </div>
    </div>
  );
}

function SpecCard({ spec }: { spec: AgentSpec }) {
  return (
    <div className="spec-card">
      <div className="header">
        <h3>{spec.name}</h3>
        <StatusBadge status={spec.status} />
      </div>

      <div className="tags">
        {spec.tags.map(tag => <Tag key={tag}>{tag}</Tag>)}
      </div>

      {/* Visual completion indicator */}
      <CompletionMeter completion={spec.completion} />

      <div className="layer-status">
        {[1,2,3,4,5,6,7,8,9].map(layer => (
          <LayerDot
            key={layer}
            layer={layer}
            completion={spec.completion[layerToKey(layer)]}
          />
        ))}
      </div>

      <div className="actions">
        <Button onClick={() => navigate(`/specs/${spec.id}/edit`)}>
          Edit
        </Button>
        {spec.status === 'approved' && (
          <Button onClick={() => navigate(`/specs/${spec.id}/tasks`)}>
            Assign Task
          </Button>
        )}
      </div>
    </div>
  );
}

function CompletionMeter({ completion }: { completion: CompletionStatus }) {
  // Circular progress showing overall completion
  return (
    <div className="completion-meter">
      <CircularProgress value={completion.overall} />
      <span>{completion.overall}% Complete</span>
    </div>
  );
}

function LayerDot({ layer, completion }: { layer: number, completion: number }) {
  // 9 dots representing layers, colored by completion
  const color = completion === 100 ? 'green' : completion > 50 ? 'yellow' : 'red';
  return (
    <div
      className={`layer-dot ${color}`}
      title={`Layer ${layer}: ${completion}%`}
    >
      {layer}
    </div>
  );
}

// --- SPEC EDITOR ---

function SpecEditor({ specId }: { specId?: string }) {
  const [spec, setSpec] = useState<AgentSpec>(emptySpec);
  const [activeLayer, setActiveLayer] = useState(1);
  const [isCompletingWithAI, setIsCompletingWithAI] = useState(false);

  return (
    <div className="spec-editor">
      {/* Left sidebar with layer navigation */}
      <div className="layer-nav">
        <h2>Layers</h2>
        {[
          { num: 1, name: 'Purpose', icon: '🎯' },
          { num: 2, name: 'Identity', icon: '🤖' },
          { num: 3, name: 'Specification', icon: '✓' },
          { num: 4, name: 'Context', icon: '📦' },
          { num: 5, name: 'Trust', icon: '🔐' },
          { num: 6, name: 'Safety', icon: '🛡️' },
          { num: 7, name: 'Ecosystem', icon: '🌐' },
          { num: 8, name: 'Improvement', icon: '📈' },
          { num: 9, name: 'Human Enrichment', icon: '✨' },
        ].map(layer => (
          <LayerNavItem
            key={layer.num}
            layer={layer}
            active={activeLayer === layer.num}
            completion={spec.completion[layerToKey(layer.num)]}
            onClick={() => setActiveLayer(layer.num)}
          />
        ))}
      </div>

      {/* Main editing area */}
      <div className="edit-area">
        <LayerEditor
          layer={activeLayer}
          data={spec[layerToKey(activeLayer)]}
          onChange={(data) => updateLayer(activeLayer, data)}
        />

        {/* AI completion button */}
        <div className="ai-assist">
          <Button
            onClick={() => completeWithAI(activeLayer)}
            disabled={isCompletingWithAI}
          >
            {isCompletingWithAI ? 'Completing...' : '✨ Complete with AI'}
          </Button>
        </div>
      </div>

      {/* Right sidebar with spec metadata */}
      <div className="spec-meta">
        <SpecMetadata spec={spec} />
        <VersionHistory specId={specId} />
      </div>
    </div>
  );
}

// --- LAYER EDITORS ---

function LayerEditor({ layer, data, onChange }: LayerEditorProps) {
  // Render appropriate editor based on layer
  switch (layer) {
    case 1: return <PurposeLayerEditor data={data} onChange={onChange} />;
    case 2: return <IdentityLayerEditor data={data} onChange={onChange} />;
    case 3: return <SpecificationLayerEditor data={data} onChange={onChange} />;
    case 4: return <ContextLayerEditor data={data} onChange={onChange} />;
    case 5: return <TrustLayerEditor data={data} onChange={onChange} />;
    case 6: return <SafetyLayerEditor data={data} onChange={onChange} />;
    case 7: return <EcosystemLayerEditor data={data} onChange={onChange} />;
    case 8: return <ImprovementLayerEditor data={data} onChange={onChange} />;
    case 9: return <HumanEnrichmentLayerEditor data={data} onChange={onChange} />;
  }
}

function PurposeLayerEditor({ data, onChange }: EditorProps<PurposeLayer>) {
  return (
    <div className="layer-editor purpose-layer">
      <h2>Layer 1: Purpose</h2>
      <p className="layer-description">
        Why does this agent exist?
      </p>

      <QuestionField
        question="What human need does this agent serve?"
        hint="Describe the fundamental problem or opportunity"
        value={data.human_need}
        onChange={(v) => onChange({ ...data, human_need: v })}
        required
      />

      <QuestionField
        question="What does the human gain in capability, understanding, or perspective from this interaction?"
        hint="Focus on the transformation, not just the output"
        value={data.human_gain}
        onChange={(v) => onChange({ ...data, human_gain: v })}
        required
      />

      <QuestionField
        question="What is the goal (not just the task)? What is the agent trying to achieve?"
        hint="Distinguish between the task and the desired outcome"
        value={data.goal}
        onChange={(v) => onChange({ ...data, goal: v })}
        required
      />

      <QuestionField
        question="What does success look like in human terms?"
        hint="Describe the end state from the human's perspective"
        value={data.success_in_human_terms}
        onChange={(v) => onChange({ ...data, success_in_human_terms: v })}
        required
      />

      <QuestionField
        question="What should this agent do, and what must remain human? Where is the complementarity boundary?"
        hint="Define the scope of agent autonomy"
        value={data.complementarity_boundary}
        onChange={(v) => onChange({ ...data, complementarity_boundary: v })}
      />

      <div className="derived-fields">
        <SelectField
          label="Primary role archetype"
          options={[
            'Executor', 'Reviewer', 'Orchestrator',
            'Synthesiser', 'Articulation', 'Exploration'
          ]}
          value={data.role_archetype}
          onChange={(v) => onChange({ ...data, role_archetype: v })}
        />

        <TextField
          label="Human-in-the-loop requirement"
          value={data.human_in_loop_requirement}
          onChange={(v) => onChange({ ...data, human_in_loop_requirement: v })}
        />
      </div>
    </div>
  );
}

// Similar editors for layers 2-9...

// --- TASK ASSIGNMENT ---

function TaskAssignmentView({ specId }: { specId: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState<NewTask>({
    task_name: '',
    task_description: '',
    priority: 5
  });

  return (
    <div className="task-assignment">
      <h1>Task Assignment</h1>
      <h2>Agent: {spec.name}</h2>

      {/* New task form */}
      <div className="new-task-form">
        <h3>Create New Task</h3>

        <TextField
          label="Task Name"
          value={newTask.task_name}
          onChange={(v) => setNewTask({ ...newTask, task_name: v })}
        />

        <TextArea
          label="Task Description"
          value={newTask.task_description}
          onChange={(v) => setNewTask({ ...newTask, task_description: v })}
          hint="Describe what you want the agent to do"
        />

        <Slider
          label="Priority"
          min={1}
          max={10}
          value={newTask.priority}
          onChange={(v) => setNewTask({ ...newTask, priority: v })}
        />

        <Button onClick={submitTask}>Assign Task</Button>
      </div>

      {/* Task queue */}
      <div className="task-queue">
        <h3>Task Queue</h3>

        {['queued', 'running', 'completed', 'failed'].map(status => (
          <div key={status} className={`task-group ${status}`}>
            <h4>{status.charAt(0).toUpperCase() + status.slice(1)}</h4>
            {tasks.filter(t => t.status === status).map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function TaskCard({ task }: { task: Task }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="task-card">
      <div className="header" onClick={() => setExpanded(!expanded)}>
        <h4>{task.task_name}</h4>
        <StatusBadge status={task.status} />
        <span className="timestamp">{formatDate(task.assigned_at)}</span>
      </div>

      {expanded && (
        <div className="details">
          <p>{task.task_description}</p>

          {task.status === 'completed' && (
            <div className="result">
              <h5>Result:</h5>
              <pre>{JSON.stringify(task.result, null, 2)}</pre>
            </div>
          )}

          {task.status === 'running' && (
            <div className="progress">
              <ProgressBar task={task} />
            </div>
          )}

          {task.status === 'failed' && (
            <div className="error">
              <h5>Error:</h5>
              <p>{task.error_message}</p>
            </div>
          )}

          <div className="meta">
            <span>Priority: {task.priority}</span>
            {task.execution_duration_seconds && (
              <span>Duration: {task.execution_duration_seconds}s</span>
            )}
            {task.total_cost_usd && (
              <span>Cost: ${task.total_cost_usd.toFixed(4)}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// --- VERSION HISTORY ---

function VersionHistory({ specId }: { specId: string }) {
  const [versions, setVersions] = useState<Version[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);

  return (
    <div className="version-history">
      <h3>Version History</h3>

      <div className="version-list">
        {versions.map(version => (
          <div
            key={version.id}
            className={`version-item ${selectedVersion === version.id ? 'selected' : ''}`}
            onClick={() => setSelectedVersion(version.id)}
          >
            <div className="version-header">
              <span className="version-number">v{version.version_number}</span>
              <span className="version-date">{formatDate(version.created_at)}</span>
            </div>
            <p className="version-note">{version.version_note}</p>
            <span className="version-author">{version.created_by.name}</span>
          </div>
        ))}
      </div>

      {selectedVersion && (
        <div className="version-actions">
          <Button onClick={() => viewVersion(selectedVersion)}>
            View
          </Button>
          <Button onClick={() => rollbackToVersion(selectedVersion)}>
            Rollback
          </Button>
        </div>
      )}
    </div>
  );
}
```

---
