import { db } from "./database";
import type { Operation, CreateOperationPayload } from "../types/operation";

let insertStmt: any = null;
let deleteByIdStmt: any = null;

const getInsertStmt = () => {
  if (!insertStmt) {
    insertStmt = db.prepare(
      `INSERT INTO operations (user_id, username, type, currency, amount) VALUES (?, ?, ?, ?, ?)`
    );
  }
  return insertStmt;
};

const getDeleteByIdStmt = () => {
  if (!deleteByIdStmt) {
    deleteByIdStmt = db.prepare("DELETE FROM operations WHERE id = ?");
  }
  return deleteByIdStmt;
};

export const operationsRepository = {
  create(operation: CreateOperationPayload): number {
    const stmt = getInsertStmt();
    const result = stmt.run(
      operation.userId,
      operation.username,
      operation.type,
      operation.currency,
      operation.amount
    );
    return Number(result.lastInsertRowid);
  },

  getBalances(): { currency: string; balance: number }[] {
    const rows = db
      .prepare(
        `SELECT currency,
          ROUND(SUM(CASE WHEN type = 'withdraw' THEN -amount ELSE amount END), 2) AS balance
       FROM operations
       GROUP BY currency`
      )
      .all() as { currency: string; balance: number }[];

    const balanceMap = new Map(rows.map((row) => [row.currency, row.balance]));
    return [
      { currency: "RUB", balance: balanceMap.get("RUB") ?? 0 },
      { currency: "USD", balance: balanceMap.get("USD") ?? 0 },
      { currency: "EUR", balance: balanceMap.get("EUR") ?? 0 },
    ];
  },

  listByPeriod(sinceIso: string, userId?: string): Operation[] {
    if (userId) {
      return db
        .prepare(
          "SELECT * FROM operations WHERE created_at >= ? AND user_id = ? ORDER BY created_at DESC, id DESC"
        )
        .all(sinceIso, userId) as Operation[];
    }
    return db
      .prepare("SELECT * FROM operations WHERE created_at >= ? ORDER BY created_at DESC, id DESC")
      .all(sinceIso) as Operation[];
  },

  getLastUserOperation(userId: string): Operation | undefined {
    return db
      .prepare(
        "SELECT * FROM operations WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 1"
      )
      .get(userId) as Operation | undefined;
  },

  deleteById(id: number): void {
    const stmt = getDeleteByIdStmt();
    stmt.run(id);
  },
};
