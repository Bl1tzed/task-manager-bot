import { Composer, InlineKeyboard } from "grammy";

import { timeout } from "helpers/time.js";
import { BotContext } from "types/index.js";

export const loggerComposer = new Composer<BotContext>();

loggerComposer.command("log_work", async (ctx) => {
  const message = await ctx.reply("Секунду...");

  await timeout(1000);

  await ctx.api.editMessageText(
    message.chat.id,
    message.message_id,
    "Пока что мне такое не по силам, но я буду стараться!",
  );
});

// loggerComposer.on("callback_query:data", async (ctx) => {
//   console.log(ctx.callbackQuery.data, "logger");
//   if (ctx.callbackQuery.data === "logger") {
//     const keyboard = new InlineKeyboard()
//       .text("Добавить запись", "addEntry")
//       .text("Вернуться назад", "routeStart");
//
//     await ctx.reply("Добавьте записи", { reply_markup: keyboard });
//     await ctx.answerCallbackQuery();
//   }
//
//   if (ctx.callbackQuery.data === "routeStart") {
//     await ctx.reply("123");
//     await ctx.answerCallbackQuery();
//   }
// });
