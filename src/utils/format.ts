import { periodLabel } from "./period";
import type { Operation } from "../types/operation";

export const formatBalances = (balances: { currency: string; balance: number }[]): string => {
  return balances.map((item) => `${item.currency}: ${item.balance.toFixed(2)}`).join("\n");
};

export const formatOperations = (operations: Operation[]): string => {
  if (operations.length === 0) {
    return "Операций за период нет.";
  }
  return operations
    .map((op) => {
      const actor = op.username ? `@${op.username}` : op.user_id;
      return `#${op.id} | ${op.type} | ${op.currency} ${op.amount.toFixed(2)} | ${actor} | ${op.created_at}`;
    })
    .join("\n");
};

export const formatReportMessage = (
  period: string,
  operations: Operation[],
  balancesText: string,
  groupedText: string
): string => {
  return [
    `Отчет за ${periodLabel[period as keyof typeof periodLabel]}:`,
    "",
    "Операции:",
    formatOperations(operations),
    "",
    "Группировка по типам:",
    groupedText,
    "",
    "Текущие балансы:",
    balancesText,
  ].join("\n");
};
