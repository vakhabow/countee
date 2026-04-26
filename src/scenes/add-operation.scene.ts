import { Scenes } from "telegraf";
import { OPERATION_TYPES, CURRENCIES } from "../types/operation";
import { operationService } from "../services/operation.service";
import {
  operationTypeKeyboard,
  currencyKeyboard,
  confirmKeyboard,
  mainMenuKeyboard,
} from "../bot/keyboards";

const sceneName = "add-operation";

interface WizardState {
  type?: string;
  currency?: string;
  amount?: number;
}

const getState = (ctx: Scenes.WizardContext): WizardState => {
  return ctx.wizard.state as WizardState;
};

const isOperationType = (value: string): value is string => {
  return OPERATION_TYPES.includes(value as any);
};

const isCurrency = (value: string): value is string => {
  return value === "RUB" || value === "USD" || value === "EUR";
};

export const addOperationScene = new Scenes.WizardScene<Scenes.WizardContext>(
  sceneName,
  async (ctx) => {
    await ctx.reply("Выберите тип операции:", operationTypeKeyboard);
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.callbackQuery || !("data" in ctx.callbackQuery)) {
      return;
    }
    const data = ctx.callbackQuery.data;

    if (data === "op_cancel") {
      await ctx.answerCbQuery();
      await ctx.reply("Добавление операции отменено.");
      return ctx.scene.leave();
    }

    if (!data.startsWith("op_type_")) {
      await ctx.answerCbQuery("Выберите тип кнопкой.");
      return;
    }

    const type = data.replace("op_type_", "");
    if (!isOperationType(type)) {
      await ctx.answerCbQuery("Неверный тип.");
      return;
    }

    getState(ctx).type = type;
    await ctx.answerCbQuery();
    await ctx.reply("Выберите валюту:", currencyKeyboard);
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.callbackQuery || !("data" in ctx.callbackQuery)) {
      return;
    }
    const data = ctx.callbackQuery.data;

    if (data === "op_cancel") {
      await ctx.answerCbQuery();
      await ctx.reply("Добавление операции отменено.");
      return ctx.scene.leave();
    }

    if (!data.startsWith("currency_")) {
      await ctx.answerCbQuery("Выберите валюту кнопкой.");
      return;
    }

    const currency = data.replace("currency_", "");
    if (!isCurrency(currency)) {
      await ctx.answerCbQuery("Неверная валюта.");
      return;
    }

    getState(ctx).currency = currency;
    await ctx.answerCbQuery();
    await ctx.reply("Введите сумму числом (например: 1000.50):");
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.message || !("text" in ctx.message)) {
      return;
    }

    const value = Number(ctx.message.text.replace(",", "."));
    if (Number.isNaN(value) || value <= 0) {
      await ctx.reply("Введите корректную сумму больше нуля.");
      return;
    }

    getState(ctx).amount = value;
    const state = getState(ctx);

    await ctx.reply(
      `Подтвердить операцию?\nТип: ${state.type}\nВалюта: ${state.currency}\nСумма: ${value.toFixed(2)}`,
      confirmKeyboard
    );
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.callbackQuery || !("data" in ctx.callbackQuery)) {
      return;
    }
    const data = ctx.callbackQuery.data;

    if (data === "confirm_no") {
      await ctx.answerCbQuery();
      await ctx.reply("Операция отменена.");
      return ctx.scene.leave();
    }

    if (data !== "confirm_yes") {
      await ctx.answerCbQuery("Выберите действие кнопкой.");
      return;
    }

    const state = getState(ctx);
    if (!state.type || !state.currency || !state.amount) {
      await ctx.answerCbQuery();
      await ctx.reply("Недостаточно данных для сохранения.");
      return ctx.scene.leave();
    }

    try {
      const userId = String(ctx.from?.id ?? "");
      const username = ctx.from?.username ?? null;

      operationService.addOperation({
        userId,
        username,
        type: state.type as any,
        currency: state.currency as any,
        amount: state.amount,
      });

      await ctx.answerCbQuery();
      await ctx.reply("Операция сохранена.");

      const balances = operationService.getBalancesMessage();
      await ctx.reply(`Текущая касса:\n${balances}`, mainMenuKeyboard);
    } catch (error) {
      const text = error instanceof Error ? error.message : "Ошибка сохранения операции.";
      await ctx.answerCbQuery();
      await ctx.reply(text);
    }

    return ctx.scene.leave();
  }
);

export const ADD_OPERATION_SCENE_ID = sceneName;
