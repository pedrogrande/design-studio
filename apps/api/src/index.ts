/** @format */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { specsRouter } from "./routes/specs.js";
import { layersRouter } from "./routes/layers.js";
import { versionsRouter } from "./routes/versions.js";
import { auditRouter } from "./routes/audit.js";
import { completionRouter } from "./routes/completion.js";
import { tasksRouter } from "./routes/tasks.js";
import { analyticsRouter } from "./routes/analytics.js";
import type { AppEnv } from "./types.js";

const app = new Hono<AppEnv>();

app.use("*", cors());

app.route("/specs", specsRouter);
app.route("/specs", layersRouter);
app.route("/specs", versionsRouter);
app.route("/specs", auditRouter);
app.route("/specs", completionRouter);
app.route("/specs", analyticsRouter);
app.route("/tasks", tasksRouter);

app.notFound((c) => c.json({ error: "Not found" }, 404));

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "Internal server error" }, 500);
});

export default app;
