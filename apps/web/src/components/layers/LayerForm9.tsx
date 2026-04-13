/** @format */

import { useState, useEffect, useCallback } from "react";
import { TextArea, Button, Spinner } from "@heroui/react";
import { api } from "../../lib/api";
import type { Layer9Data } from "../../lib/api";
import { TagInput } from "../shared/TagInput";

interface Props {
  specId: string;
  initialData: Layer9Data | null;
  onSave: () => void;
  onRegisterSave: (fn: () => Promise<void>) => void;
}

export function LayerForm9({
  specId,
  initialData,
  onSave,
  onRegisterSave,
}: Props) {
  const [humanCapabilityGains, setHumanCapabilityGains] = useState<string[]>(
    initialData?.humanCapabilityGains ?? [],
  );
  const [skillsTransferred, setSkillsTransferred] = useState<string[]>(
    initialData?.skillsTransferred ?? [],
  );
  const [autonomyPreserved, setAutonomyPreserved] = useState(
    initialData?.autonomyPreserved ?? "",
  );
  const [dependencyRisks, setDependencyRisks] = useState(
    initialData?.dependencyRisks ?? "",
  );
  const [enrichmentMeasures, setEnrichmentMeasures] = useState(
    initialData?.enrichmentMeasures ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      await api.layers.update(specId, 9, {
        humanCapabilityGains:
          humanCapabilityGains.length > 0 ? humanCapabilityGains : undefined,
        skillsTransferred:
          skillsTransferred.length > 0 ? skillsTransferred : undefined,
        autonomyPreserved: autonomyPreserved || null,
        dependencyRisks: dependencyRisks || null,
        enrichmentMeasures: enrichmentMeasures || null,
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
    humanCapabilityGains,
    skillsTransferred,
    autonomyPreserved,
    dependencyRisks,
    enrichmentMeasures,
    onSave,
  ]);

  useEffect(() => {
    onRegisterSave(handleSave);
  }, [handleSave, onRegisterSave]);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Layer 9: Human Enrichment</h3>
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
        Is every human more capable after engaging with this agent?
      </p>

      <TagInput
        label="Human Capability Gains"
        values={humanCapabilityGains}
        onChange={setHumanCapabilityGains}
        placeholder="Add capability gain…"
        description="What new abilities do humans gain from working with this agent?"
      />

      <TagInput
        label="Skills Transferred"
        values={skillsTransferred}
        onChange={setSkillsTransferred}
        placeholder="Add transferred skill…"
        description="What skills or knowledge does the agent transfer to humans over time?"
      />

      <TextArea
        aria-label="Autonomy Preserved"
        value={autonomyPreserved}
        onChange={(e) => setAutonomyPreserved(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Human retains final approval; agent surfaces options, never mandates"
        rows={2}
        className="w-full"
      />

      <TextArea
        aria-label="Dependency Risks"
        value={dependencyRisks}
        onChange={(e) => setDependencyRisks(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Reviewers may stop reading diffs carefully; team may lose skill in manual code review"
        rows={2}
        className="w-full"
      />

      <TextArea
        aria-label="Enrichment Measures"
        value={enrichmentMeasures}
        onChange={(e) => setEnrichmentMeasures(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Quarterly survey on code review confidence; track manual review rate over time"
        rows={2}
        className="w-full"
      />
    </div>
  );
}
