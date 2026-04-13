---
description: "Use when starting work in this repo, creating new files, or navigating the project. Covers monorepo structure, tech stack, naming conventions, and rules for this Agent Design Platform."
applyTo: "**"
---

<!-- @format -->

# Agent Design Platform — Monorepo Onboarding

## What This Project Is

A web application for designing AI agents using a structured 9-layer framework. Users fill out layer-by-layer design templates, get AI-assisted completion suggestions, and track specs through review and versioning workflows.

---

## Monorepo Structure

```
apps/
  web/          # AstroJS v6 — user-facing frontend
  api/          # Hono v4.12+ — API running on Cloudflare Workers

packages/
  ai/           # Agno v2.5 Python service — AI completion agents
  db/           # Drizzle ORM — schema, migrations, query helpers
  shared/       # TypeScript types and constants shared across apps

tools/
  scripts/      # Dev scripts, generators, CLI utilities
```

**Package manager**: pnpm workspaces only. No Turborepo.
**Runtime**: Bun v1.3+ for script execution and tests.

---

## Tech Stack

| Layer           | Technology | Version | Notes                      |
| --------------- | ---------- | ------- | -------------------------- |
| Frontend        | AstroJS    | v6      | `apps/web`                 |
| UI components   | HeroUI     | v3 beta | `@heroui/react`            |
| API             | Hono       | v4.12+  | Cloudflare Workers runtime |
| AI agents       | Agno       | v2.5    | Python, `packages/ai`      |
| AI models       | Ollama     | local   | glm-5:cloud / minimax-m2.7 |
| Database        | PostgreSQL | —       | Local Docker for now       |
| ORM             | Drizzle    | latest  | `packages/db`              |
| Shared types    | TypeScript | v6      | `packages/shared`          |
| Package manager | pnpm       | v10+    | Workspaces only            |
| Runtime         | Bun        | v1.3+   |                            |

---

## Package Naming Convention

All packages use the `@agent-design/` scope:

- `@agent-design/web`
- `@agent-design/api`
- `@agent-design/db`
- `@agent-design/ai`
- `@agent-design/shared`

---

## Key Conventions

### pnpm Workspaces

- Run commands across all packages: `pnpm -r run <script>`
- Target a specific package: `pnpm --filter @agent-design/api <script>`
- Never use `npm` or `yarn` — always `pnpm`
- Root `package.json` scripts use `pnpm --filter` to delegate to apps

### TypeScript (apps/api and packages/)

- TypeScript v6, strict mode
- Shared types live in `packages/shared` — import from there, never duplicate
- Use Zod for runtime validation at API boundaries

### Hono API (`apps/api`)

- Framework: Hono v4.12+ targeting the Cloudflare Workers runtime
- Route files grouped by domain (e.g. `routes/specs.ts`, `routes/tasks.ts`)
- Use Hono's built-in `c.json()`, `c.req.json()`, `c.env` bindings
- Auth: stubbed for local prototyping — no real auth required yet

### AstroJS Frontend (`apps/web`)

- AstroJS v6, file-based routing under `src/pages/`
- Use Astro's island architecture — interactive components only where needed
- API calls go to `apps/api` via its base URL (configured per-environment)

### Drizzle + PostgreSQL (`packages/db`)

- Schema defined in `packages/db/src/schema.ts`
- Migrations generated with `pnpm --filter @agent-design/db generate`
- Migrations applied with `pnpm --filter @agent-design/db migrate`
- Local dev uses Docker PostgreSQL — no external service required

### HeroUI Frontend Components (`apps/web`)

- HeroUI **v3 beta** — `@heroui/react`. This is a breaking change from v2 — do NOT assume v2 APIs.
- **Breaking changes to remember:**
  - No `color` prop on `Button` — use `variant` + Tailwind `className` for color
  - No `isLoading` prop on `Button` — render a `<Spinner />` separately
  - `TextArea` (capital A) — never `Textarea`
  - No `CardBody` — use `Card.Content` or `CardContent`
  - No `SelectItem` — use `<ListBox.Item id="...">` inside `Select.Popover > ListBox`
  - No `Progress` — use `ProgressBar` compound component
  - No `HeroUIProvider` — v3 needs no provider
  - `label` / `description` props not supported on `Input`/`TextArea` — use `aria-label` + separate HTML labels
  - `onValueChange` → `onChange` on Input/TextArea
- Always check HeroUI v3 docs before using a component

### Agno AI Package (`packages/ai`)

- Python package (not TypeScript) — separate service
- Uses Agno v2.5 for agent definitions and tools
- Exposes an HTTP interface consumed by `apps/api`
- Agent specs map to the 9-layer design framework
- **Default models (Ollama, running locally):**
  - `glm-5:cloud` — for creative, complex, and high-importance tasks (e.g. CompletionAssistant, TaskAgent)
  - `minimax-m2.7:cloud` — for simpler, lower-stakes tasks (routing, classification, short summaries)
- Import model as: `from agno.models.ollama import Ollama` then `Ollama(id="glm-5:cloud")`
- Do NOT use cloud-provider model classes (Claude, OpenAI, etc.) unless explicitly requested

---

## What NOT To Do

- **Do not add Turborepo** — pnpm workspaces alone is intentional
- **Do not use `npm` or `yarn`** — pnpm only
- **Do not duplicate types** between packages — use `packages/shared`
- **Do not add auth logic** until explicitly requested — stub it
- **Do not reference `packages/database`** — the folder is `packages/db`
- **Do not use HeroUI v2 APIs** — the project uses v3 beta; check breaking changes above before using any component
- **Do not use cloud AI provider models** — use Ollama local models only unless explicitly told otherwise

---

## Document References

Project docs in `project-docs/` are **recommendations and design drafts**, not binding specs. If a doc contradicts what the user asks for, flag the contradiction and follow the user's direction.

Notable conflicts already resolved:

- Docs mention Turborepo → **rejected**, pnpm workspaces only
- Docs mention FastAPI for backend → **replaced with Hono on Cloudflare Workers**
- Docs mention Supabase for database → **local Docker for now**

---

## Running the Project

```bash
# Install all dependencies
pnpm install

# Run web + api together
pnpm dev

# Run only frontend
pnpm dev:web

# Run only API
pnpm dev:api

# Database
pnpm db:generate    # generate migrations
pnpm db:migrate     # apply migrations
```
