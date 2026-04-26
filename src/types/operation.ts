export const OPERATION_TYPES = ["deposit", "withdraw", "correction"] as const;
export type OperationType = typeof OPERATION_TYPES[number];

export const CURRENCIES = ["RUB", "USD", "EUR"] as const;
export type Currency = typeof CURRENCIES[number];

export interface Operation {
  id: number;
  user_id: string;
  username: string | null;
  type: OperationType;
  currency: Currency;
  amount: number;
  created_at: string;
}

export interface CreateOperationPayload {
  userId: string;
  username: string | null;
  type: OperationType;
  currency: Currency;
  amount: number;
}
