/** @format */

import { useState, useEffect, useCallback } from "react";
import { TextArea, Button, Spinner } from "@heroui/react";
import { api } from "../../lib/api";
import type { Layer5Data } from "../../lib/api";
import { TagInput } from "../shared/TagInput";

interface Props {
  specId: string;
  initialData: Layer5Data | null;
  onSave: () => void;
  onRegisterSave: (fn: () => Promise<void>) => void;
}

export function LayerForm5({
  specId,
  initialData,
  onSave,
  onRegisterSave,
}: Props) {
  const [verificationMethods, setVerificationMethods] = useState<string[]>(
    initialData?.verificationMethods ?? [],
  );
  const [humanCheckpoints, setHumanCheckpoints] = useState(
    initialData?.humanCheckpoints ?? "",
  );
  const [outputValidation, setOutputValidation] = useState(
    initialData?.outputValidation ?? "",
  );
  const [uncertaintyHandling, setUncertaintyHandling] = useState(
    initialData?.uncertaintyHandling ?? "",
  );
  const [trustSignals, setTrustSignals] = useState<string[]>(
    initialData?.trustSignals ?? [],
  );
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      await api.layers.update(specId, 5, {
        verificationMethods:
          verificationMethods.length > 0 ? verificationMethods : undefined,
        humanCheckpoints: humanCheckpoints || null,
        outputValidation: outputValidation || null,
        uncertaintyHandling: uncertaintyHandling || null,
        trustSignals: trustSignals.length > 0 ? trustSignals : undefined,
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
    verificationMethods,
    humanCheckpoints,
    outputValidation,
    uncertaintyHandling,
    trustSignals,
    onSave,
  ]);

  useEffect(() => {
    onRegisterSave(handleSave);
  }, [handleSave, onRegisterSave]);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Layer 5: Trust</h3>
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
        How do outputs become trustworthy?
      </p>

      <TagInput
        label="Verification Methods"
        values={verificationMethods}
        onChange={setVerificationMethods}
        placeholder="Add verification method…"
        description="How are outputs verified before use?"
      />

      <TextArea
        aria-label="Human Checkpoints"
        value={humanCheckpoints}
        onChange={(e) => setHumanCheckpoints(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Engineer reviews summary before it posts to Slack; team lead approves major risk flags"
        rows={2}
        className="w-full"
      />

      <TextArea
        aria-label="Output Validation"
        value={outputValidation}
        onChange={(e) => setOutputValidation(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. JSON schema check; confidence score threshold ≥ 0.75"
        rows={2}
        className="w-full"
      />

      <TextArea
        aria-label="Uncertainty Handling"
        value={uncertaintyHandling}
        onChange={(e) => setUncertaintyHandling(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Flag as 'uncertain' and escalate to human; never fabricate confidence"
        rows={2}
        className="w-full"
      />

      <TagInput
        label="Trust Signals"
        values={trustSignals}
        onChange={setTrustSignals}
        placeholder="Add trust signal…"
        description="What signals indicate the output should be trusted?"
      />
    </div>
  );
}
