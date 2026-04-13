/** @format */

type FieldValue = string | string[] | boolean | number | null | undefined;

function isFieldFilled(value: FieldValue): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "boolean" || typeof value === "number") return true;
  return false;
}

const LAYER_REQUIRED_FIELDS: Record<number, string[]> = {
  1: ["humanNeed", "goal"],
  2: ["roleArchetype", "cognitiveOrientation"],
  3: ["primaryDeliverable", "outputFormat"],
  4: ["inputSources", "contextWindow"],
  5: ["verificationMethods", "humanCheckpoints"],
  6: ["failureModes", "fallbackBehavior"],
  7: ["upstreamDependencies", "teamPosition"],
  8: ["learningMechanisms", "feedbackLoops"],
  9: ["humanCapabilityGains", "autonomyPreserved"],
};

/**
 * Calculate the completion percentage for a single layer.
 * Returns an integer 0–100 based on how many required fields are filled.
 */
export function calculateLayerCompletion(
  layerData: Record<string, unknown>,
  layerNumber: number,
): number {
  const requiredFields = LAYER_REQUIRED_FIELDS[layerNumber];
  if (!requiredFields || requiredFields.length === 0) return 0;

  const filledCount = requiredFields.filter((field) =>
    isFieldFilled(layerData[field] as FieldValue),
  ).length;

  return Math.round((filledCount / requiredFields.length) * 100);
}

/**
 * Average up to 9 layer percentages to produce overall completion.
 * Always divides by 9 regardless of how many layers were provided.
 */
export function calculateOverallCompletion(layerPercentages: number[]): number {
  const sum = layerPercentages.reduce((acc, pct) => acc + pct, 0);
  return Math.round(sum / 9);
}
