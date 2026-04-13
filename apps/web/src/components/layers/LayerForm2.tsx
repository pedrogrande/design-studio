/** @format */

import { useState, useEffect, useCallback } from "react";
import { Input, TextArea, Switch, Label, Button, Spinner } from "@heroui/react";
import { api } from "../../lib/api";
import type { Layer2Data } from "../../lib/api";
import { TagInput } from "../shared/TagInput";

interface Props {
  specId: string;
  initialData: Layer2Data | null;
  onSave: () => void;
  onRegisterSave: (fn: () => Promise<void>) => void;
}

export function LayerForm2({
  specId,
  initialData,
  onSave,
  onRegisterSave,
}: Props) {
  const [roleArchetype, setRoleArchetype] = useState(
    initialData?.roleArchetype ?? "",
  );
  const [cognitiveOrientation, setCognitiveOrientation] = useState(
    initialData?.cognitiveOrientation ?? "",
  );
  const [theoryOfMindNeeded, setTheoryOfMindNeeded] = useState(
    initialData?.theoryOfMindNeeded ?? false,
  );
  const [theoryOfMindScope, setTheoryOfMindScope] = useState(
    initialData?.theoryOfMindScope ?? "",
  );
  const [primaryCapabilities, setPrimaryCapabilities] = useState<string[]>(
    initialData?.primaryCapabilities ?? [],
  );
  const [coreBeliefs, setCoreBeliefs] = useState(
    initialData?.coreBeliefs ?? "",
  );
  const [explicitlyOutOfScope, setExplicitlyOutOfScope] = useState<string[]>(
    initialData?.explicitlyOutOfScope ?? [],
  );
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      await api.layers.update(specId, 2, {
        roleArchetype: roleArchetype || undefined,
        cognitiveOrientation: cognitiveOrientation || undefined,
        theoryOfMindNeeded,
        theoryOfMindScope: theoryOfMindScope || null,
        primaryCapabilities:
          primaryCapabilities.length > 0 ? primaryCapabilities : undefined,
        coreBeliefs: coreBeliefs || null,
        explicitlyOutOfScope:
          explicitlyOutOfScope.length > 0 ? explicitlyOutOfScope : undefined,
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
    roleArchetype,
    cognitiveOrientation,
    theoryOfMindNeeded,
    theoryOfMindScope,
    primaryCapabilities,
    coreBeliefs,
    explicitlyOutOfScope,
    onSave,
  ]);

  useEffect(() => {
    onRegisterSave(handleSave);
  }, [handleSave, onRegisterSave]);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Layer 2: Identity</h3>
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

      <p className="text-sm text-gray-500">What is this agent?</p>

      <Input
        aria-label="Role Archetype"
        value={roleArchetype}
        onChange={(e) => setRoleArchetype(e.target.value)}
        onBlur={handleSave}
        required
        placeholder="e.g. Reviewer"
        className="w-full border rounded px-3 py-2 text-sm"
      />

      <Input
        aria-label="Cognitive Orientation"
        value={cognitiveOrientation}
        onChange={(e) => setCognitiveOrientation(e.target.value)}
        onBlur={handleSave}
        required
        placeholder="e.g. Analytical, Systematic"
        className="w-full border rounded px-3 py-2 text-sm"
      />

      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div>
          <p className="text-sm font-medium">Theory of Mind Needed</p>
          <p className="text-xs text-gray-500">
            Does this agent need to model other agents' or humans' beliefs?
          </p>
        </div>
        <Switch
          isSelected={theoryOfMindNeeded}
          onChange={setTheoryOfMindNeeded}
        >
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
        </Switch>
      </div>

      {theoryOfMindNeeded && (
        <TextArea
          aria-label="Theory of Mind Scope"
          value={theoryOfMindScope}
          onChange={(e) => setTheoryOfMindScope(e.target.value)}
          onBlur={handleSave}
          placeholder="e.g. Must model reviewer preferences and developer intent"
          rows={2}
          className="w-full border rounded px-3 py-2 text-sm"
        />
      )}

      <TagInput
        label="Primary Capabilities"
        values={primaryCapabilities}
        onChange={setPrimaryCapabilities}
        placeholder="Add capability…"
        description="Key things this agent can do"
      />

      <TextArea
        aria-label="Core Beliefs"
        value={coreBeliefs}
        onChange={(e) => setCoreBeliefs(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Code quality matters more than speed; humans should always have override"
        rows={3}
        className="w-full border rounded px-3 py-2 text-sm"
      />

      <TagInput
        label="Explicitly Out of Scope"
        values={explicitlyOutOfScope}
        onChange={setExplicitlyOutOfScope}
        placeholder="Add out-of-scope item…"
        description="Things this agent explicitly does NOT do"
      />
    </div>
  );
}
