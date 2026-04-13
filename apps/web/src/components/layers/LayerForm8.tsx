/** @format */

import { useState, useEffect, useCallback } from "react";
import { TextArea, Button, Spinner } from "@heroui/react";
import { api } from "../../lib/api";
import type { Layer8Data } from "../../lib/api";
import { TagInput } from "../shared/TagInput";

interface Props {
  specId: string;
  initialData: Layer8Data | null;
  onSave: () => void;
  onRegisterSave: (fn: () => Promise<void>) => void;
}

export function LayerForm8({
  specId,
  initialData,
  onSave,
  onRegisterSave,
}: Props) {
  const [learningMechanisms, setLearningMechanisms] = useState<string[]>(
    initialData?.learningMechanisms ?? [],
  );
  const [feedbackLoops, setFeedbackLoops] = useState(
    initialData?.feedbackLoops ?? "",
  );
  const [versioningStrategy, setVersioningStrategy] = useState(
    initialData?.versioningStrategy ?? "",
  );
  const [experimentationApproach, setExperimentationApproach] = useState(
    initialData?.experimentationApproach ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      await api.layers.update(specId, 8, {
        learningMechanisms:
          learningMechanisms.length > 0 ? learningMechanisms : undefined,
        feedbackLoops: feedbackLoops || null,
        versioningStrategy: versioningStrategy || null,
        experimentationApproach: experimentationApproach || null,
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
    learningMechanisms,
    feedbackLoops,
    versioningStrategy,
    experimentationApproach,
    onSave,
  ]);

  useEffect(() => {
    onRegisterSave(handleSave);
  }, [handleSave, onRegisterSave]);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Layer 8: Improvement</h3>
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
        How does this agent get better over time?
      </p>

      <TagInput
        label="Learning Mechanisms"
        values={learningMechanisms}
        onChange={setLearningMechanisms}
        placeholder="Add learning mechanism…"
        description="How does this agent improve from feedback or new data?"
      />

      <TextArea
        aria-label="Feedback Loops"
        value={feedbackLoops}
        onChange={(e) => setFeedbackLoops(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Engineer ratings on reviews are logged; monthly retune of scoring weights"
        rows={2}
        className="w-full"
      />

      <TextArea
        aria-label="Versioning Strategy"
        value={versioningStrategy}
        onChange={(e) => setVersioningStrategy(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Semantic versioning; canary rollout to 10% of PRs before full release"
        rows={2}
        className="w-full"
      />

      <TextArea
        aria-label="Experimentation Approach"
        value={experimentationApproach}
        onChange={(e) => setExperimentationApproach(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. A/B test new prompt strategies on low-risk repos first"
        rows={2}
        className="w-full"
      />
    </div>
  );
}
