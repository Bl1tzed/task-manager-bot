import {
  CommandContext,
  Composer,
  Context,
  InlineKeyboard,
  NextFunction,
} from "grammy";
import { BotContext } from "types/index.js";

export const startComposer = new Composer<BotContext>();

async function initStart(ctx: BotContext) {
  // const keyboard = new InlineKeyboard()
  //   .text("Залогировать время", "logger")
  //   .text("Авторизоваться", "auth");
  //
  // await ctx.reply("Привет! Я - Бот");
  // await ctx.reply("С чего начнем?", { reply_markup: keyboard });
  await ctx.scenes.enter("main");
}

// startComposer.command("start", async (ctx) => {
//   await initStart(ctx);
// });

// startComposer.on("callback_query:data", async (ctx) => {
//   console.log(ctx.callbackQuery.data, "start");
//   if (ctx.callbackQuery.data === "auth") {
//     const keyboard = new InlineKeyboard().text("Вернуться назад", "routeStart");
//
//     await ctx.reply("auth", { reply_markup: keyboard });
//     await ctx.answerCallbackQuery();
//   }
// });
