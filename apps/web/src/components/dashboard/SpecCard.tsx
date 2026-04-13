/** @format */

import { Card, CardContent, CardHeader, Chip } from "@heroui/react";
import type { SpecSummary } from "../../lib/api";

interface Props {
  spec: SpecSummary;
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

function completionColor(pct: number): string {
  if (pct >= 80) return "bg-green-500";
  if (pct >= 40) return "bg-amber-400";
  return "bg-red-400";
}

export function SpecCard({ spec }: Props) {
  return (
    <a href={`/specs/${spec.id}`} className="block hover:no-underline group">
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
        <CardHeader className="flex justify-between items-start gap-2 pb-2">
          <div className="min-w-0">
            <h3 className="text-base font-semibold truncate group-hover:text-blue-600 transition-colors">
              {spec.name}
            </h3>
            <p className="text-xs text-gray-500 truncate">/{spec.slug}</p>
          </div>
          <Chip
            size="sm"
            variant="flat"
            color={statusColor(spec.status)}
            className="shrink-0"
          >
            {statusLabel(spec.status)}
          </Chip>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          {spec.phase && (
            <p className="text-sm text-gray-600">Phase {spec.phase}</p>
          )}
          {spec.tags && spec.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {spec.tags.slice(0, 4).map((tag) => (
                <Chip
                  key={tag}
                  size="sm"
                  variant="bordered"
                  className="text-xs"
                >
                  {tag}
                </Chip>
              ))}
              {spec.tags.length > 4 && (
                <span className="text-xs text-gray-400 self-center">
                  +{spec.tags.length - 4}
                </span>
              )}
            </div>
          )}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">Completion</span>
              <span className="text-xs font-medium text-gray-700">
                {spec.completionPercentage}%
              </span>
            </div>
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${completionColor(spec.completionPercentage)}`}
                style={{ width: `${spec.completionPercentage}%` }}
              />
            </div>
          </div>
          <p className="text-xs text-gray-400">
            Updated {new Date(spec.updatedAt).toLocaleDateString()}
          </p>
        </CardContent>
      </Card>
    </a>
  );
}
