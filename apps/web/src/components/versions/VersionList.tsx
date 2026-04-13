/** @format */

import { useState, useEffect, useCallback } from "react";
import { Button, Spinner, TextArea } from "@heroui/react";
import { Plus } from "lucide-react";
import { api } from "../../lib/api";
import type { VersionSnapshot } from "../../lib/api";

interface Props {
  specId: string;
}

function VersionListInner({ specId }: Props) {
  const [versions, setVersions] = useState<VersionSnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [changeNote, setChangeNote] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api.versions.list(specId);
      setVersions(data);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to load versions",
      );
    } finally {
      setLoading(false);
    }
  }, [specId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async () => {
    setCreating(true);
    setCreateError("");
    try {
      const snapshot = await api.versions.create(specId, {
        changeNote: changeNote.trim() || null,
      });
      setVersions((prev) => [snapshot, ...prev]);
      setChangeNote("");
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Failed to create snapshot",
      );
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner label="Loading versions…" />
      </div>
    );
  }

  if (loadError) {
    return (
      <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
        {loadError}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {/* Create snapshot form */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <h2 className="text-sm font-semibold text-gray-700">Create Snapshot</h2>
        <TextArea
          aria-label="Change Note"
          value={changeNote}
          onChange={(e) => setChangeNote(e.target.value)}
          placeholder="Describe what changed in this version…"
          rows={2}
          className="w-full"
        />
        {createError && <p className="text-sm text-red-600">{createError}</p>}
        <Button size="sm" onPress={handleCreate} isDisabled={creating}>
          {creating ? (
            "Saving…"
          ) : (
            <>
              <Plus size={14} className="inline" /> Save Snapshot
            </>
          )}
        </Button>
      </div>

      {/* Version list */}
      {versions.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <p>No version snapshots yet.</p>
          <p className="text-sm mt-1">
            Create a snapshot to track this spec's state over time.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {versions.map((v) => (
            <div
              key={v.id}
              className="flex items-start gap-4 p-4 bg-white border border-gray-200 rounded-xl"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-sm font-bold">
                v{v.versionNumber}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800">
                  {v.changeNote ?? (
                    <span className="text-gray-400 italic">No change note</span>
                  )}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(v.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function VersionList({ specId }: Props) {
  return <VersionListInner specId={specId} />;
}
