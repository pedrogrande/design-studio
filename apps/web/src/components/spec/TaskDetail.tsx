/** @format */

import { useState, useEffect, useCallback } from "react";
import { Button, Spinner, Chip } from "@heroui/react";
import { Play } from "lucide-react";
import { api } from "../../lib/api";
import type { TaskDetail as TaskDetailData } from "../../lib/api";

interface Props {
  specId: string;
  taskId: string;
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

function stepTypeColor(
  stepType: string,
): "default" | "accent" | "success" | "danger" {
  switch (stepType) {
    case "tool_call":
      return "accent";
    case "agent_response":
      return "success";
    case "error":
      return "danger";
    default:
      return "default";
  }
}

function stepTypeLabel(stepType: string): string {
  return stepType.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function TaskDetailInner({ specId, taskId }: Props) {
  const [task, setTask] = useState<TaskDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [executing, setExecuting] = useState(false);
  const [executeError, setExecuteError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api.tasks.get(taskId);
      setTask(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load task");
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExecute = async () => {
    setExecuting(true);
    setExecuteError("");
    try {
      const updated = await api.tasks.execute(taskId);
      setTask(updated);
    } catch (err) {
      setExecuteError(err instanceof Error ? err.message : "Execution failed");
    } finally {
      setExecuting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center gap-2 py-12 text-gray-500">
        <Spinner />
        <span className="text-sm">Loading task…</span>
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

  if (!task) return null;

  return (
    <div className="space-y-6">
      {/* Task header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {task.title}
            </h2>
            {task.description && (
              <p className="text-sm text-gray-600 mt-1">{task.description}</p>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Chip size="sm" variant="soft" color={statusColor(task.status)}>
              {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
            </Chip>
            {task.status === "pending" && (
              <Button
                size="sm"
                variant="outline"
                isDisabled={executing}
                onPress={handleExecute}
              >
                {executing ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <Play size={12} className="inline" /> Execute
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-600">Priority</span>
            <p className="text-gray-800">{task.priority}</p>
          </div>
          {task.startedAt && (
            <div>
              <span className="font-medium text-gray-600">Started</span>
              <p className="text-gray-800">
                {new Date(task.startedAt).toLocaleString()}
              </p>
            </div>
          )}
          {task.completedAt && (
            <div>
              <span className="font-medium text-gray-600">Completed</span>
              <p className="text-gray-800">
                {new Date(task.completedAt).toLocaleString()}
              </p>
            </div>
          )}
        </div>

        {executeError && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
            {executeError}
          </p>
        )}
      </div>

      {/* Error message */}
      {task.errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-red-700 mb-1">Error</h3>
          <p className="text-sm text-red-600">{task.errorMessage}</p>
        </div>
      )}

      {/* Result */}
      {task.result && (
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Result</h3>
          <pre className="text-xs bg-gray-50 rounded-lg p-3 overflow-x-auto text-gray-800">
            {JSON.stringify(task.result, null, 2)}
          </pre>
        </div>
      )}

      {/* Execution steps */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-700">Execution Steps</h3>
        {task.steps.length === 0 ? (
          task.status === "pending" || task.status === "running" ? (
            <div className="text-center py-8 text-gray-400">
              <p>No steps yet.</p>
              {task.status === "pending" ? (
                <p className="text-sm mt-1">
                  Execute the task to see steps appear here.
                </p>
              ) : (
                <p className="text-sm mt-1">
                  Task is running — steps will appear shortly.
                </p>
              )}
            </div>
          ) : null
        ) : (
          <div className="space-y-3">
            {task.steps.map((step) => (
              <div
                key={step.id}
                className="bg-white border border-gray-200 rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600">
                    {step.stepNumber}
                  </span>
                  <Chip
                    size="sm"
                    variant="soft"
                    color={stepTypeColor(step.stepType)}
                  >
                    {stepTypeLabel(step.stepType)}
                  </Chip>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {step.content}
                </p>
                {step.metadata && Object.keys(step.metadata).length > 0 && (
                  <pre className="mt-2 text-xs bg-gray-50 rounded p-2 overflow-x-auto text-gray-500">
                    {JSON.stringify(step.metadata, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function TaskDetail(props: Props) {
  return <TaskDetailInner {...props} />;
}

export default TaskDetail;
