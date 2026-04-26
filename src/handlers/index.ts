import { registerStartHandler } from "./start";
import { registerMenuHandlers } from "./menu";

export const registerHandlers = (bot: any): void => {
  registerStartHandler(bot);
  registerMenuHandlers(bot);
};
