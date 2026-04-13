/** @format */

import { useState } from "react";
import { Button, Input, Label, Select, ListBox, Chip } from "@heroui/react";
import { api } from "../../lib/api";
import type { CreateSpecInput } from "@agent-design/shared";

function CreateSpecFormInner() {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManual, setSlugManual] = useState(false);
  const [phase, setPhase] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (v: string) => {
    setName(v);
    if (!slugManual) {
      setSlug(
        v
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, "")
          .replace(/-+/g, "-")
          .replace(/^-|-$/g, ""),
      );
    }
  };

  const handleSlugChange = (v: string) => {
    setSlugManual(true);
    setSlug(v);
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      setTags((prev) => [...prev, t]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const body: CreateSpecInput = {
        name: name.trim(),
        slug: slug.trim(),
        phase: phase ? parseInt(phase, 10) : null,
        tags: tags.length > 0 ? tags : undefined,
      };
      const created = await api.specs.create(body);
      window.location.href = `/specs/${created.id}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create spec");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
      <div className="flex flex-col gap-1">
        <Label htmlFor="spec-name">Name</Label>
        <Input
          id="spec-name"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          required
          placeholder="My AI Agent"
          className="w-full"
        />
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="spec-slug">Slug</Label>
        <Input
          id="spec-slug"
          value={slug}
          onChange={(e) => handleSlugChange(e.target.value)}
          required
          placeholder="my-ai-agent"
          pattern="^[a-z0-9-]+$"
          className="w-full"
        />
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="spec-phase">Phase</Label>
        <Select
          id="spec-phase"
          selectedKey={phase || null}
          onSelectionChange={(key) => setPhase(key ? String(key) : "")}
          placeholder="Select phase (optional)"
          aria-label="Phase"
        >
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              <ListBox.Item id="1" textValue="Phase 1">
                Phase 1<ListBox.ItemIndicator />
              </ListBox.Item>
              <ListBox.Item id="2" textValue="Phase 2">
                Phase 2<ListBox.ItemIndicator />
              </ListBox.Item>
              <ListBox.Item id="3" textValue="Phase 3">
                Phase 3<ListBox.ItemIndicator />
              </ListBox.Item>
              <ListBox.Item id="4" textValue="Phase 4">
                Phase 4<ListBox.ItemIndicator />
              </ListBox.Item>
            </ListBox>
          </Select.Popover>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="spec-tags">Tags</Label>
        <div className="flex gap-2 items-end">
          <Input
            id="spec-tags"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="Press Enter to add"
            className="flex-1"
          />
          <Button
            type="button"
            variant="flat"
            onPress={addTag}
            className="mb-1"
            size="sm"
          >
            Add
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.map((tag) => (
              <Chip key={tag} size="sm" variant="flat">
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1 text-gray-400 hover:text-gray-700"
                  aria-label={`Remove tag ${tag}`}
                >
                  ×
                </button>
              </Chip>
            ))}
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <Button type="submit" isDisabled={loading}>
          {loading ? "Creating…" : "Create Spec"}
        </Button>
        <Button
          type="button"
          variant="flat"
          onPress={() => {
            window.location.href = "/";
          }}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default function CreateSpecForm() {
  return <CreateSpecFormInner />;
}
