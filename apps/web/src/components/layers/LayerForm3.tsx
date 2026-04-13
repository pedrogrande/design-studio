/** @format */

import { useState, useEffect, useCallback } from "react";
import { Input, TextArea, Button, Spinner } from "@heroui/react";
import { Trash2, Plus } from "lucide-react";
import { api } from "../../lib/api";
import type { Layer3Data, AcceptanceCriterion } from "../../lib/api";

interface Props {
  specId: string;
  initialData: Layer3Data | null;
  onSave: () => void;
  onRegisterSave: (fn: () => Promise<void>) => void;
}

export function LayerForm3({
  specId,
  initialData,
  onSave,
  onRegisterSave,
}: Props) {
  const [primaryDeliverable, setPrimaryDeliverable] = useState(
    initialData?.primaryDeliverable ?? "",
  );
  const [outputFormat, setOutputFormat] = useState(
    initialData?.outputFormat ?? "",
  );
  const [qualityStandards, setQualityStandards] = useState(
    initialData?.qualityStandards ?? "",
  );
  const [completionCriteria, setCompletionCriteria] = useState(
    initialData?.completionCriteria ?? "",
  );
  const [criteria, setCriteria] = useState<AcceptanceCriterion[]>(
    initialData?.criteria ?? [],
  );
  const [newCriterion, setNewCriterion] = useState("");
  const [addingCriterion, setAddingCriterion] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      await api.layers.update(specId, 3, {
        primaryDeliverable: primaryDeliverable || null,
        outputFormat: outputFormat || null,
        qualityStandards: qualityStandards || null,
        completionCriteria: completionCriteria || null,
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
    primaryDeliverable,
    outputFormat,
    qualityStandards,
    completionCriteria,
    onSave,
  ]);

  useEffect(() => {
    onRegisterSave(handleSave);
  }, [handleSave, onRegisterSave]);

  const handleAddCriterion = async () => {
    const text = newCriterion.trim();
    if (!text) return;
    setAddingCriterion(true);
    try {
      const nextNumber =
        criteria.length > 0
          ? Math.max(...criteria.map((c) => c.criterionNumber)) + 1
          : 1;
      const created = await api.layers.addCriterion(specId, {
        criterionNumber: nextNumber,
        criterion: text,
      });
      setCriteria((prev) => [...prev, created]);
      setNewCriterion("");
      onSave();
    } catch {
      // non-fatal
    } finally {
      setAddingCriterion(false);
    }
  };

  const handleDeleteCriterion = async (id: string) => {
    setDeletingId(id);
    try {
      await api.layers.deleteCriterion(specId, id);
      setCriteria((prev) => prev.filter((c) => c.id !== id));
      onSave();
    } catch {
      // non-fatal
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Layer 3: Specification</h3>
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

      <p className="text-sm text-gray-500">What does done look like?</p>

      <TextArea
        aria-label="Primary Deliverable"
        value={primaryDeliverable}
        onChange={(e) => setPrimaryDeliverable(e.target.value)}
        onBlur={handleSave}
        required
        placeholder="e.g. A structured code review report with risk ratings per file"
        rows={2}
        className="w-full"
      />

      <Input
        aria-label="Output Format"
        value={outputFormat}
        onChange={(e) => setOutputFormat(e.target.value)}
        onBlur={handleSave}
        required
        placeholder="e.g. Markdown report, JSON object, PR comment"
        className="w-full"
      />

      <TextArea
        aria-label="Quality Standards"
        value={qualityStandards}
        onChange={(e) => setQualityStandards(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Every file must have a risk rating; no false positives above 5%"
        rows={2}
        className="w-full"
      />

      <TextArea
        aria-label="Completion Criteria"
        value={completionCriteria}
        onChange={(e) => setCompletionCriteria(e.target.value)}
        onBlur={handleSave}
        placeholder="e.g. Report delivered with all files reviewed and summary confidence ≥ 0.8"
        rows={2}
        className="w-full"
      />

      {/* Acceptance Criteria sub-table */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-700">
          Acceptance Criteria
        </h4>
        {criteria.length === 0 && (
          <p className="text-sm text-gray-400 italic">
            No acceptance criteria yet.
          </p>
        )}
        <ul className="space-y-2">
          {criteria.map((c) => (
            <li
              key={c.id}
              className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
            >
              <span className="text-xs font-mono text-gray-400 mt-0.5 shrink-0">
                AC-{c.criterionNumber}
              </span>
              <span className="flex-1 text-sm">{c.criterion}</span>
              <Button
                size="sm"
                variant="light"
                color="danger"
                isIconOnly
                isLoading={deletingId === c.id}
                onPress={() => handleDeleteCriterion(c.id)}
                aria-label="Delete criterion"
              >
                <Trash2 size={14} />
              </Button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2 items-end pt-1">
          <Input
            aria-label="Add Acceptance Criterion"
            value={newCriterion}
            onChange={(e) => setNewCriterion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddCriterion();
              }
            }}
            placeholder="The system shall…"
            className="flex-1"
          />
          <Button
            type="button"
            size="sm"
            color="primary"
            variant="flat"
            isLoading={addingCriterion}
            onPress={handleAddCriterion}
            startContent={<Plus size={14} />}
            className="mb-1"
          >
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
