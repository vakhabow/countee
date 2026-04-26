import { MAIN_MENU_BUTTONS } from "../bot/keyboards";
import { ADD_OPERATION_SCENE_ID } from "../scenes/add-operation.scene";
import { operationService } from "../services/operation.service";
import { formatReportMessage, formatOperations } from "../utils/format";

const resolvePeriod = (data: string): string | null => {
  if (data.endsWith("_day")) return "day";
  if (data.endsWith("_week")) return "week";
  if (data.endsWith("_month")) return "month";
  return null;
};

export const registerMenuHandlers = (bot: any): void => {
  bot.hears(MAIN_MENU_BUTTONS.cash, async (ctx: any) => {
    const balances = operationService.getBalancesMessage();
    await ctx.reply(`Текущая касса:\n${balances}`, MAIN_MENU_BUTTONS);
  });

  bot.hears(MAIN_MENU_BUTTONS.addOperation, async (ctx: any) => {
    await ctx.scene.enter(ADD_OPERATION_SCENE_ID);
  });

  bot.hears(MAIN_MENU_BUTTONS.report, async (ctx: any) => {
    await ctx.reply("Выберите период отчета:", MAIN_MENU_BUTTONS);
  });

  bot.hears(MAIN_MENU_BUTTONS.myOperations, async (ctx: any) => {
    await ctx.reply("Выберите период для ваших операций:", MAIN_MENU_BUTTONS);
  });

  bot.hears(MAIN_MENU_BUTTONS.cancelLast, async (ctx: any) => {
    const userId = String(ctx.from?.id ?? "");
    try {
      const removed = operationService.cancelLastUserOperation(userId);
      await ctx.reply(
        `Удалена операция #${removed.id}: ${removed.type} ${removed.currency} ${removed.amount.toFixed(2)}.`,
        MAIN_MENU_BUTTONS
      );
      await ctx.reply(
        `Текущая касса:\n${operationService.getBalancesMessage()}`,
        MAIN_MENU_BUTTONS
      );
    } catch (error) {
      const text = error instanceof Error ? error.message : "Не удалось отменить операцию.";
      await ctx.reply(text, MAIN_MENU_BUTTONS);
    }
  });

  bot.action(/^report_(day|week|month)$/, async (ctx: any) => {
    const data = "data" in ctx.callbackQuery ? ctx.callbackQuery.data : "";
    const period = resolvePeriod(data);
    if (!period) {
      await ctx.answerCbQuery("Неверный период.");
      return;
    }
    const report = operationService.getReport(period);
    await ctx.answerCbQuery();
    await ctx.reply(
      formatReportMessage(period, report.operations, report.balancesText, report.groupedText),
      MAIN_MENU_BUTTONS
    );
  });

  bot.action(/^myops_(day|week|month)$/, async (ctx: any) => {
    const data = "data" in ctx.callbackQuery ? ctx.callbackQuery.data : "";
    const period = resolvePeriod(data);
    if (!period) {
      await ctx.answerCbQuery("Неверный период.");
      return;
    }
    const userId = String(ctx.from?.id ?? "");
    const report = operationService.getReport(period, userId);
    await ctx.answerCbQuery();
    await ctx.reply(`Ваши операции:\n${formatOperations(report.operations)}`, MAIN_MENU_BUTTONS);
  });
};
