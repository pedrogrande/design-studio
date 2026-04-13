---
title: Phase 1 — Core Platform Specification
phase: 1
status: Implemented
date: 2026-04-10
---

<!-- @format -->

# Phase 1 — Core Platform Specification

**Scope:** Database schema, spec CRUD, 9-layer editor, version snapshots, completion tracking.
**Entry condition:** None — first phase.
**Exit condition:** All environment checks pass and all user flows below reach their definition of done.

---

## 1. Environment Checklist

Everything in this section must be set up and verifiable before Phase 1 features can be tested end-to-end.

### 1.1 Services

| Service     | How to start                                                                                 | Health check                                |
| ----------- | -------------------------------------------------------------------------------------------- | ------------------------------------------- |
| PostgreSQL  | `docker run -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=agent_design -p 5432:5432 postgres` | `psql -U postgres -d agent_design -c '\dt'` |
| Hono API    | `pnpm dev:api` (Wrangler 4, port 8787)                                                       | `curl http://localhost:8787/specs` → `200`  |
| AstroJS web | `pnpm dev:web` (port 4321)                                                                   | Browser → `http://localhost:4321`           |

### 1.2 Environment Variables

**`apps/api/wrangler.toml` `[vars]` section (committed, for local dev only):**

| Variable         | Expected value                                                           |
| ---------------- | ------------------------------------------------------------------------ |
| `DATABASE_URL`   | `postgresql://postgres:postgres@localhost:5432/agent_design`             |
| `AI_SERVICE_URL` | `http://localhost:8000` (needed Phase 2+; can be placeholder in Phase 1) |

**`apps/web` — `.env` or `astro.config.mjs`:**

| Variable         | Expected value          |
| ---------------- | ----------------------- |
| `PUBLIC_API_URL` | `http://localhost:8787` |

### 1.3 Database

All migrations must have been applied before the API can start. Run:

```bash
pnpm --filter @agent-design/db migrate
```

**Tables that must exist after Phase 1 migrations:**

| Table                           | Purpose                                  |
| ------------------------------- | ---------------------------------------- |
| `agent_specs`                   | Core spec record (name, slug, status, …) |
| `layer_purpose`                 | Layer 1 fields + `completion_percentage` |
| `layer_identity`                | Layer 2 fields + `completion_percentage` |
| `layer_specification`           | Layer 3 fields + `completion_percentage` |
| `acceptance_criteria`           | Layer 3 sub-rows (one per AC)            |
| `layer_context`                 | Layer 4 fields + `completion_percentage` |
| `layer_trust`                   | Layer 5 fields + `completion_percentage` |
| `layer_safety`                  | Layer 6 fields + `completion_percentage` |
| `reversibility_classifications` | Layer 6 sub-rows                         |
| `layer_ecosystem`               | Layer 7 fields + `completion_percentage` |
| `pipeline_relationships`        | Layer 7 sub-rows                         |
| `layer_improvement`             | Layer 8 fields + `completion_percentage` |
| `performance_metrics`           | Layer 8 sub-rows                         |
| `layer_human_enrichment`        | Layer 9 fields + `completion_percentage` |
| `spec_versions`                 | Immutable JSON snapshots                 |
| `audit_log`                     | Append-only action trail                 |

**Enums that must exist:**

| Enum name        | Values                                                                               |
| ---------------- | ------------------------------------------------------------------------------------ |
| `spec_status`    | `draft`, `in_review`, `approved`, `deprecated`                                       |
| `role_archetype` | `Executor`, `Reviewer`, `Orchestrator`, `Synthesiser`, `Articulation`, `Exploration` |
| `reversibility`  | `reversible`, `partially_reversible`, `irreversible`                                 |

**Verify tables exist:**

```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' ORDER BY table_name;
```

Expected: 17 tables listed above.

### 1.4 Package Versions

