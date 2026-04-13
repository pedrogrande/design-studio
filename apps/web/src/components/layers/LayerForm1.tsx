/** @format */

import { useState, useEffect, useCallback } from "react";
import {
  Input,
  TextArea,
  Select,
  ListBox,
  Button,
  Spinner,
} from "@heroui/react";
import { api } from "../../lib/api";
import type { Layer1Data } from "../../lib/api";
import { SuggestionPanel } from "../shared/SuggestionPanel";

interface Props {
  specId: string;
  initialData: Layer1Data | null;
  onSave: () => void;
  onRegisterSave: (fn: () => Promise<void>) => void;
}

const ROLE_ARCHETYPES = [
  "Executor",
  "Reviewer",
  "Orchestrator",
  "Synthesiser",
  "Articulation",
  "Exploration",
] as const;

export function LayerForm1({
  specId,
  initialData,
  onSave,
  onRegisterSave,
}: Props) {
  const [humanNeed, setHumanNeed] = useState(initialData?.humanNeed ?? "");
  const [goal, setGoal] = useState(initialData?.goal ?? "");
  const [humanGain, setHumanGain] = useState(initialData?.humanGain ?? "");
  const [successInHumanTerms, setSuccessInHumanTerms] = useState(
    initialData?.successInHumanTerms ?? "",
  );
  const [complementarityBoundary, setComplementarityBoundary] = useState(
    initialData?.complementarityBoundary ?? "",
  );
  const [roleArchetype, setRoleArchetype] = useState(
    initialData?.roleArchetype ?? "",
  );
  const [humanInLoopRequirement, setHumanInLoopRequirement] = useState(
    initialData?.humanInLoopRequirement ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      await api.layers.update(specId, 1, {
        humanNeed: humanNeed || undefined,
        goal: goal || undefined,
        humanGain: humanGain || null,
        successInHumanTerms: successInHumanTerms || null,
        complementarityBoundary: complementarityBoundary || null,
        roleArchetype: roleArchetype || null,
        humanInLoopRequirement: humanInLoopRequirement || null,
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
    humanNeed,
    goal,
    humanGain,
    successInHumanTerms,
    complementarityBoundary,
    roleArchetype,
    humanInLoopRequirement,
    onSave,
  ]);

  useEffect(() => {
    onRegisterSave(handleSave);
  }, [handleSave, onRegisterSave]);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Layer 1: Purpose</h3>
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
        Why does this agent exist? What human need does it serve?
      </p>

      <Input
        aria-label="Human Need"
        value={humanNeed}
        onChange={(e) => setHumanNeed(e.target.value)}
        onBlur={handleSave}
        required
        placeholder="e.g. Teams need faster code review to ship safely"
        className="w-full"
      />
      <SuggestionPanel
        specId={specId}
        layerNumber={1}
        fieldName="humanNeed"
        fieldLabel="Human Need"
        currentValue={humanNeed}
        layerContext={{
          humanNeed,
          goal,
          humanGain,
          successInHumanTerms,
          complementarityBoundary,
          roleArchetype,
          humanInLoopRequirement,
        }}
        onAccept={(value) => setHumanNeed(value)}
      />

      <Input
        aria-label="Goal"
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        onBlur={handleSave}
        required
        placeholder="e.g. Review pull requests and flag risks"
        className="w-full"
      />
      <SuggestionPanel
        specId={specId}
        layerNumber={1}
        fieldName="goal"
        fieldLabel="Goal"
        currentValue={goal}
        layerContext={{
          humanNeed,
          goal,
          humanGain,
          successInHumanTerms,
          complementarityBoundary,
          roleArchetype,
          humanInLoopRequirement,
        }}
        onAccept={(value) => setGoal(value)}
      />

      <TextArea
        aria-label="Human Gain"
        value={humanGain}
        onChange={(e) => setHumanGain(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Engineers save 30 minutes per PR review"
        rows={2}
        className="w-full"
      />
      <SuggestionPanel
        specId={specId}
        layerNumber={1}
        fieldName="humanGain"
        fieldLabel="Human Gain"
        currentValue={humanGain}
        layerContext={{
          humanNeed,
          goal,
          humanGain,
          successInHumanTerms,
          complementarityBoundary,
          roleArchetype,
          humanInLoopRequirement,
        }}
        onAccept={(value) => setHumanGain(value)}
      />

      <TextArea
        aria-label="Success in Human Terms"
        value={successInHumanTerms}
        onChange={(e) => setSuccessInHumanTerms(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Fewer regressions shipped to production"
        rows={2}
        className="w-full"
      />
      <SuggestionPanel
        specId={specId}
        layerNumber={1}
        fieldName="successInHumanTerms"
        fieldLabel="Success in Human Terms"
        currentValue={successInHumanTerms}
        layerContext={{
          humanNeed,
          goal,
          humanGain,
          successInHumanTerms,
          complementarityBoundary,
          roleArchetype,
          humanInLoopRequirement,
        }}
        onAccept={(value) => setSuccessInHumanTerms(value)}
      />

      <TextArea
        aria-label="Complementarity Boundary"
        value={complementarityBoundary}
        onChange={(e) => setComplementarityBoundary(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Agent flags issues; human decides whether to merge"
        rows={2}
        className="w-full"
      />

      <Select
        selectedKey={roleArchetype || null}
        onSelectionChange={(key) => {
          setRoleArchetype(key ? String(key) : "");
        }}
        placeholder="Select role archetype"
        aria-label="Role Archetype"
      >
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {ROLE_ARCHETYPES.map((a) => (
              <ListBox.Item key={a} id={a} textValue={a}>
                {a}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>

      <TextArea
        aria-label="Human-in-Loop Requirement"
        value={humanInLoopRequirement}
        onChange={(e) => setHumanInLoopRequirement(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Human must approve before any auto-merge"
        rows={2}
        className="w-full"
      />
    </div>
  );
}
