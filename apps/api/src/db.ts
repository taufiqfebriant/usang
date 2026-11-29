import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

export function openDatabase(url: string) {
  const path = url.startsWith("file:/") ? fileURLToPath(url) : resolve(url.slice(5));
  const database = new DatabaseSync(path);
  database.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;");
  return database;
}
