/** @format */

import { useState, useEffect, useCallback } from "react";
import { TextArea, Button, Spinner } from "@heroui/react";
import { api } from "../../lib/api";
import type { Layer6Data } from "../../lib/api";
import { TagInput } from "../shared/TagInput";

interface Props {
  specId: string;
  initialData: Layer6Data | null;
  onSave: () => void;
  onRegisterSave: (fn: () => Promise<void>) => void;
}

export function LayerForm6({
  specId,
  initialData,
  onSave,
  onRegisterSave,
}: Props) {
  const [failureModes, setFailureModes] = useState<string[]>(
    initialData?.failureModes ?? [],
  );
  const [fallbackBehavior, setFallbackBehavior] = useState(
    initialData?.fallbackBehavior ?? "",
  );
  const [humanEscalationTriggers, setHumanEscalationTriggers] = useState<
    string[]
  >(initialData?.humanEscalationTriggers ?? []);
  const [boundaryConditions, setBoundaryConditions] = useState(
    initialData?.boundaryConditions ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      await api.layers.update(specId, 6, {
        failureModes: failureModes.length > 0 ? failureModes : undefined,
        fallbackBehavior: fallbackBehavior || null,
        humanEscalationTriggers:
          humanEscalationTriggers.length > 0
            ? humanEscalationTriggers
            : undefined,
        boundaryConditions: boundaryConditions || null,
      });
      setSaveStatus("success");
      onSave();
      setTimeout(() => setSaveStatus("idle"), 2500);
    } catch {
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  }, [
    specId,
    failureModes,
    fallbackBehavior,
    humanEscalationTriggers,
    boundaryConditions,
    onSave,
  ]);

  useEffect(() => {
    onRegisterSave(handleSave);
  }, [handleSave, onRegisterSave]);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Layer 6: Safety</h3>
        <div className="flex items-center gap-3">
          {saving && <Spinner size="sm" />}
          {saveStatus === "success" && (
            <span className="text-sm text-green-600">Saved</span>
          )}
          {saveStatus === "error" && (
            <span className="text-sm text-red-600">Save failed</span>
          )}
          <Button size="sm" onPress={handleSave} isDisabled={saving}>
            Save
          </Button>
        </div>
      </div>

      <p className="text-sm text-gray-500">
        What happens when things go wrong?
      </p>

      <TagInput
        label="Failure Modes"
        values={failureModes}
        onChange={setFailureModes}
        placeholder="Add failure mode…"
        description="Known or anticipated ways this agent can fail"
      />

      <TextArea
        aria-label="Fallback Behavior"
        value={fallbackBehavior}
        onChange={(e) => setFallbackBehavior(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Return partial output with confidence warning; alert on-call engineer"
        rows={2}
        className="w-full"
      />

      <TagInput
        label="Human Escalation Triggers"
        values={humanEscalationTriggers}
        onChange={setHumanEscalationTriggers}
        placeholder="Add escalation trigger…"
        description="Conditions that require human intervention"
      />

      <TextArea
        aria-label="Boundary Conditions"
        value={boundaryConditions}
        onChange={(e) => setBoundaryConditions(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Never process PRs with more than 10,000 changed lines; refuse if no spec provided"
        rows={3}
        className="w-full"
      />
    </div>
  );
}
