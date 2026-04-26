import { mainMenuKeyboard } from "../bot/keyboards";

export const registerStartHandler = (bot: any): void => {
  bot.start(async (ctx: any) => {
    await ctx.reply("Бот запущен. Выберите действие в меню.", mainMenuKeyboard);
  });
};
