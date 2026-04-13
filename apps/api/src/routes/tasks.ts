/** @format */

import { Hono } from "hono";
import { eq, and, desc, asc, isNull } from "drizzle-orm";
import { tasks, taskExecutionSteps, agentSpecs } from "@agent-design/db";
import { CreateTaskSchema, UpdateTaskSchema } from "@agent-design/shared";
import { getDb } from "../lib/db.js";
import type { AppEnv } from "../types.js";
import { STUB_USER_ID } from "../types.js";

export const tasksRouter = new Hono<AppEnv>();

// POST /tasks — Create a task
tasksRouter.post("/", async (c) => {
  try {
    const parseResult = CreateTaskSchema.safeParse(await c.req.json());
    if (!parseResult.success) {
      return c.json(
        { error: "Validation failed", issues: parseResult.error.issues },
        400,
      );
    }

    const body = parseResult.data;
    const db = getDb(c.env.DATABASE_URL);

    // Verify spec exists and is not deleted
    const specRows = await db
      .select({ id: agentSpecs.id })
      .from(agentSpecs)
      .where(and(eq(agentSpecs.id, body.specId), isNull(agentSpecs.deletedAt)))
      .limit(1);

    if (specRows.length === 0) {
      return c.json({ error: "Spec not found" }, 404);
    }

    const [task] = await db
      .insert(tasks)
      .values({
        specId: body.specId,
        title: body.title,
        description: body.description ?? null,
        input: body.input ?? null,
        priority: body.priority ?? 5,
        createdBy: STUB_USER_ID,
      })
      .returning();

    return c.json({ data: task }, 201);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// GET /tasks/spec/:specId — List tasks for a spec
tasksRouter.get("/spec/:specId", async (c) => {
  try {
    const specId = c.req.param("specId");
    const db = getDb(c.env.DATABASE_URL);

    const taskList = await db
      .select()
      .from(tasks)
      .where(eq(tasks.specId, specId))
      .orderBy(desc(tasks.createdAt));

    return c.json({ data: taskList }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// GET /tasks/:id — Get a task with its steps
tasksRouter.get("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = getDb(c.env.DATABASE_URL);

    const taskRows = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    if (taskRows.length === 0) {
      return c.json({ error: "Not found" }, 404);
    }

    const task = taskRows[0];

    const steps = await db
      .select()
      .from(taskExecutionSteps)
      .where(eq(taskExecutionSteps.taskId, id))
      .orderBy(asc(taskExecutionSteps.stepNumber));

    return c.json({ data: { ...task, steps } }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// PATCH /tasks/:id — Update task metadata (title, description, input, priority)
tasksRouter.patch("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const parseResult = UpdateTaskSchema.safeParse(await c.req.json());
    if (!parseResult.success) {
      return c.json(
        { error: "Validation failed", issues: parseResult.error.issues },
        400,
      );
    }

    // Only allow updating these 4 fields — status changes happen via execute/system
    const { title, description, input, priority } = parseResult.data;

    const db = getDb(c.env.DATABASE_URL);

    const [updatedTask] = await db
      .update(tasks)
      .set({ title, description, input, priority })
      .where(eq(tasks.id, id))
      .returning();

    if (!updatedTask) {
      return c.json({ error: "Not found" }, 404);
    }

    return c.json({ data: updatedTask }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// POST /tasks/:id/execute — Trigger execution
tasksRouter.post("/:id/execute", async (c) => {
  try {
    const id = c.req.param("id");
    const db = getDb(c.env.DATABASE_URL);

    const [task] = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    if (!task) {
      return c.json({ error: "Not found" }, 404);
    }

    const specRows = await db
      .select({ id: agentSpecs.id, status: agentSpecs.status })
      .from(agentSpecs)
      .where(eq(agentSpecs.id, task.specId))
      .limit(1);

    if (specRows.length === 0 || specRows[0]?.status !== "approved") {
      return c.json(
        { error: "Spec must be approved before executing tasks" },
        422,
      );
    }

    if (task.status !== "pending") {
      return c.json({ error: "Task is already running or completed" }, 409);
    }

    // Set task to running
    await db
      .update(tasks)
      .set({ status: "running", startedAt: new Date() })
      .where(eq(tasks.id, id));

    // Call AI service
    type AiStep = {
      stepNumber: number;
      stepType: "tool_call" | "tool_result" | "agent_response" | "error";
      content: string;
      metadata: Record<string, unknown> | null;
    };
    let aiResponse: { result: unknown; steps: AiStep[] };

    try {
      const res = await fetch(`${c.env.AI_SERVICE_URL}/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task.id,
          specId: task.specId,
          title: task.title,
          description: task.description,
          input: task.input,
        }),
      });

      if (!res.ok) {
        throw new Error(`AI service returned ${res.status}`);
      }

      aiResponse = (await res.json()) as { result: unknown; steps: AiStep[] };
    } catch (err) {
      await db
        .update(tasks)
        .set({ status: "failed", errorMessage: String(err) })
        .where(eq(tasks.id, id));
      return c.json({ error: "AI service unavailable" }, 502);
    }

    // Insert returned steps
    if (aiResponse.steps.length > 0) {
      await db.insert(taskExecutionSteps).values(
        aiResponse.steps.map((step) => ({
          taskId: id,
          stepNumber: step.stepNumber,
          stepType: step.stepType,
          content: step.content,
          metadata: step.metadata ?? null,
        })),
      );
    }

    // Mark task completed
    const [completedTask] = await db
      .update(tasks)
      .set({
        status: "completed",
        result: aiResponse.result,
        completedAt: new Date(),
      })
      .where(eq(tasks.id, id))
      .returning();

    const steps = await db
      .select()
      .from(taskExecutionSteps)
      .where(eq(taskExecutionSteps.taskId, id))
      .orderBy(asc(taskExecutionSteps.stepNumber));

    return c.json({ data: { ...completedTask, steps } }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// GET /tasks/:id/steps — Get execution steps only
tasksRouter.get("/:id/steps", async (c) => {
  try {
    const id = c.req.param("id");
    const db = getDb(c.env.DATABASE_URL);

    const steps = await db
      .select()
      .from(taskExecutionSteps)
      .where(eq(taskExecutionSteps.taskId, id))
      .orderBy(asc(taskExecutionSteps.stepNumber));

    return c.json({ data: steps }, 200);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

// DELETE /tasks/:id — Delete a pending task
tasksRouter.delete("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = getDb(c.env.DATABASE_URL);

    const [taskRow] = await db
      .select({ id: tasks.id, status: tasks.status })
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    if (!taskRow) {
      return c.json({ error: "Not found" }, 404);
    }

    if (taskRow.status !== "pending") {
      return c.json({ error: "Only pending tasks can be deleted" }, 409);
    }

    await db.delete(tasks).where(eq(tasks.id, id));

    return c.body(null, 204);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});
