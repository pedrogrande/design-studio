<!-- @format -->

# Recommended Monorepo Structure v0.2

Revised based on your questions about Turborepo, Bun, and Hono. This version focuses on simplicity while still allowing for growth.

## Turborepo Alternatives

| Tool                      | Best For                   | Trade-offs                              |
| ------------------------- | -------------------------- | --------------------------------------- |
| **pnpm workspaces alone** | Simplicity, small teams    | No build caching, no task orchestration |
| **Nx**                    | Large teams, enterprise    | More complex, steeper learning curve    |
| **Lerna**                 | Package publishing focus   | Older, now maintained by Nx team        |
| **Rush**                  | Enterprise, strict tooling | Heavy, opinionated                      |

### My Recommendation: Start with pnpm workspaces only

Turborepo is optional for your stage. You can add it later if you need build caching.

**Minimal setup (no Turborepo):**

```json
// package.json
{
  "scripts": {
    "dev": "pnpm -r run dev",
    "build": "pnpm -r run build",
    "dev:web": "pnpm --filter @agent-design/web dev",
    "dev:api": "pnpm --filter @agent-design/api dev",
    "build:web": "pnpm --filter @agent-design/web build",
    "build:api": "pnpm --filter @agent-design/api build"
  }
}
```

This works perfectly fine for a project with 2-3 apps and packages. Turborepo becomes valuable when you have 10+ packages and need cached builds across CI/CD.

---

## Bun vs pnpm

These serve different purposes:

| Aspect         | pnpm                         | Bun                                               |
| -------------- | ---------------------------- | ------------------------------------------------- |
| **What it is** | Package manager + workspaces | Runtime + package manager + bundler + test runner |
| **Speed**      | Fast                         | Faster                                            |
| **Maturity**   | Battle-tested, 7+ years      | Newer, still evolving                             |
| **Ecosystem**  | Full npm compatibility       | Mostly compatible, some edge cases                |
| **Monorepo**   | Excellent workspace support  | Good, but less proven                             |
| **CI/CD**      | Well-supported               | Growing support                                   |

### My Recommendation: Use both strategically

**Why both:**

- pnpm is better for dependency management and lockfiles (critical for reproducibility)
- Bun is faster at running scripts and tests
- You get the reliability of pnpm with the speed of Bun

**However**, if you want simplicity, just use pnpm. It's battle-tested and your monorepo will be small enough that speed differences won't matter.

---

## Hono vs Others

Hono is a **web framework**, not a package manager. I recommended it for your Cloudflare Workers API, and it's excellent for that purpose.

| Framework   | Best For                       | Runtime Support                     |
| ----------- | ------------------------------ | ----------------------------------- |
| **Hono**    | Edge workers, lightweight APIs | Cloudflare Workers, Bun, Deno, Node |
| **Express** | Traditional Node servers       | Node only                           |
| **Fastify** | High-performance Node APIs     | Node only                           |
| **Elysia**  | Bun-native APIs                | Bun only                            |

### Hono is the right choice for Cloudflare Workers

```typescript
// Hono on Cloudflare Workers - perfect fit
import { Hono } from "hono";

const app = new Hono();

app.get("/api/specs", async (c) => {
  // c.env.DB gives you D1 database binding
  const results = await c.env.DB.prepare("SELECT * FROM agent_specs").all();
  return c.json(results);
});

export default app;
```

Hono advantages for your use case:

- TypeScript-first (types flow through)
- Tiny bundle size (~14KB)
- Designed for edge runtimes
- Works with Cloudflare D1, KV, R2
- Simple middleware pattern

---

## Recommended Stack (Revised)

Given your questions, here's a simpler, cleaner setup:

```
Package Manager: pnpm (reliable, monorepo-native)
Runtime: Bun (faster script execution, optional)
Frontend: AstroJS v6
Backend: Hono on Cloudflare Workers
Database: PostgreSQL (Neon/Supabase) or D1 (Cloudflare)
ORM: Drizzle
AI: Agno
Monorepo Tool: None (pnpm workspaces only)
```

