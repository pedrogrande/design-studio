/** @format */

import { useState, useEffect, useCallback } from "react";
import { Spinner, Chip } from "@heroui/react";
import { api } from "../../lib/api";
import type { AuditEntry } from "../../lib/api";

interface Props {
  specId: string;
}

function actionColor(
  action: string,
): "default" | "primary" | "success" | "warning" | "danger" {
  if (action.includes("created")) return "success";
  if (action.includes("updated")) return "primary";
  if (action.includes("deleted")) return "danger";
  if (action.includes("approved")) return "success";
  if (action.includes("version")) return "warning";
  return "default";
}

function actionLabel(action: string): string {
  return action
    .replace(/\./g, " › ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function summariseDetails(details: Record<string, unknown>): string {
  if (!details || Object.keys(details).length === 0) return "";
  const keys = Object.keys(details);
  if (keys.length === 1 && keys[0] === "after") {
    const after = details["after"];
    if (after && typeof after === "object") {
      const fields = Object.keys(after as object)
        .filter(
          (k) => !["specId", "completionPercentage", "lastUpdated"].includes(k),
        )
        .slice(0, 3);
      return fields.length > 0 ? `Fields: ${fields.join(", ")}` : "";
    }
  }
  return keys.slice(0, 3).join(", ");
}

function AuditLogListInner({ specId }: Props) {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api.audit.list(specId);
      setEntries(data);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to load audit log",
      );
    } finally {
      setLoading(false);
    }
  }, [specId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner label="Loading audit log…" />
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

  if (entries.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        <p>No audit events yet.</p>
        <p className="text-sm mt-1">
          Events will appear here as the spec is edited.
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200" />
      <ul className="space-y-4 pl-12">
        {entries.map((entry) => {
          const summary = summariseDetails(entry.details);
          return (
            <li key={entry.id} className="relative">
              {/* Timeline dot */}
              <div
                className="absolute -left-8 top-2 h-3 w-3 rounded-full border-2 border-white shadow-sm"
                style={{
                  backgroundColor:
                    actionColor(entry.action) === "success"
                      ? "#22c55e"
                      : actionColor(entry.action) === "danger"
                        ? "#ef4444"
                        : actionColor(entry.action) === "warning"
                          ? "#f59e0b"
                          : actionColor(entry.action) === "primary"
                            ? "#3b82f6"
                            : "#9ca3af",
                }}
              />
              <div className="bg-white border border-gray-200 rounded-xl p-3">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <Chip
                    size="sm"
                    variant="flat"
                    color={actionColor(entry.action)}
                    className="text-xs"
                  >
                    {actionLabel(entry.action)}
                  </Chip>
                  <time className="text-xs text-gray-400">
                    {new Date(entry.timestamp).toLocaleString()}
                  </time>
                </div>
                {summary && (
                  <p className="text-xs text-gray-500 mt-1.5">{summary}</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function AuditLogList({ specId }: Props) {
  return <AuditLogListInner specId={specId} />;
}
