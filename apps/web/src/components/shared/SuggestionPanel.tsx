/** @format */

import { useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { api } from "../../lib/api";
import type { FieldSuggestion } from "../../lib/api";

interface SuggestionPanelProps {
  specId: string;
  layerNumber: number;
  fieldName: string;
  fieldLabel: string;
  currentValue: string;
  layerContext: Record<string, unknown>;
  specContext?: Record<string, unknown>;
  onAccept: (value: string) => void;
}

export function SuggestionPanel({
  specId,
  layerNumber,
  fieldName,
  fieldLabel,
  currentValue,
  layerContext,
  specContext,
  onAccept,
}: SuggestionPanelProps) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<FieldSuggestion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  async function handleSuggest() {
    setLoading(true);
    setError(null);
    setSuggestions([]);
    setOpen(true);
    try {
      const result = await api.ai.complete(specId, {
        layerNumber,
        fieldName,
        currentValue: currentValue || null,
        layerContext,
        specContext,
      });
      setSuggestions(result.suggestions ?? []);
    } catch {
      setError("AI service unavailable");
    } finally {
      setLoading(false);
    }
  }

  async function handleAccept(suggestion: FieldSuggestion) {
    onAccept(suggestion.suggestedValue);
    void api.ai.decision(specId, {
      layerNumber,
      fieldName,
      decision: "accepted",
      acceptedValue: suggestion.suggestedValue,
      reasoning: suggestion.reasoning,
    });
    setSuggestions([]);
    setOpen(false);
  }

  async function handleDismiss(suggestion: FieldSuggestion) {
    void api.ai.decision(specId, {
      layerNumber,
      fieldName,
      decision: "rejected",
      reasoning: suggestion.reasoning,
    });
    setSuggestions((prev) => prev.filter((s) => s !== suggestion));
    if (suggestions.length <= 1) setOpen(false);
  }

  return (
    <div className="mt-1">
      <Button
        size="sm"
        variant="ghost"
        onPress={handleSuggest}
        isDisabled={loading}
        aria-label={`Get AI suggestions for ${fieldLabel}`}
      >
        {loading ? <Spinner size="sm" /> : <span>✦ Suggest</span>}
      </Button>

      {open && (
        <div className="mt-2 space-y-2">
          {loading && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Spinner size="sm" />
              <span>Generating suggestions…</span>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          {!loading &&
            suggestions.map((s, i) => (
              <div
                key={i}
                className="rounded-lg border border-gray-200 bg-gray-50 p-3 space-y-2"
              >
                <p className="text-sm font-mono whitespace-pre-wrap text-gray-800 bg-white rounded border border-gray-200 px-2 py-1">
                  {s.suggestedValue}
                </p>
                <p className="text-xs text-gray-500">{s.reasoning}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {Math.round(s.confidence * 100)}% confident
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="solid"
                      onPress={() => handleAccept(s)}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onPress={() => handleDismiss(s)}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              </div>
            ))}

          {!loading && !error && suggestions.length === 0 && open && (
            <p className="text-sm text-gray-400">No suggestions returned.</p>
          )}
        </div>
      )}
    </div>
  );
}
