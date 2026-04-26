import { Telegraf, session, Scenes } from "telegraf";
import { env } from "../utils/env";
import { registerHandlers } from "../handlers";
import { addOperationScene } from "../scenes/add-operation.scene";
import { mainMenuKeyboard } from "./keyboards";

export const createBot = () => {
  const bot = new Telegraf(env.botToken);
  const stage = new Scenes.Stage([addOperationScene as any]);

  bot.use(session() as any);
  bot.use(stage.middleware() as any);
  registerHandlers(bot);

  bot.command("menu", async (ctx) => {
    await ctx.reply("Главное меню:", mainMenuKeyboard);
  });

  return bot;
};
