/** @format */

import { useState, useEffect, useCallback } from "react";
import { TextArea, Button, Spinner } from "@heroui/react";
import { api } from "../../lib/api";
import type { Layer7Data } from "../../lib/api";
import { TagInput } from "../shared/TagInput";

interface Props {
  specId: string;
  initialData: Layer7Data | null;
  onSave: () => void;
  onRegisterSave: (fn: () => Promise<void>) => void;
}

export function LayerForm7({
  specId,
  initialData,
  onSave,
  onRegisterSave,
}: Props) {
  const [upstreamDependencies, setUpstreamDependencies] = useState<string[]>(
    initialData?.upstreamDependencies ?? [],
  );
  const [downstreamConsumers, setDownstreamConsumers] = useState<string[]>(
    initialData?.downstreamConsumers ?? [],
  );
  const [toolsAndIntegrations, setToolsAndIntegrations] = useState<string[]>(
    initialData?.toolsAndIntegrations ?? [],
  );
  const [teamPosition, setTeamPosition] = useState(
    initialData?.teamPosition ?? "",
  );
  const [handoffProtocols, setHandoffProtocols] = useState(
    initialData?.handoffProtocols ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      await api.layers.update(specId, 7, {
        upstreamDependencies:
          upstreamDependencies.length > 0 ? upstreamDependencies : undefined,
        downstreamConsumers:
          downstreamConsumers.length > 0 ? downstreamConsumers : undefined,
        toolsAndIntegrations:
          toolsAndIntegrations.length > 0 ? toolsAndIntegrations : undefined,
        teamPosition: teamPosition || null,
        handoffProtocols: handoffProtocols || null,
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
    upstreamDependencies,
    downstreamConsumers,
    toolsAndIntegrations,
    teamPosition,
    handoffProtocols,
    onSave,
  ]);

  useEffect(() => {
    onRegisterSave(handleSave);
  }, [handleSave, onRegisterSave]);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Layer 7: Ecosystem</h3>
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

      <p className="text-sm text-gray-500">What surrounds this agent?</p>

      <TagInput
        label="Upstream Dependencies"
        values={upstreamDependencies}
        onChange={setUpstreamDependencies}
        placeholder="Add upstream dependency…"
        description="Agents, services, or people that provide input to this agent"
      />

      <TagInput
        label="Downstream Consumers"
        values={downstreamConsumers}
        onChange={setDownstreamConsumers}
        placeholder="Add downstream consumer…"
        description="Agents, services, or people that consume this agent's output"
      />

      <TagInput
        label="Tools & Integrations"
        values={toolsAndIntegrations}
        onChange={setToolsAndIntegrations}
        placeholder="Add tool or integration…"
        description="External tools, APIs, or systems this agent uses"
      />

      <TextArea
        aria-label="Team Position"
        value={teamPosition}
        onChange={(e) => setTeamPosition(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Sits between the spec-writer agent and the code-generation agent"
        rows={2}
        className="w-full"
      />

      <TextArea
        aria-label="Handoff Protocols"
        value={handoffProtocols}
        onChange={(e) => setHandoffProtocols(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Posts structured JSON to the review-queue topic; sends Slack DM to assignee"
        rows={2}
        className="w-full"
      />
    </div>
  );
}
