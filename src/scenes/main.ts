import { Scene } from "grammy-scenes";

import { BotContext } from "types/index.js";

export const mainScene = new Scene<BotContext>("main");

mainScene.label("actions").step(async (ctx) => {
  await ctx.reply(`Выберите действие:`, {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "Залогировать время", callback_data: "logger" },
          { text: "Авторизоваться", callback_data: "auth" },
        ],
      ],
    },
  });
});

mainScene.wait("menu").on("callback_query:data", async (ctx) => {
  await ctx.answerCallbackQuery();
  const choice = ctx.callbackQuery.data;

  if (choice === "logger") {
    ctx.scene.call("logger");
  }

  if (choice === "auth") {
    ctx.scene.call("auth");
  }
});
