import { Scene } from "grammy-scenes";

import { BotContext } from "types/index.js";
import { Menu, MenuRange } from "@grammyjs/menu";
import { loggerMenu } from "index.js";

export const loggerScene = new Scene<BotContext>("logger");

// export const createInlineKeyboard = ({
//   loggerCancel = false,
// }: {
//   loggerCancel?: boolean;
// }) => ({
//   reply_markup: {
//     inline_keyboard: [
//       [
//         { text: "Добавить запись", callback_data: "addEntry" },
//         { text: "Вернуться назад", callback_data: "exit" },
//         ...(loggerCancel
//           ? [
//               {
//                 text: "Закончить логирование",
//                 callback_data: "stopLogging",
//               },
//             ]
//           : []),
//       ],
//     ],
//   },
// });

loggerScene.label("loggerActions").step(async (ctx) => {
  if (ctx.scene.arg === "newMenu") {
    await ctx.reply(
      `Логирование времени\nЗаписи:\n${ctx.session.loggerEntries.join("\n")}`,
      { reply_markup: loggerMenu },
    );

    return;
  }

  await ctx.editMessageText(
    `Логирование времени\nЗаписи:${ctx.session.loggerEntries.join("\n")}`,
    { reply_markup: loggerMenu },
  );
});

// loggerScene.wait("loggerMenu").on("callback_query:data", async (ctx) => {
//   await ctx.answerCallbackQuery();
//   const choice = ctx.callbackQuery.data;
//
//   if (choice === "addEntry") {
//     ctx.scene.goto("loggerEntryStart");
//   }
//
//   if (choice === "stopLogging") {
//     ctx.scene.goto("loggerActions");
//   }
//
//   if (choice === "exit") {
//     ctx.scene.exit();
//     await ctx.scenes.enter("main");
//   }
// });

loggerScene.label("loggerEntryStart").step(async (ctx) => {
  await ctx.editMessageText(
    "Логирование времени\nВведите записи в формате блаблабла\nКаждое сообщение отдельная запись\nДля окончания ввода блаблабла",
    { reply_markup: loggerMenu },
  );
});

loggerScene.label("loggerEntryWait");

loggerScene.wait("loggerEntryAdd").on("message:text", async (ctx) => {
  const entry = ctx.message.text;

  if (entry.endsWith("end")) {
    ctx.scene.goto("loggerActions", "newMenu");
    return;
  }

  // Инициализируем массив, если нужно
  if (!ctx.session.loggerEntries) {
    ctx.session.loggerEntries = [];
  }

  // Сохраняем запись
  ctx.session.loggerEntries.push(entry);

  await ctx.react("🎉");

  // Возвращаемся в меню
  ctx.scene.goto("loggerEntryWait");
});
