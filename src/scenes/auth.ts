import { Scene } from "grammy-scenes";

import { BotContext } from "types/index.js";

export const authScene = new Scene<BotContext>("auth");

authScene.label("authActions").step(async (ctx) => {
  await ctx.reply(`Выберите действие:`, {
    reply_markup: {
      inline_keyboard: [[{ text: "Вернуться назад", callback_data: "exit" }]],
    },
  });
});

authScene.wait("authMenu").on("callback_query:data", async (ctx) => {
  await ctx.answerCallbackQuery();
  const choice = ctx.callbackQuery.data;

  if (choice === "exit") {
    ctx.scene.exit();
    await ctx.scenes.enter("main");
  }
});
