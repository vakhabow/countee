import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { env } from "../utils/env";

const resolvedPath = path.resolve(env.dbPath);
const directoryPath = path.dirname(resolvedPath);

if (!fs.existsSync(directoryPath)) {
  fs.mkdirSync(directoryPath, { recursive: true });
}

export const db: any = new Database(resolvedPath);