---

## Simplified package.json

```json
{
  "name": "agent-design-platform",
  "version": "0.1.0",
  "private": true,
  "packageManager": "pnpm@9.0.0",
  "scripts": {
    "dev": "concurrently \"pnpm dev:api\" \"pnpm dev:web\"",
    "dev:web": "pnpm --filter @agent-design/web dev",
    "dev:api": "pnpm --filter @agent-design/api dev",
    "build": "pnpm -r run build",
    "lint": "pnpm -r run lint",
    "test": "pnpm -r run test",
    "db:migrate": "pnpm --filter @agent-design/database migrate",
    "db:generate": "pnpm --filter @agent-design/database generate"
  },
  "devDependencies": {
    "concurrently": "^9.0.0",
    "typescript": "^5.7.0"
  }
}
```

`concurrently` runs both dev servers in one terminal. Simple and effective.

---

## Summary

| Decision            | Recommendation       | Rationale                             |
| ------------------- | -------------------- | ------------------------------------- |
| **Monorepo tool**   | pnpm workspaces only | Simpler, sufficient for your scale    |
| **Package manager** | pnpm                 | Reliable, excellent workspace support |
| **Runtime**         | Bun (optional)       | Faster, but not required              |
| **API framework**   | Hono                 | Perfect for Cloudflare Workers        |

Start simple. Add Turborepo later if you need build caching across CI runs. Use pnpm for reliability. Use Hono for your Workers API. Bun is optional but nice for local development speed.

---

# Recommended Monorepo Structure

```
agent-design-platform/
├── apps/
│   ├── web/                          # AstroJS frontend
│   └── api/                          # Cloudflare Workers backend
│
├── packages/
│   ├── database/                     # Schema, migrations, types
│   ├── ai/                           # Agno agents for completion assistance
│   └── shared/                       # Shared types and utilities
│
├── tools/
│   └── scripts/                      # Dev scripts, generators
│
├── pnpm-workspace.yaml
├── package.json
├── turbo.json                        # Optional: for build orchestration
└── README.md
```

---

## Why This Structure

| Directory           | Purpose                     | Benefits                              |
| ------------------- | --------------------------- | ------------------------------------- |
| `apps/web`          | User-facing Astro app       | Can be deployed independently         |
| `apps/api`          | Cloudflare Workers backend  | Edge deployment, scalable             |
| `packages/database` | Schema, migrations, queries | Single source of truth for data model |
| `packages/ai`       | Agno agents                 | AI logic isolated, testable           |
| `packages/shared`   | TypeScript types, constants | No duplication between apps           |

---

## Setup Commands

### 1. Initialize the Monorepo

```bash
# Create the project directory
mkdir agent-design-platform
cd agent-design-platform

# Initialize pnpm (if not already installed)
npm install -g pnpm

# Create workspace config
cat > pnpm-workspace.yaml << 'EOF'
packages:
  - 'apps/*'
  - 'packages/*'
  - 'tools/*'
EOF

# Initialize root package.json
cat > package.json << 'EOF'
{
  "name": "agent-design-platform",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "lint": "turbo run lint",
    "test": "turbo run test",
    "db:generate": "pnpm --filter database generate",
    "db:migrate": "pnpm --filter database migrate",
    "db:push": "pnpm --filter database push"
  },
  "devDependencies": {
    "turbo": "^2.3.0",
    "typescript": "^5.7.0"
  },
  "packageManager": "pnpm@9.0.0",
  "engines": {
    "node": ">=20"
  }
}
EOF

# Create directory structure
mkdir -p apps/web apps/api
mkdir -p packages/database packages/ai packages/shared
mkdir -p tools/scripts

# Initialize git
git init
echo 'node_modules\n.turbo\ndist\n.env\n*.log' > .gitignore
```

### 2. Set Up the Database Package

