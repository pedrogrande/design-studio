/** @format */

import { useState, useEffect, useCallback } from "react";
import { Spinner, Chip } from "@heroui/react";
import { api } from "../../lib/api";
import type { SpecAnalytics as SpecAnalyticsData } from "../../lib/api";

interface Props {
  specId: string;
}

const LAYER_NAMES: Record<number, string> = {
  1: "Purpose",
  2: "Identity",
  3: "Specification",
  4: "Context",
  5: "Trust",
  6: "Safety",
  7: "Ecosystem",
  8: "Improvement",
  9: "Human Enrichment",
};

function formatRate(rate: number | null): string {
  if (rate === null) return "—";
  return `${Math.round(rate)}%`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusColor(
  status: string,
): "default" | "warning" | "success" | "danger" {
  switch (status) {
    case "in_review":
      return "warning";
    case "approved":
      return "success";
    case "deprecated":
      return "danger";
    default:
      return "default";
  }
}

function statusLabel(status: string): string {
  switch (status) {
    case "in_review":
      return "In Review";
    case "approved":
      return "Approved";
    case "deprecated":
      return "Deprecated";
    default:
      return "Draft";
  }
}

interface StatCardProps {
  label: string;
  value: string | number;
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-center">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}

function SpecAnalyticsInner({ specId }: Props) {
  const [data, setData] = useState<SpecAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async () => {
    try {
      const result = await api.analytics.get(specId);
      setData(result);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to load analytics",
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
        <Spinner />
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

  if (!data) return null;

  return (
    <div className="space-y-8">
      {/* Section 1 — Completion */}
      <section>
        <h2 className="text-lg font-semibold mb-4">Layer Completion</h2>
        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-4">
          <p className="text-3xl font-bold text-gray-900">
            Overall:{" "}
            <span className="text-blue-600">{data.completion.overall}%</span>
          </p>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
              const pct = data.completion.layers[String(n)] ?? 0;
              return (
                <div key={n} className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 w-36 shrink-0">
                    {n}. {LAYER_NAMES[n]}
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-500 w-10 text-right shrink-0">
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2 — Task Execution */}
      <section>
        <h2 className="text-lg font-semibold mb-4">Task Execution</h2>
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Total Tasks" value={data.tasks.total} />
          <StatCard label="Completed" value={data.tasks.completed} />
          <StatCard label="Failed" value={data.tasks.failed} />
          <StatCard label="Pending" value={data.tasks.pending} />
          <StatCard label="Running" value={data.tasks.running} />
          <StatCard
            label="Success Rate"
            value={formatRate(data.tasks.successRate)}
          />
        </div>
      </section>

      {/* Section 3 — AI Assistance */}
      <section>
        <h2 className="text-lg font-semibold mb-4">AI Assistance</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            label="Suggestions Requested"
            value={data.ai.suggestionsRequested}
          />
          <StatCard label="Accepted" value={data.ai.suggestionsAccepted} />
          <StatCard label="Rejected" value={data.ai.suggestionsRejected} />
          <StatCard
            label="Acceptance Rate"
            value={formatRate(data.ai.acceptanceRate)}
          />
        </div>
      </section>

      {/* Section 4 — Spec Info */}
      <section>
        <h2 className="text-lg font-semibold mb-4">Spec Info</h2>
        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 w-32 shrink-0">Status</span>
            <Chip size="sm" variant="soft" color={statusColor(data.specStatus)}>
              {statusLabel(data.specStatus)}
            </Chip>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 w-32 shrink-0">Created</span>
            <span className="text-sm text-gray-900">
              {formatDate(data.createdAt)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 w-32 shrink-0">
              Last Updated
            </span>
            <span className="text-sm text-gray-900">
              {formatDate(data.updatedAt)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 w-32 shrink-0">
              Version Snapshots
            </span>
            <span className="text-sm text-gray-900">{data.versionCount}</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export function SpecAnalytics(props: Props) {
  return <SpecAnalyticsInner {...props} />;
}

export default SpecAnalytics;
