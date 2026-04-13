/** @format */

import { Button } from "@heroui/react";
import { Plus } from "lucide-react";

export function NewSpecButton() {
  return (
    <Button
      variant="solid"
      className="bg-blue-600 text-white hover:bg-blue-700"
      startContent={<Plus size={16} />}
      onPress={() => {
        window.location.href = "/specs/new";
      }}
    >
      New Spec
    </Button>
  );
}