```bash
cd packages/database

# Initialize package.json
cat > package.json << 'EOF'
{
  "name": "@agent-design/database",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "generate": "drizzle-kit generate",
    "migrate": "drizzle-kit migrate",
    "push": "drizzle-kit push",
    "studio": "drizzle-kit studio"
  },
  "dependencies": {
    "drizzle-orm": "^0.38.0",
    "postgres": "^3.4.0"
  },
  "devDependencies": {
    "drizzle-kit": "^0.30.0",
    "@types/node": "^22.0.0"
  }
}
EOF

# Create structure
mkdir -p src/schema src/migrations

# Create base schema file
cat > src/schema/agent-specs.ts << 'EOF'
import { pgTable, uuid, varchar, text, timestamp, integer, boolean } from 'drizzle-orm/pg-core';

export const agentSpecs = pgTable('agent_specs', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  status: varchar('status', { length: 50 }).default('draft'),
  phase: integer('phase'),
  tags: text('tags').array(),

  // Ownership
  createdById: uuid('created_by_id'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedById: uuid('updated_by_id'),
  updatedAt: timestamp('updated_at').defaultNow(),

  // Approval workflow
  approvedById: uuid('approved_by_id'),
  approvedAt: timestamp('approved_at'),
  reviewNotes: text('review_notes'),

  // Soft delete
  deletedAt: timestamp('deleted_at'),
  deletedById: uuid('deleted_by_id')
});
EOF

cat > src/schema/users.ts << 'EOF'
import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }),
  role: varchar('role', { length: 50 }).default('user'),
  createdAt: timestamp('created_at').defaultNow(),
  lastLogin: timestamp('last_login')
});
EOF

cat > src/schema/index.ts << 'EOF'
export * from './agent-specs';
export * from './users';
export * from './layers';
EOF

# Create main index
cat > src/index.ts << 'EOF'
export * from './schema';
export * from './migrate';
EOF

# Drizzle config
cat > drizzle.config.ts << 'EOF'
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/schema/index.ts',
  out: './src/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!
  }
});
EOF
```

### 3. Set Up the Shared Package

```bash
cd packages/shared

cat > package.json << 'EOF'
{
  "name": "@agent-design/shared",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "dependencies": {
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0"
  }
}
EOF

mkdir -p src

# Shared types
cat > src/types.ts << 'EOF'
export type AgentStatus = 'draft' | 'in_review' | 'approved' | 'deprecated';
export type AutonomyMode = 'agent_autonomous' | 'agent_recommended' | 'human_led';

export interface PurposeLayer {
  humanNeed: string;
  humanGain: string;
  goal: string;
  successInHumanTerms: string;
  complementarityBoundary?: string;
  roleArchetype?: string;
  humanInLoopRequirement?: string;
}

export interface IdentityLayer {
  roleArchetype: string;
  cognitiveOrientation: string;
  theoryOfMindNeeded: boolean;
  theoryOfMindScope?: string;
  toolsHeld: string[];
  toolsExcluded: string[];
  modelHeaviness: string;
  modelSelection?: string;
  temperature: number;
  reasoningEnabled: boolean;
  explicitlyOutOfScope: string[];
}

// ... other layers

export interface AgentSpec {
  id: string;
  name: string;
  slug: string;
  status: AgentStatus;
  phase: number;
  tags: string[];

  purpose: PurposeLayer;
  identity: IdentityLayer;
  // ... other layers

  completion: {
    overall: number;
    purpose: number;
    identity: number;
    // ... other layers
  };

  createdAt: Date;
  updatedAt: Date;
}
EOF

cat > src/index.ts << 'EOF'
export * from './types';
export * from './constants';
EOF
```

### 4. Set Up the AI Package

