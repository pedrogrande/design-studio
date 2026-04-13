/** @format */

import { ProgressBar, Tooltip } from "@heroui/react";
import type { CompletionStatus } from "../../lib/api";

interface Props {
  completion: CompletionStatus;
}

const LAYER_NAMES = [
  "Purpose",
  "Identity",
  "Specification",
  "Context",
  "Trust",
  "Safety",
  "Ecosystem",
  "Improvement",
  "Human Enrichment",
] as const;

function dotColor(pct: number): string {
  if (pct === 100) return "bg-green-500";
  if (pct > 0) return "bg-amber-400";
  return "bg-red-400";
}

function dotRing(pct: number): string {
  if (pct === 100) return "ring-green-400";
  if (pct > 0) return "ring-amber-300";
  return "ring-red-300";
}

const LAYERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function CompletionMeter({ completion }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 items-center">
        {LAYERS.map((n, i) => {
          const pct = completion.layers[n];
          return (
            <Tooltip key={n} delay={0}>
              <span
                className={`w-5 h-5 rounded-full cursor-default ring-2 ring-offset-1 ${dotColor(pct)} ${dotRing(pct)} transition-colors`}
                aria-label={`Layer ${n}: ${pct}%`}
              />
              <Tooltip.Content>
                <p>{`${n}. ${LAYER_NAMES[i]}: ${pct}%`}</p>
              </Tooltip.Content>
            </Tooltip>
          );
        })}
      </div>
      <div className="space-y-1">
        <p className="text-xs text-gray-500">{completion.overall}% overall</p>
        <ProgressBar
          value={completion.overall}
          aria-label={`Overall completion: ${completion.overall}%`}
          className="w-full"
        >
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
        </ProgressBar>
      </div>
    </div>
  );
}
