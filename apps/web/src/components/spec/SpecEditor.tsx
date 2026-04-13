/** @format */

import { useState, useEffect, useCallback, useRef } from "react";
import { Tabs, Button, Spinner } from "@heroui/react";
import { api } from "../../lib/api";
import type { SpecDetail, CompletionStatus } from "../../lib/api";
import { CompletionMeter } from "./CompletionMeter";
import { LayerForm1 } from "../layers/LayerForm1";
import { LayerForm2 } from "../layers/LayerForm2";
import { LayerForm3 } from "../layers/LayerForm3";
import { LayerForm4 } from "../layers/LayerForm4";
import { LayerForm5 } from "../layers/LayerForm5";
import { LayerForm6 } from "../layers/LayerForm6";
import { LayerForm7 } from "../layers/LayerForm7";
import { LayerForm8 } from "../layers/LayerForm8";
import { LayerForm9 } from "../layers/LayerForm9";
import { BarChart2, History, ListTodo, ScrollText } from "lucide-react";

interface Props {
  specId: string;
}

function statusColor(
  status: string,
): "default" | "warning" | "success" | "danger" {
  switch (status) {
    case "in_review":
      return "warning";
    case "approved":
      return "success";
    case "deprecated":
      return "danger";
    default:
      return "default";
  }
}

function statusLabel(status: string): string {
  switch (status) {
    case "in_review":
      return "In Review";
    case "approved":
      return "Approved";
    case "deprecated":
      return "Deprecated";
    default:
      return "Draft";
  }
}

const TABS = [
  { key: "1", title: "1. Purpose" },
  { key: "2", title: "2. Identity" },
  { key: "3", title: "3. Specification" },
  { key: "4", title: "4. Context" },
  { key: "5", title: "5. Trust" },
  { key: "6", title: "6. Safety" },
  { key: "7", title: "7. Ecosystem" },
  { key: "8", title: "8. Improvement" },
  { key: "9", title: "9. Human Enrichment" },
] as const;

