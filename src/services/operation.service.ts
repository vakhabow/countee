import { operationsRepository } from "../db/operations.repository";
import { getSinceDate } from "../utils/period";
import type { CreateOperationPayload, Operation } from "../types/operation";

interface GroupedItem {
  type: string;
  total: number;
}

interface ReportResult {
  operations: Operation[];
  grouped: GroupedItem[];
  balancesText: string;
  groupedText: string;
}

const groupByType = (operations: Operation[]): GroupedItem[] => {
  const map = new Map<string, number>([
    ["deposit", 0],
    ["withdraw", 0],
    ["correction", 0],
  ]);

  for (const operation of operations) {
    const prev = map.get(operation.type) ?? 0;
    map.set(operation.type, prev + operation.amount);
  }

  return Array.from(map.entries()).map(([type, total]) => ({ type, total }));
};

const formatGrouped = (grouped: GroupedItem[]): string => {
  return grouped.map((item) => `${item.type}: ${item.total.toFixed(2)}`).join("\n");
};

const formatBalancesText = (): string => {
  return operationsRepository
    .getBalances()
    .map((row) => `${row.currency}: ${row.balance.toFixed(2)}`)
    .join("\n");
};

const assertWithdrawAllowed = (currency: string, amount: number): void => {
  const balances = operationsRepository.getBalances();
  const current = balances.find((item) => item.currency === currency)?.balance ?? 0;
  if (amount > current) {
    throw new Error(`Недостаточно средств в кассе ${currency}. Доступно: ${current.toFixed(2)}.`);
  }
};

export const operationService = {
  addOperation(payload: CreateOperationPayload): number {
    if (payload.amount <= 0) {
      throw new Error("Сумма должна быть больше нуля.");
    }
    if (payload.type === "withdraw") {
      assertWithdrawAllowed(payload.currency, payload.amount);
    }
    return operationsRepository.create(payload);
  },

  getBalancesMessage(): string {
    return formatBalancesText();
  },

  getReport(period: string, userId?: string): ReportResult {
    const sinceDate = getSinceDate(period as "day" | "week" | "month");
    const operations = operationsRepository.listByPeriod(sinceDate.toISOString(), userId);
    const grouped = groupByType(operations);
    return {
      operations,
      grouped,
      balancesText: formatBalancesText(),
      groupedText: formatGrouped(grouped),
    };
  },

  cancelLastUserOperation(userId: string): Operation {
    const operation = operationsRepository.getLastUserOperation(userId);
    if (!operation) {
      throw new Error("У вас нет операций для отмены.");
    }
    operationsRepository.deleteById(operation.id);
    return operation;
  },
};
