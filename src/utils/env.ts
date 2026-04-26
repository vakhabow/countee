import dotenv from "dotenv";
dotenv.config();

const token = process.env.BOT_TOKEN;
if (!token) {
  throw new Error("BOT_TOKEN is required");
}

export const env = {
  botToken: token,
  dbPath: process.env.DB_PATH ?? "./data/countee.db",
};