function SpecEditorInner({ specId }: Props) {
  const [spec, setSpec] = useState<SpecDetail | null>(null);
  const [completion, setCompletion] = useState<CompletionStatus | null>(null);
  const [activeTab, setActiveTab] = useState("1");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [savingVersion, setSavingVersion] = useState(false);
  const [versionSaved, setVersionSaved] = useState(false);

  // Each layer form registers a save function here
  const saveRefMap = useRef<Map<string, () => Promise<void>>>(new Map());

  const registerSave = useCallback(
    (layerKey: string, fn: () => Promise<void>) => {
      saveRefMap.current.set(layerKey, fn);
    },
    [],
  );

  const refreshCompletion = useCallback(async () => {
    try {
      const c = await api.specs.completion(specId);
      setCompletion(c);
    } catch {
      // non-fatal
    }
  }, [specId]);

  useEffect(() => {
    Promise.all([api.specs.get(specId), api.specs.completion(specId)])
      .then(([s, c]) => {
        setSpec(s);
        setCompletion(c);
        setLoading(false);
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : "Failed to load");
        setLoading(false);
      });
  }, [specId]);

  const handleTabChange = useCallback(
    async (newKey: string) => {
      // Auto-save currently active layer before switching
      const saveFn = saveRefMap.current.get(activeTab);
      if (saveFn) {
        await saveFn().catch(() => {
          /* non-fatal */
        });
      }
      setActiveTab(newKey);
    },
    [activeTab],
  );

  const handleStatusChange = async (
    e: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    if (!spec) return;
    const newStatus = e.target.value;
    const prevStatus = spec.status;
    setSpec({ ...spec, status: newStatus });
    try {
      const updated = await api.specs.update(specId, { status: newStatus });
      setSpec(updated);
    } catch (err) {
      console.error("Failed to update status:", err);
      setSpec((s) => (s ? { ...s, status: prevStatus } : s));
    }
  };

  const handleSaveVersion = async () => {
    setSavingVersion(true);
    setVersionSaved(false);
    try {
      await api.versions.create(specId, { changeNote: null });
      setVersionSaved(true);
      setTimeout(() => setVersionSaved(false), 3000);
    } catch {
      // non-fatal
    } finally {
      setSavingVersion(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-20">
        <Spinner size="lg" />
        <p className="mt-2 text-sm text-default-500">Loading spec…</p>
      </div>
    );
  }

  if (loadError || !spec) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
        <p>{loadError || "Spec not found."}</p>
        <a href="/" className="text-sm underline mt-2 inline-block">
          Return to dashboard
        </a>
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 space-y-5">
        <div>
          <h1 className="text-xl font-bold leading-tight mb-1">{spec.name}</h1>
          <p className="text-sm text-gray-500 mb-2">/{spec.slug}</p>
          <select
            value={spec.status}
            onChange={handleStatusChange}
            className={`text-xs rounded-full border px-2 py-0.5 font-medium bg-white focus:outline-none focus:ring-1 ${
              spec.status === "approved"
                ? "border-green-400 text-green-700 focus:ring-green-400"
                : spec.status === "in_review"
                  ? "border-yellow-400 text-yellow-700 focus:ring-yellow-400"
                  : spec.status === "deprecated"
                    ? "border-red-400 text-red-700 focus:ring-red-400"
                    : "border-gray-300 text-gray-600 focus:ring-gray-300"
            }`}
          >
            <option value="draft">Draft</option>
            <option value="in_review">In Review</option>
            <option value="approved">Approved</option>
            <option value="deprecated">Deprecated</option>
          </select>
        </div>

        {spec.phase && (
          <p className="text-sm text-gray-600">Phase {spec.phase}</p>
        )}

        {completion && (
          <div className="bg-white border border-gray-200 rounded-xl p-3">
            <p className="text-xs font-medium text-gray-500 mb-2">Completion</p>
            <CompletionMeter completion={completion} />
          </div>
        )}

        <div className="space-y-2">
          <Button
            variant="secondary"
            onPress={handleSaveVersion}
            className="w-full"
            size="sm"
            isDisabled={savingVersion}
          >
            {savingVersion ? "Saving…" : "Save Version"}
          </Button>
          {versionSaved && (
            <p className="text-xs text-green-600 text-center">
              Version snapshot saved!
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <a
            href={`/specs/${specId}/versions`}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:underline"
          >
            <History size={14} />
            Version History
          </a>
          <a
            href={`/specs/${specId}/audit`}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:underline"
          >
            <ScrollText size={14} />
            Audit Log
          </a>
          <a
            href={`/specs/${specId}/tasks`}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:underline"
          >
            <ListTodo size={14} />
            Tasks
          </a>
          <a
            href={`/specs/${specId}/analytics`}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:underline"
          >
            <BarChart2 size={14} />
            Analytics
          </a>
        </div>
      </aside>

      {/* Main editor area */}
      <main className="flex-1 min-w-0">
        <Tabs
          selectedKey={activeTab}
          onSelectionChange={(key) => handleTabChange(String(key))}
        >
          <Tabs.ListContainer>
            <Tabs.List aria-label="Spec layers" className="flex-wrap">
              {TABS.map((t) => (
                <Tabs.Tab key={t.key} id={t.key}>
                  {t.title}
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs.ListContainer>

          <Tabs.Panel id="1">
            <div className="pt-4">
              <LayerForm1
                specId={specId}
                initialData={spec.layers[1]}
                onSave={refreshCompletion}
                onRegisterSave={(fn) => registerSave("1", fn)}
              />
            </div>
          </Tabs.Panel>
          <Tabs.Panel id="2">
            <div className="pt-4">
              <LayerForm2
                specId={specId}
                initialData={spec.layers[2]}
                onSave={refreshCompletion}
                onRegisterSave={(fn) => registerSave("2", fn)}
              />
            </div>
          </Tabs.Panel>
          <Tabs.Panel id="3">
            <div className="pt-4">
              <LayerForm3
                specId={specId}
                initialData={spec.layers[3]}
                onSave={refreshCompletion}
                onRegisterSave={(fn) => registerSave("3", fn)}
              />
            </div>
          </Tabs.Panel>
          <Tabs.Panel id="4">
            <div className="pt-4">
              <LayerForm4
                specId={specId}
                initialData={spec.layers[4]}
                onSave={refreshCompletion}
                onRegisterSave={(fn) => registerSave("4", fn)}
              />
            </div>
          </Tabs.Panel>
          <Tabs.Panel id="5">
            <div className="pt-4">
              <LayerForm5
                specId={specId}
                initialData={spec.layers[5]}
                onSave={refreshCompletion}
                onRegisterSave={(fn) => registerSave("5", fn)}
              />
            </div>
          </Tabs.Panel>
          <Tabs.Panel id="6">
            <div className="pt-4">
              <LayerForm6
                specId={specId}
                initialData={spec.layers[6]}
                onSave={refreshCompletion}
                onRegisterSave={(fn) => registerSave("6", fn)}
              />
            </div>
          </Tabs.Panel>
          <Tabs.Panel id="7">
            <div className="pt-4">
              <LayerForm7
                specId={specId}
                initialData={spec.layers[7]}
                onSave={refreshCompletion}
                onRegisterSave={(fn) => registerSave("7", fn)}
              />
            </div>
          </Tabs.Panel>
          <Tabs.Panel id="8">
            <div className="pt-4">
              <LayerForm8
                specId={specId}
                initialData={spec.layers[8]}
                onSave={refreshCompletion}
                onRegisterSave={(fn) => registerSave("8", fn)}
              />
            </div>
          </Tabs.Panel>
          <Tabs.Panel id="9">
            <div className="pt-4">
              <LayerForm9
                specId={specId}
                initialData={spec.layers[9]}
                onSave={refreshCompletion}
                onRegisterSave={(fn) => registerSave("9", fn)}
              />
            </div>
          </Tabs.Panel>
        </Tabs>
      </main>
    </div>
  );
}

export default function SpecEditor({ specId }: Props) {
  return <SpecEditorInner specId={specId} />;
}
