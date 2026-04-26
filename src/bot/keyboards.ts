import { Markup } from "telegraf";

export const MAIN_MENU_BUTTONS = {
  cash: "💰 Касса",
  addOperation: "➕ Добавить операцию",
  report: "📊 Отчет",
  myOperations: "👤 Мои операции",
  cancelLast: "↩️ Отмена последней операции",
};

export const mainMenuKeyboard = Markup.keyboard([
  [MAIN_MENU_BUTTONS.cash, MAIN_MENU_BUTTONS.addOperation],
  [MAIN_MENU_BUTTONS.report, MAIN_MENU_BUTTONS.myOperations],
  [MAIN_MENU_BUTTONS.cancelLast],
])
  .resize()
  .persistent();

export const operationTypeKeyboard = Markup.inlineKeyboard([
  [
    Markup.button.callback("deposit", "op_type_deposit"),
    Markup.button.callback("withdraw", "op_type_withdraw"),
    Markup.button.callback("correction", "op_type_correction"),
  ],
  [Markup.button.callback("Отмена", "op_cancel")],
]);

export const currencyKeyboard = Markup.inlineKeyboard([
  [
    Markup.button.callback("RUB", "currency_RUB"),
    Markup.button.callback("USD", "currency_USD"),
    Markup.button.callback("EUR", "currency_EUR"),
  ],
  [Markup.button.callback("Отмена", "op_cancel")],
]);

export const confirmKeyboard = Markup.inlineKeyboard([
  [Markup.button.callback("Да", "confirm_yes"), Markup.button.callback("Отмена", "confirm_no")],
]);

export const reportPeriodKeyboard = Markup.inlineKeyboard([
  [
    Markup.button.callback("День", "report_day"),
    Markup.button.callback("Неделя", "report_week"),
    Markup.button.callback("Месяц", "report_month"),
  ],
]);

export const myOpsPeriodKeyboard = Markup.inlineKeyboard([
  [
    Markup.button.callback("День", "myops_day"),
    Markup.button.callback("Неделя", "myops_week"),
    Markup.button.callback("Месяц", "myops_month"),
  ],
]);