| Package     | Required version | Check command                                      |
| ----------- | ---------------- | -------------------------------------------------- |
| Node.js     | ≥ 20             | `node -v`                                          |
| pnpm        | ≥ 10             | `pnpm -v`                                          |
| Bun         | ≥ 1.3            | `bun -v`                                           |
| Wrangler    | ≥ 4.0            | `pnpm --filter @agent-design/api exec wrangler -v` |
| AstroJS     | ≥ 6.0            | see `apps/web/package.json`                        |
| HeroUI      | `^3.0.0` (beta)  | see `apps/web/package.json`                        |
| Hono        | `^4.12.0`        | see `apps/api/package.json`                        |
| Drizzle ORM | ≥ 0.43           | see `packages/db/package.json`                     |
| Docker      | any recent       | `docker -v`                                        |

---

## 2. User Flows

### Flow 1 — Create a new agent spec

**Description:** A user navigates to the dashboard and creates a new spec with a name, slug, optional phase, and optional tags.

**Definition of done:** A spec record exists in `agent_specs` with `status = 'draft'`, the user is redirected to the spec editor, and the spec appears on the dashboard.

**Steps:**

1. Navigate to `http://localhost:4321`
2. Click **New Spec**
3. Enter a name (e.g. `My Test Agent`)
4. Slug auto-populates as `my-test-agent`
5. Optionally set phase and add tags
6. Click **Create**

**Acceptance criteria:**

| #   | Criterion                 | Pass condition                                                           | Fail condition                       |
| --- | ------------------------- | ------------------------------------------------------------------------ | ------------------------------------ |
| AC1 | Spec is persisted         | `SELECT * FROM agent_specs WHERE slug = 'my-test-agent'` returns one row | No row found                         |
| AC2 | Status defaults to draft  | Row has `status = 'draft'`                                               | Status is anything else              |
| AC3 | Redirect on success       | Browser navigates to `/specs/<uuid>`                                     | Stays on `/specs/new` or shows error |
| AC4 | Spec visible on dashboard | Return to `/` — card for the new spec appears                            | Card absent                          |
| AC5 | Duplicate slug rejected   | Submitting the same slug a second time returns a 409 or validation error | Silent overwrite                     |
| AC6 | Empty name rejected       | Submitting with blank name shows a form validation error                 | Spec created with empty name         |

---

### Flow 2 — Edit a layer

**Description:** A user opens a spec and fills in fields for any of the 9 layers, then saves.

**Definition of done:** The updated fields are persisted in the corresponding layer table, and the completion percentage for that layer reflects the new fill-level.

**Steps:**

1. Open an existing spec at `/specs/<id>`
2. Click any layer tab (e.g. `1. Purpose`)
3. Fill in at least the required fields (`humanNeed`, `goal`)
4. Click **Save** (or the auto-save trigger)

**Acceptance criteria:**

| #   | Criterion                   | Pass condition                                                                | Fail condition                      |
| --- | --------------------------- | ----------------------------------------------------------------------------- | ----------------------------------- |
| AC1 | Fields persisted            | `SELECT * FROM layer_purpose WHERE spec_id = '<id>'` shows the entered values | Row absent or values unchanged      |
| AC2 | Completion % updates        | API `GET /specs/<id>/completion` returns `layers.1 > 0`                       | Layer 1 still `0`                   |
| AC3 | Overall completion updates  | `overall` field in completion response reflects the layer change              | Overall unchanged                   |
| AC4 | Save does not navigate away | User remains on the same tab/page after saving                                | Unexpected redirect                 |
| AC5 | Error shown on failure      | If the API returns a non-2xx, a human-readable error is displayed in the UI   | Silent failure                      |
| AC6 | Partial save is safe        | Filling only some optional fields and saving does not corrupt required fields | Required fields overwritten as null |

---

### Flow 3 — View and navigate between layers

**Description:** A user can move freely between all 9 layer tabs within the spec editor.

**Definition of done:** All 9 tabs are accessible and each renders the correct form without error.

**Steps:**

1. Open a spec at `/specs/<id>`
2. Click through each tab: Purpose → Identity → Specification → Context → Trust → Safety → Ecosystem → Improvement → Human Enrichment

**Acceptance criteria:**

