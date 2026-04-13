/** @format */

import { createDb, type DbInstance } from "@agent-design/db";

export type { DbInstance };

export function getDb(databaseUrl: string): DbInstance {
  return createDb(databaseUrl);
}