```bash
cd packages/ai

cat > package.json << 'EOF'
{
  "name": "@agent-design/ai",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "dependencies": {
    "agno": "^2.5.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0",
    "@types/node": "^22.0.0"
  }
}
EOF

mkdir -p src/agents src/prompts

cat > src/agents/completion-assistant.ts << 'EOF'
import { Agent } from 'agno';
import { Claude } from 'agno/models/anthropic';

const COMPLETION_PROMPT = `
You are an Agent Design Assistant. Your role is to help users complete their agent design specifications.

You have deep expertise in the 9-layer agent design framework:
- Layer 1 (Purpose): Why does this agent exist?
- Layer 2 (Identity): What is this agent?
- Layer 3 (Specification): What does done look like?
- Layer 4 (Context): What does the agent know, and when?
- Layer 5 (Trust): How do outputs become trustworthy?
- Layer 6 (Safety): What happens when things go wrong?
- Layer 7 (Ecosystem): What surrounds this agent?
- Layer 8 (Improvement): How does this agent get better over time?
- Layer 9 (Human Enrichment): Is every human more capable after engaging?

When asked to complete a layer:
1. Analyze the existing partial content
2. Identify what's missing or could be improved
3. Provide specific, actionable suggestions
4. Explain your reasoning
5. Highlight any potential issues or trade-offs

Always maintain the rigor of the design framework. Unanswered questions are failure modes.

Format your suggestions as structured JSON that can be applied directly to the layer.
`;

export function createCompletionAssistant(): Agent {
  return new Agent({
    name: 'DesignCompletionAssistant',
    model: new Claude({ id: 'claude-3-5-sonnet' }),
    instructions: COMPLETION_PROMPT,
    markdown: true
  });
}
EOF

cat > src/index.ts << 'EOF'
export * from './agents/completion-assistant';
export * from './prompts';
EOF
```

### 5. Set Up the AstroJS Web App

```bash
cd apps/web

# Create Astro project
pnpm create astro@latest . --template minimal --install --no-git --typescript strict

# Add integrations
pnpm astro add react tailwind
```

### 6. Set Up the Cloudflare Workers API

```bash
cd apps/api

cat > package.json << 'EOF'
{
  "name": "@agent-design/api",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "scripts": {
    "dev": "wrangler dev",
    "deploy": "wrangler deploy",
    "tail": "wrangler tail"
  },
  "dependencies": {
    "hono": "^4.6.0",
    "@agent-design/database": "workspace:*",
    "@agent-design/shared": "workspace:*",
    "@agent-design/ai": "workspace:*"
  },
  "devDependencies": {
    "wrangler": "^3.94.0",
    "@cloudflare/workers-types": "^4.20241218.0",
    "typescript": "^5.7.0"
  }
}
EOF

mkdir -p src/routes src/middleware

cat > src/index.ts << 'EOF'
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logging';

const app = new Hono();

app.use('*', cors());
app.use('*', logger());

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
import specsRoutes from './routes/specs';
import usersRoutes from './routes/users';
import aiRoutes from './routes/ai';

app.route('/api/specs', specsRoutes);
app.route('/api/users', usersRoutes);
app.route('/api/ai', aiRoutes);

export default app;
EOF

# Example route
cat > src/routes/specs.ts << 'EOF'
import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';

const app = new Hono();

// List specs
app.get('/', async (c) => {
  // TODO: Query from database
  return c.json({ specs: [] });
});

// Get spec by ID
app.get('/:id', async (c) => {
  const { id } = c.req.param();
  // TODO: Query from database
  return c.json({ spec: null });
});

// Create spec
const createSpecSchema = z.object({
  name: z.string().min(1).max(255),
  phase: z.number().int().min(1).max(4).optional().default(1),
  tags: z.array(z.string()).optional().default([])
});

app.post('/', zValidator('json', createSpecSchema), async (c) => {
  const data = c.req.valid('json');
  // TODO: Insert into database
  return c.json({ success: true, data }, 201);
});

// Update layer
app.patch('/:id/layer/:layerNumber', async (c) => {
  const { id, layerNumber } = c.req.param();
  const body = await c.req.json();
  // TODO: Update layer in database
  return c.json({ success: true });
});

export default app;
EOF

cat > wrangler.toml << 'EOF'
name = "agent-design-api"
main = "src/index.ts"
compatibility_date = "2024-12-18"

[vars]
ENVIRONMENT = "development"

[[d1_databases]]
binding = "DB"
database_name = "agent-design"
database_id = "your-database-id-here"

[observability.logs]
enabled = true
EOF

cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "skipLibCheck": true,
    "types": ["@cloudflare/workers-types"]
  },
  "include": ["src/**/*"]
}
EOF
```