| #   | Criterion                | Pass condition                                        | Fail condition                             |
| --- | ------------------------ | ----------------------------------------------------- | ------------------------------------------ |
| AC1 | All 9 tabs render        | Each tab click renders a form with the correct fields | Any tab shows blank, crash, or wrong layer |
| AC2 | Existing data loads      | Fields pre-populate with any previously saved data    | Fields always show empty                   |
| AC3 | Completion meter visible | `CompletionMeter` is shown with current layer scores  | Meter absent or stuck at 0                 |

---

### Flow 4 — Add and remove acceptance criteria (Layer 3)

**Description:** A user adds acceptance criteria rows to Layer 3 (Specification) and can delete them.

**Definition of done:** Criteria rows are persisted in `acceptance_criteria` and the layer completion percentage reflects their presence.

**Steps:**

1. Open a spec → click `3. Specification`
2. Click **Add Criterion**
3. Enter a criterion string
4. Save
5. Confirm it appears in the list
6. Click delete on the criterion

**Acceptance criteria:**

| #   | Criterion                      | Pass condition                                                             | Fail condition                |
| --- | ------------------------------ | -------------------------------------------------------------------------- | ----------------------------- |
| AC1 | Criterion persisted            | `SELECT * FROM acceptance_criteria WHERE spec_id = '<id>'` returns the row | Row absent                    |
| AC2 | Criterion shown in UI          | The new criterion appears in the list after save                           | Not visible                   |
| AC3 | Deletion removes the row       | After delete, row is absent from `acceptance_criteria`                     | Row remains                   |
| AC4 | Criterion number is sequential | New criterion receives the next available number                           | Duplicate or gaps on renumber |

---

### Flow 5 — Update spec status

**Description:** A user promotes a spec from `draft` → `in_review` → `approved`.

**Definition of done:** The spec's status column in `agent_specs` is updated, and the status chip in the editor reflects the change.

**Steps:**

1. Open a spec
2. Use the status selector/button to change status to `in_review`
3. Save
4. Change again to `approved`

**Acceptance criteria:**

| #   | Criterion               | Pass condition                                                                                               | Fail condition             |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------- |
| AC1 | Status persisted        | `SELECT status FROM agent_specs WHERE id = '<id>'` returns new status                                        | Row still shows old status |
| AC2 | Status chip updates     | The chip in the editor header shows the new status label and colour                                          | Chip unchanged             |
| AC3 | Audit log entry created | `SELECT * FROM audit_log WHERE spec_id = '<id>'` includes a `spec.updated` row referencing the status change | No audit entry             |

---

### Flow 6 — Create a version snapshot

**Description:** A user manually saves a version snapshot of the full spec state.

**Definition of done:** A row is written to `spec_versions` containing a `snapshot` JSONB payload and an optional change note; visible in the Version History page.

**Steps:**

1. Open a spec → click **Versions** link
2. Enter an optional change note
3. Click **Save snapshot**

**Acceptance criteria:**

| #   | Criterion                     | Pass condition                                                         | Fail condition            |
| --- | ----------------------------- | ---------------------------------------------------------------------- | ------------------------- |
| AC1 | Snapshot persisted            | `SELECT * FROM spec_versions WHERE spec_id = '<id>'` returns a row     | No row                    |
| AC2 | Snapshot contains layer data  | `snapshot` JSONB contains at least the `spec` key with name and status | Snapshot empty or null    |
| AC3 | Version number increments     | Each new snapshot has a higher `version_number` than the previous      | Duplicate version numbers |
| AC4 | Change note stored            | If a note was entered, it appears in the `change_note` column          | Note discarded            |
| AC5 | Versions list shows new entry | The new snapshot appears at the top of the Version History list        | Not listed                |

---

### Flow 7 — View version history

**Description:** A user navigates to the Version History page and sees all snapshots.

**Definition of done:** The page at `/specs/<id>/versions` renders a list of all snapshots with version number, date, and change note.

**Acceptance criteria:**

