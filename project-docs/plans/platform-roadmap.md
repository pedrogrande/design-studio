---
title: Agent Design Platform — High-Level Implementation Plan
version: "1.0"
date: 2026-04-09
status: Draft
---

<!-- @format -->

# Agent Design Platform: High-Level Implementation Plan

**Version:** 1.0 | **Date:** 9 April 2026 | **Status:** Draft

## Deliverables

| #   | Path                        | Type                                | Phase |
| --- | --------------------------- | ----------------------------------- | ----- |
| D1  | `packages/db/src/schema.ts` | Drizzle schema (9-layer model)      | 1     |
| D2  | `packages/shared/src/`      | Zod schemas + inferred TS types     | 1     |
| D3  | `apps/api/src/routes/`      | Hono route handlers                 | 1–3   |
| D4  | `apps/web/src/`             | AstroJS pages + components          | 1–3   |
| D5  | `packages/ai/`              | Python Agno v2.5 completion service | 2     |

> Delivery sequence: D1 → D2 → D3 → D4 per phase; D5 begins in Phase 2 before D3/D4 for that phase.

## Phases

| Phase              | Scope                                                                 | Entry Condition  |
| ------------------ | --------------------------------------------------------------------- | ---------------- |
| 1 — Core Platform  | DB schema, spec CRUD, 9-layer editor, version snapshots, completion % | None             |
| 2 — AI Assistance  | Completion assistant, suggestion preview/apply, audit logging         | Phase 1 complete |
| 3 — Task Execution | Task queue, agent factory, step recording, results UI                 | Phase 2 complete |
| 4 — Advanced       | Team composition, workflow builder, pattern library, analytics        | Phase 3 complete |

## Steps

1. **Phase 1: Core Platform** — Define `agentSpecs` + 9-layer tables in `packages/db`; add Zod schemas to `packages/shared`; scaffold spec CRUD, layer update, and version snapshot routes in `apps/api`; build `SpecEditor`, `LayerForm[1–9]`, `CompletionMeter`, and `VersionHistory` in `apps/web`. Delegate: `@schema` → `@api-routes` → `@layer-editor`.

2. **Phase 2: AI Assistance** — Build `CompletionAssistant` agent in `packages/ai`; add `routes/completion.ts` proxy in `apps/api`; add suggestion preview and accept/reject UI in `apps/web`; persist AI requests and human decisions to `auditLog`. Delegate: `@agno-service` → `@api-routes` → `@layer-editor`.

3. **Phase 3: Task Execution** — Add task queue and execution endpoints (`routes/tasks.ts`) in `apps/api`; build agent factory in `packages/ai` that instantiates Agno agents from approved specs; add `TaskAssignment` and execution step display to `apps/web`. Delegate: `@agno-service` → `@api-routes` → `@layer-editor`.

4. **Phase 4: Advanced Features** — Team composition UI, workflow builder, pattern library from successful specs, analytics dashboard. Scope to be defined at Phase 3 completion.

## Agent Delegation Map

| Work                                    | Invoke          |
| --------------------------------------- | --------------- |
| DB schema or migrations                 | `@schema`       |
| Hono routes, Zod validators             | `@api-routes`   |
| AstroJS pages, components, UI           | `@layer-editor` |
| Python Agno agents, tools, HTTP service | `@agno-service` |
| Full-stack feature (end to end)         | `@feature`      |

## Constraints

- pnpm workspaces only — no Turborepo
- Auth stubbed (hardcoded user UUID) until explicitly requested
- All shared types in `packages/shared` — never duplicated in `apps/`
- Schema must be merged and migrated before API work begins each phase
- `project-docs/` is advisory — user direction overrides any doc recommendation
