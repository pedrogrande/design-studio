/** @format */

import { useState, useEffect, useCallback } from "react";
import { TextArea, Button, Spinner } from "@heroui/react";
import { api } from "../../lib/api";
import type { Layer4Data } from "../../lib/api";
import { TagInput } from "../shared/TagInput";

interface Props {
  specId: string;
  initialData: Layer4Data | null;
  onSave: () => void;
  onRegisterSave: (fn: () => Promise<void>) => void;
}

export function LayerForm4({
  specId,
  initialData,
  onSave,
  onRegisterSave,
}: Props) {
  const [inputSources, setInputSources] = useState<string[]>(
    initialData?.inputSources ?? [],
  );
  const [contextWindow, setContextWindow] = useState(
    initialData?.contextWindow ?? "",
  );
  const [priorKnowledge, setPriorKnowledge] = useState(
    initialData?.priorKnowledge ?? "",
  );
  const [dynamicContextSources, setDynamicContextSources] = useState<string[]>(
    initialData?.dynamicContextSources ?? [],
  );
  const [contextLimitations, setContextLimitations] = useState(
    initialData?.contextLimitations ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      await api.layers.update(specId, 4, {
        inputSources: inputSources.length > 0 ? inputSources : undefined,
        contextWindow: contextWindow || null,
        priorKnowledge: priorKnowledge || null,
        dynamicContextSources:
          dynamicContextSources.length > 0 ? dynamicContextSources : undefined,
        contextLimitations: contextLimitations || null,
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
    inputSources,
    contextWindow,
    priorKnowledge,
    dynamicContextSources,
    contextLimitations,
    onSave,
  ]);

  useEffect(() => {
    onRegisterSave(handleSave);
  }, [handleSave, onRegisterSave]);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Layer 4: Context</h3>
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
        What does the agent know, and when?
      </p>

      <TagInput
        label="Input Sources"
        values={inputSources}
        onChange={setInputSources}
        placeholder="Add input source…"
        description="Where does this agent get its inputs?"
      />

      <TextArea
        aria-label="Context Window"
        value={contextWindow}
        onChange={(e) => setContextWindow(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. The diff of the PR, linked issue description, repository README"
        rows={2}
        className="w-full"
      />

      <TextArea
        aria-label="Prior Knowledge"
        value={priorKnowledge}
        onChange={(e) => setPriorKnowledge(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. General coding best practices, team style guide (v2.1)"
        rows={2}
        className="w-full"
      />

      <TagInput
        label="Dynamic Context Sources"
        values={dynamicContextSources}
        onChange={setDynamicContextSources}
        placeholder="Add dynamic source…"
        description="Sources fetched at runtime (APIs, RAG, tools)"
      />

      <TextArea
        aria-label="Context Limitations"
        value={contextLimitations}
        onChange={(e) => setContextLimitations(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Cannot access production logs; no visibility into CI/CD history"
        rows={2}
        className="w-full"
      />
    </div>
  );
}
