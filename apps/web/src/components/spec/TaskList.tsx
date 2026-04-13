/** @format */

import { useState, useEffect, useCallback } from "react";
import { Button, Spinner, Chip, Input, TextArea } from "@heroui/react";
import { Plus, Play } from "lucide-react";
import { api } from "../../lib/api";
import type { TaskSummary } from "../../lib/api";

interface Props {
  specId: string;
}

function statusColor(
  status: string,
): "default" | "warning" | "success" | "danger" {
  switch (status) {
    case "running":
      return "warning";
    case "completed":
      return "success";
    case "failed":
      return "danger";
    default:
      return "default";
  }
}

function statusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function TaskListInner({ specId }: Props) {
  const [tasks, setTasks] = useState<TaskSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("5");
  const [inputJson, setInputJson] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [executingId, setExecutingId] = useState<string | null>(null);
  const [executeErrors, setExecuteErrors] = useState<Record<string, string>>(
    {},
  );

  const load = useCallback(async () => {
    try {
      const data = await api.tasks.list(specId);
      setTasks(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [specId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async () => {
    if (!title.trim()) return;
    let parsedInput: Record<string, unknown> | null = null;
    if (inputJson.trim()) {
      try {
        parsedInput = JSON.parse(inputJson.trim()) as Record<string, unknown>;
      } catch {
        setCreateError("Input is not valid JSON");
        return;
      }
    }
    setCreating(true);
    setCreateError("");
    try {
      const task = await api.tasks.create({
        specId,
        title: title.trim(),
        description: description.trim() || null,
        priority: priority ? parseInt(priority, 10) : 5,
        input: parsedInput,
      });
      setTasks((prev) => [task, ...prev]);
      setTitle("");
      setDescription("");
      setPriority("5");
      setInputJson("");
      setShowForm(false);
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Failed to create task",
      );
    } finally {
      setCreating(false);
    }
  };

  const handleExecute = async (taskId: string) => {
    setExecutingId(taskId);
    setExecuteErrors((prev) => ({ ...prev, [taskId]: "" }));
    try {
      const updated = await api.tasks.execute(taskId);
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: updated.status,
                startedAt: updated.startedAt,
                completedAt: updated.completedAt,
              }
            : t,
        ),
      );
    } catch (err) {
      setExecuteErrors((prev) => ({
        ...prev,
        [taskId]: err instanceof Error ? err.message : "Execution failed",
      }));
    } finally {
      setExecutingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center gap-2 py-12 text-gray-500">
        <Spinner />
        <span className="text-sm">Loading tasks…</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
        {loadError}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with New Task button */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">Tasks</h2>
        <Button
          size="sm"
          variant="outline"
          onPress={() => setShowForm((v) => !v)}
        >
          <Plus size={14} className="inline" />{" "}
          {showForm ? "Cancel" : "New Task"}
        </Button>
      </div>

      {/* Inline create form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">New Task</h3>
          <div>
            <label
              htmlFor="task-title"
              className="block text-xs font-medium text-gray-600 mb-1"
            >
              Title <span className="text-red-500">*</span>
            </label>
            <Input
              id="task-title"
              aria-label="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full"
            />
          </div>
          <div>
            <label
              htmlFor="task-description"
              className="block text-xs font-medium text-gray-600 mb-1"
            >
              Description
            </label>
            <TextArea
              id="task-description"
              aria-label="Task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description…"
              rows={2}
              className="w-full"
            />
          </div>
          <div>
            <label
              htmlFor="task-priority"
              className="block text-xs font-medium text-gray-600 mb-1"
            >
              Priority (1–10)
            </label>
            <Input
              id="task-priority"
              aria-label="Task priority"
              type="number"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              min="1"
              max="10"
              className="w-24"
            />
          </div>
          <div>
            <label
              htmlFor="task-input"
              className="block text-xs font-medium text-gray-600 mb-1"
            >
              Input (JSON, optional)
            </label>
            <TextArea
              id="task-input"
              aria-label="Input JSON"
              value={inputJson}
              onChange={(e) => setInputJson(e.target.value)}
              placeholder='{"key": "value"}'
              rows={3}
              className="w-full font-mono text-xs"
            />
          </div>
          {createError && <p className="text-sm text-red-600">{createError}</p>}
          <Button
            size="sm"
            onPress={handleCreate}
            isDisabled={creating || !title.trim()}
          >
            {creating ? (
              <>
                <Spinner size="sm" />
                <span className="ml-1">Creating…</span>
              </>
            ) : (
              "Create Task"
            )}
          </Button>
        </div>
      )}

      {/* Task list */}
      {tasks.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <p>No tasks yet.</p>
          <p className="text-sm mt-1">
            Create a task to start executing this spec.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {task.title}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Priority {task.priority} ·{" "}
                  {new Date(task.createdAt).toLocaleString()}
                </p>
                {executeErrors[task.id] && (
                  <p className="text-xs text-red-600 mt-1">
                    {executeErrors[task.id]}
                  </p>
                )}
              </div>
              <Chip size="sm" variant="soft" color={statusColor(task.status)}>
                {statusLabel(task.status)}
              </Chip>
              <div className="flex items-center gap-2 shrink-0">
                {task.status === "pending" && (
                  <Button
                    size="sm"
                    variant="outline"
                    isDisabled={executingId === task.id}
                    onPress={() => handleExecute(task.id)}
                  >
                    {executingId === task.id ? (
                      <Spinner size="sm" />
                    ) : (
                      <>
                        <Play size={12} className="inline" /> Execute
                      </>
                    )}
                  </Button>
                )}
                <a
                  href={`/specs/${specId}/tasks/${task.id}`}
                  className="text-sm text-blue-600 hover:underline"
                >
                  {task.status === "completed" ? "View steps" : "View"}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TaskList(props: Props) {
  return <TaskListInner {...props} />;
}

export default TaskList;
