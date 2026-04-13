/** @format */

import { useState } from "react";
import { Chip, Input, Button } from "@heroui/react";
import { Plus } from "lucide-react";

interface TagInputProps {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  description?: string;
}

export function TagInput({
  label,
  values,
  onChange,
  placeholder = "Add tag…",
  description,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");

  const addTag = () => {
    const tag = inputValue.trim();
    if (tag && !values.includes(tag)) {
      onChange([...values, tag]);
    }
    setInputValue("");
  };

  const removeTag = (tag: string) => {
    onChange(values.filter((v) => v !== tag));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2 items-end">
        <Input
          aria-label={label}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1"
        />
        <Button
          type="button"
          size="sm"
          variant="flat"
          onPress={addTag}
          isIconOnly
          className="mb-1"
          aria-label={`Add ${label}`}
        >
          <Plus size={16} />
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1">
          {values.map((tag) => (
            <Chip key={tag} size="sm" variant="flat">
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="ml-1 text-gray-400 hover:text-gray-700 leading-none"
                aria-label={`Remove ${tag}`}
              >
                ×
              </button>
            </Chip>
          ))}
        </div>
      )}
    </div>
  );
}
