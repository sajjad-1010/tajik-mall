import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbFilePath = process.env.DB_FILE || path.join(process.cwd(), "data", "tajik-mall.sqlite");

const globalForDb = globalThis as unknown as {
  db: DatabaseSync | undefined;
};

function openDatabase() {
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  const sqlite = new DatabaseSync(dbFilePath);
  sqlite.exec("PRAGMA foreign_keys = ON;");
  sqlite.exec("PRAGMA busy_timeout = 3000;");
  return sqlite;
}

export const db = globalForDb.db ?? openDatabase();

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}
