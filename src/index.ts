import { initDatabase } from "./db/init";
import { createBot } from "./bot/createBot";

const run = async (): Promise<void> => {
  initDatabase();
  const bot = createBot();
  await bot.launch();
  console.log("Bot is running");

  process.once("SIGINT", () => bot.stop("SIGINT"));
  process.once("SIGTERM", () => bot.stop("SIGTERM"));
};

run().catch((error) => {
  console.error("Failed to start bot:", error);
  process.exit(1);
});
