/** @format */

import { SpecCard } from "./SpecCard";
import { NewSpecButton } from "./NewSpecButton";
import type { SpecSummary } from "../../lib/api";

interface Props {
  specs: SpecSummary[];
}

export default function SpecList({ specs }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Agent Specs</h2>
        <NewSpecButton />
      </div>
      {specs.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-xl">
          <p className="text-gray-500 text-lg">No specs yet.</p>
          <p className="text-gray-400 text-sm mt-1">
            Create your first agent spec to get started.
          </p>
          <div className="mt-4">
            <NewSpecButton />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {specs.map((spec) => (
            <SpecCard key={spec.id} spec={spec} />
          ))}
        </div>
      )}
    </div>
  );
}