| #   | Criterion            | Pass condition                                                 | Fail condition             |
| --- | -------------------- | -------------------------------------------------------------- | -------------------------- |
| AC1 | Page loads           | `/specs/<id>/versions` returns HTTP 200 with no console errors | 404, 500, or crash         |
| AC2 | All snapshots listed | Each row in `spec_versions` for this spec appears in the list  | Snapshots missing          |
| AC3 | Ordered newest-first | Most recent version appears at the top                         | Oldest at top or unordered |

---

### Flow 8 — View audit log

**Description:** A user navigates to the Audit Log page and sees all recorded actions for a spec.

**Definition of done:** The page at `/specs/<id>/audit` renders a chronological list of audit entries.

**Acceptance criteria:**

| #   | Criterion                    | Pass condition                                         | Fail condition |
| --- | ---------------------------- | ------------------------------------------------------ | -------------- |
| AC1 | Page loads                   | `/specs/<id>/audit` returns HTTP 200                   | Error or blank |
| AC2 | Spec creation entry present  | An entry with `action = 'spec.created'` appears        | Entry absent   |
| AC3 | Layer update entries present | After editing a layer, a `layer.updated` entry appears | Entry absent   |
| AC4 | Entries ordered newest-first | Most recent action at the top                          | Unordered      |

---

### Flow 9 — Delete a spec

**Description:** A user soft-deletes a spec; it no longer appears on the dashboard.

**Definition of done:** `deleted_at` is set on the `agent_specs` row; the spec does not appear in `GET /specs` and is treated as not found by other routes.

**Acceptance criteria:**

| #   | Criterion               | Pass condition                                                                      | Fail condition            |
| --- | ----------------------- | ----------------------------------------------------------------------------------- | ------------------------- |
| AC1 | Soft delete recorded    | `SELECT deleted_at FROM agent_specs WHERE id = '<id>'` returns a non-null timestamp | `deleted_at` remains null |
| AC2 | Not listed on dashboard | Spec no longer appears at `/`                                                       | Still visible             |
| AC3 | Direct URL returns 404  | `GET /specs/<id>` returns `{ "error": "Not found" }` 404                            | Returns the deleted spec  |

---

## 3. API Endpoint Reference (Phase 1)

All endpoints are prefixed by the API base URL (default `http://localhost:8787`).

| Method   | Path                                | Description                                  |
| -------- | ----------------------------------- | -------------------------------------------- |
| `GET`    | `/specs`                            | List all non-deleted specs with completion % |
| `POST`   | `/specs`                            | Create a spec                                |
| `GET`    | `/specs/:id`                        | Get spec with all layer data                 |
| `PATCH`  | `/specs/:id`                        | Update name, slug, status, phase, tags       |
| `DELETE` | `/specs/:id`                        | Soft-delete                                  |
| `GET`    | `/specs/:id/completion`             | Per-layer + overall completion %             |
| `PATCH`  | `/specs/:id/layers/:n`              | Update layer `n` (1–9)                       |
| `POST`   | `/specs/:id/layers/3/criteria`      | Add an acceptance criterion                  |
| `DELETE` | `/specs/:id/layers/3/criteria/:cid` | Remove an acceptance criterion               |
| `GET`    | `/specs/:id/versions`               | List version snapshots                       |
| `POST`   | `/specs/:id/versions`               | Create a version snapshot                    |
| `GET`    | `/specs/:id/audit`                  | List audit log entries                       |

---

## 4. Frontend Pages (Phase 1)

| URL                    | Component                        | Purpose                |
| ---------------------- | -------------------------------- | ---------------------- |
| `/`                    | `index.astro` + `SpecList`       | Dashboard — spec cards |
| `/specs/new`           | `new.astro` + `CreateSpecForm`   | New spec form          |
| `/specs/[id]`          | `[id].astro` + `SpecEditor`      | 9-layer editor         |
| `/specs/[id]/versions` | `versions.astro` + `VersionList` | Snapshot history       |
| `/specs/[id]/audit`    | `audit.astro` + `AuditLogList`   | Audit trail            |