### 7. Add Turborepo for Build Orchestration

```bash
cd ../..

cat > turbo.json << 'EOF'
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", ".astro/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^lint"]
    },
    "test": {
      "dependsOn": ["^build"]
    }
  }
}
EOF
```

---

## Final Directory Structure

```
agent-design-platform/
├── apps/
│   ├── web/                          # AstroJS frontend
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── layouts/
│   │   │   └── styles/
│   │   ├── astro.config.mjs
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── api/                          # Cloudflare Workers backend
│       ├── src/
│       │   ├── routes/
│       │   │   ├── specs.ts
│       │   │   ├── users.ts
│       │   │   └── ai.ts
│       │   ├── middleware/
│       │   └── index.ts
│       ├── wrangler.toml
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   ├── database/                     # Drizzle ORM + PostgreSQL
│   │   ├── src/
│   │   │   ├── schema/
│   │   │   │   ├── agent-specs.ts
│   │   │   │   ├── users.ts
│   │   │   │   └── layers/
│   │   │   ├── migrations/
│   │   │   └── index.ts
│   │   ├── drizzle.config.ts
│   │   └── package.json
│   │
│   ├── ai/                           # Agno agents
│   │   ├── src/
│   │   │   ├── agents/
│   │   │   │   └── completion-assistant.ts
│   │   │   ├── prompts/
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   └── shared/                       # Shared types and utilities
│       ├── src/
│       │   ├── types.ts
│       │   ├── constants.ts
│       │   └── index.ts
│       └── package.json
│
├── tools/
│   └── scripts/                      # Dev scripts
│       └── seed.ts
│
├── pnpm-workspace.yaml
├── package.json
├── turbo.json
├── tsconfig.json                     # Root tsconfig with base options
└── .gitignore
```

---

## Development Workflow

```bash
# Install all dependencies
pnpm install

# Run database migrations
pnpm db:migrate

# Start development servers (both apps)
pnpm dev

# Or run specific apps
pnpm --filter @agent-design/web dev
pnpm --filter @agent-design/api dev

# Build everything
pnpm build

# Deploy API
pnpm --filter @agent-design/api deploy
```

---

## VSCode Setup for the Monorepo

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true,
  "search.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/.turbo": true
  }
}
```

Create `.vscode/extensions.json`:

```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "astro-build.astro-vscode",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

---

## Why This Works for Your Stack

| Technology             | How It Fits                                                                 |
| ---------------------- | --------------------------------------------------------------------------- |
| **AstroJS v6**         | `apps/web` - Islands architecture for interactive components, great DX      |
| **Agno v2.5**          | `packages/ai` - Agent definitions isolated, reusable across API and scripts |
| **PostgreSQL**         | `packages/database` - Drizzle ORM with schema in code, migrations generated |
| **Cloudflare Workers** | `apps/api` - Hono framework (fast, lightweight), D1 or external Postgres    |
| **Turborepo**          | Build orchestration, caching, parallel task execution                       |

---

## Next Steps

1. **Initialize the project** using the commands above
2. **Set up PostgreSQL** (local with Docker, or Neon/Supabase for cloud)
3. **Build the database schema** for the 9 layers
4. **Create the first API route** for creating a spec
5. **Build the first Astro page** for listing specs

Would you like me to elaborate on any specific part, or shall I help you with the database schema for all 9 layers?
