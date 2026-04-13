CREATE TYPE "public"."reversibility" AS ENUM('reversible', 'partially_reversible', 'irreversible');--> statement-breakpoint
CREATE TYPE "public"."role_archetype" AS ENUM('Executor', 'Reviewer', 'Orchestrator', 'Synthesiser', 'Articulation', 'Exploration');--> statement-breakpoint
CREATE TYPE "public"."spec_status" AS ENUM('draft', 'in_review', 'approved', 'deprecated');--> statement-breakpoint
CREATE TABLE "acceptance_criteria" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"spec_id" uuid NOT NULL,
	"criterion_number" integer NOT NULL,
	"criterion" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "acceptance_criteria_spec_id_criterion_number_unique" UNIQUE("spec_id","criterion_number")
);
--> statement-breakpoint
CREATE TABLE "agent_specs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"slug" varchar(100) NOT NULL,
	"status" "spec_status" DEFAULT 'draft' NOT NULL,
	"phase" integer,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid,
	"approved_by" uuid,
	"approved_at" timestamp with time zone,
	"review_notes" text,
	"tags" text[],
	"parent_spec_id" uuid,
	"deleted_at" timestamp with time zone,
	"deleted_by" uuid,
	CONSTRAINT "agent_specs_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"spec_id" uuid,
	"action" varchar(100) NOT NULL,
	"actor_id" uuid,
	"details" jsonb,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "layer_context" (
	"spec_id" uuid PRIMARY KEY NOT NULL,
	"input_sources" text[],
	"context_window" text,
	"prior_knowledge" text,
	"dynamic_context_sources" text[],
	"context_limitations" text,
	"completion_percentage" integer DEFAULT 0,
	"last_updated" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "layer_ecosystem" (
	"spec_id" uuid PRIMARY KEY NOT NULL,
	"upstream_dependencies" text[],
	"downstream_consumers" text[],
	"tools_and_integrations" text[],
	"team_position" text,
	"handoff_protocols" text,
	"completion_percentage" integer DEFAULT 0,
	"last_updated" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "layer_human_enrichment" (
	"spec_id" uuid PRIMARY KEY NOT NULL,
	"human_capability_gains" text[],
	"skills_transferred" text[],
	"autonomy_preserved" text,
	"dependency_risks" text,
	"enrichment_measures" text,
	"completion_percentage" integer DEFAULT 0,
	"last_updated" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "layer_identity" (
	"spec_id" uuid PRIMARY KEY NOT NULL,
	"role_archetype" varchar(50) NOT NULL,
	"cognitive_orientation" varchar(50) NOT NULL,
	"theory_of_mind_needed" boolean DEFAULT false,
	"theory_of_mind_scope" text,
	"primary_capabilities" text[],
	"core_beliefs" text,
	"explicitly_out_of_scope" text[],
	"completion_percentage" integer DEFAULT 0,
	"last_updated" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "layer_improvement" (
	"spec_id" uuid PRIMARY KEY NOT NULL,
	"learning_mechanisms" text[],
	"feedback_loops" text,
	"versioning_strategy" text,
	"experimentation_approach" text,
	"completion_percentage" integer DEFAULT 0,
	"last_updated" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "layer_purpose" (
	"spec_id" uuid PRIMARY KEY NOT NULL,
	"human_need" text NOT NULL,
	"human_gain" text,
	"goal" text NOT NULL,
	"success_in_human_terms" text,
	"complementarity_boundary" text,
	"role_archetype" "role_archetype",
	"human_in_loop_requirement" text,
	"completion_percentage" integer DEFAULT 0,
	"last_updated" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "layer_safety" (
	"spec_id" uuid PRIMARY KEY NOT NULL,
	"failure_modes" text[],
	"fallback_behavior" text,
	"human_escalation_triggers" text[],
	"boundary_conditions" text,
	"completion_percentage" integer DEFAULT 0,
	"last_updated" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "layer_specification" (
	"spec_id" uuid PRIMARY KEY NOT NULL,
	"primary_deliverable" text,
	"output_format" text,
	"quality_standards" text,
	"completion_criteria" text,
	"completion_percentage" integer DEFAULT 0,
	"last_updated" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "layer_trust" (
	"spec_id" uuid PRIMARY KEY NOT NULL,
	"verification_methods" text[],
	"human_checkpoints" text,
	"output_validation" text,
	"uncertainty_handling" text,
	"trust_signals" text[],
	"completion_percentage" integer DEFAULT 0,
	"last_updated" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "performance_metrics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"spec_id" uuid NOT NULL,
	"metric_name" varchar(255) NOT NULL,
	"metric_definition" text,
	"target_value" text,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "performance_metrics_spec_id_metric_name_unique" UNIQUE("spec_id","metric_name")
);
--> statement-breakpoint
CREATE TABLE "pipeline_relationships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"spec_id" uuid NOT NULL,
	"related_spec_id" uuid NOT NULL,
	"relationship_type" varchar(50),
	"description" text,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reversibility_classifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"spec_id" uuid NOT NULL,
	"action" text NOT NULL,
	"reversibility" "reversibility",
	"human_gate_required" boolean DEFAULT false,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "spec_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"spec_id" uuid NOT NULL,
	"version_number" integer NOT NULL,
	"snapshot" jsonb NOT NULL,
	"change_note" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "spec_versions_spec_id_version_number_unique" UNIQUE("spec_id","version_number")
);
--> statement-breakpoint
ALTER TABLE "acceptance_criteria" ADD CONSTRAINT "acceptance_criteria_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_specs" ADD CONSTRAINT "agent_specs_parent_spec_id_agent_specs_id_fk" FOREIGN KEY ("parent_spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "layer_context" ADD CONSTRAINT "layer_context_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "layer_ecosystem" ADD CONSTRAINT "layer_ecosystem_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "layer_human_enrichment" ADD CONSTRAINT "layer_human_enrichment_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "layer_identity" ADD CONSTRAINT "layer_identity_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "layer_improvement" ADD CONSTRAINT "layer_improvement_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "layer_purpose" ADD CONSTRAINT "layer_purpose_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "layer_safety" ADD CONSTRAINT "layer_safety_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "layer_specification" ADD CONSTRAINT "layer_specification_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "layer_trust" ADD CONSTRAINT "layer_trust_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_metrics" ADD CONSTRAINT "performance_metrics_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pipeline_relationships" ADD CONSTRAINT "pipeline_relationships_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pipeline_relationships" ADD CONSTRAINT "pipeline_relationships_related_spec_id_agent_specs_id_fk" FOREIGN KEY ("related_spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reversibility_classifications" ADD CONSTRAINT "reversibility_classifications_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spec_versions" ADD CONSTRAINT "spec_versions_spec_id_agent_specs_id_fk" FOREIGN KEY ("spec_id") REFERENCES "public"."agent_specs"("id") ON DELETE no action ON UPDATE no action;