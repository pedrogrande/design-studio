import json

LAYER_DEFINITIONS: dict[int, dict] = {
    1: {
        "name": "Purpose",
        "question": "Why does this agent exist?",
        "fields": [
            "humanNeed",
            "humanGain",
            "goal",
            "successInHumanTerms",
            "complementarityBoundary",
            "roleArchetype",
            "humanInLoopRequirement",
        ],
        "guidance": "Focus on the human problem being solved and measurable outcomes.",
    },
    2: {
        "name": "Identity",
        "question": "What is this agent?",
        "fields": [
            "roleArchetype",
            "cognitiveOrientation",
            "theoryOfMindNeeded",
            "theoryOfMindScope",
            "primaryCapabilities",
            "coreBeliefs",
            "explicitlyOutOfScope",
        ],
        "guidance": "Define the agent's character, cognitive style, and clear boundaries.",
    },
    3: {
        "name": "Specification",
        "question": "What does done look like?",
        "fields": [
            "primaryDeliverable",
            "outputFormat",
            "qualityStandards",
            "completionCriteria",
        ],
        "guidance": "Be concrete and measurable — what artifact or outcome is produced?",
    },
    4: {
        "name": "Context",
        "question": "What does the agent know, and when?",
        "fields": [
            "inputSources",
            "contextWindow",
            "priorKnowledge",
            "dynamicContextSources",
            "contextLimitations",
        ],
        "guidance": "Map knowledge boundaries and data freshness requirements.",
    },
    5: {
        "name": "Trust",
        "question": "How do outputs become trustworthy?",
        "fields": [
            "verificationMethods",
            "humanCheckpoints",
            "outputValidation",
            "uncertaintyHandling",
            "trustSignals",
        ],
        "guidance": "Describe how the agent signals confidence and handles doubt.",
    },
    6: {
        "name": "Safety",
        "question": "What happens when things go wrong?",
        "fields": [
            "failureModes",
            "fallbackBehavior",
            "humanEscalationTriggers",
            "boundaryConditions",
        ],
        "guidance": "Anticipate edge cases and define graceful degradation.",
    },
    7: {
        "name": "Ecosystem",
        "question": "What surrounds this agent?",
        "fields": [
            "upstreamDependencies",
            "downstreamConsumers",
            "toolsAndIntegrations",
            "teamPosition",
            "handoffProtocols",
        ],
        "guidance": "Map the agent's position in a larger system or team.",
    },
    8: {
        "name": "Improvement",
        "question": "How does this agent get better over time?",
        "fields": [
            "learningMechanisms",
            "feedbackLoops",
            "versioningStrategy",
            "experimentationApproach",
        ],
        "guidance": "Define feedback mechanisms and how the agent evolves.",
    },
    9: {
        "name": "Human Enrichment",
        "question": "Is every human more capable after engaging?",
        "fields": [
            "humanCapabilityGains",
            "skillsTransferred",
            "autonomyPreserved",
            "dependencyRisks",
            "enrichmentMeasures",
        ],
        "guidance": "Ensure the agent increases human capability rather than replacing it.",
    },
}


def get_layer_schema(layer_number: int) -> str:
    """Returns the field definitions and design guidance for a given layer number (1–9).

    Use this tool to understand what fields exist in a layer and what guidance
    applies when generating suggestions for that layer.
    """
    layer = LAYER_DEFINITIONS.get(layer_number)
    if not layer:
        return json.dumps(
            {"error": f"Layer {layer_number} does not exist. Valid range: 1–9."}
        )
    return json.dumps(layer, indent=2)
