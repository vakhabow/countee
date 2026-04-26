import fs from "node:fs";
import path from "node:path";
import { db } from "./database";

const migrationPath = path.resolve(process.cwd(), "src/db/migrations/001_create_operations.sql");

export const initDatabase = (): void => {
  const sql = fs.readFileSync(migrationPath, "utf8");
  db.exec(sql);
};
