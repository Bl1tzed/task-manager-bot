import { Bot, Context, GrammyError, HttpError, Keyboard, session, SessionFlavor } from 'grammy';
import { config } from 'dotenv';
import schedule from 'node-schedule';

import { loggerComposer } from 'composers/logger.js';
import { startComposer } from 'composers/start.js';
import { scenes } from 'scenes/index.js';
import { BotContext, SessionData } from 'types/index.js';
import { loggerScene } from 'scenes/logger.js';
import { Menu } from '@grammyjs/menu';
import { ConversationControls, conversations, createConversation } from '@grammyjs/conversations';
import { logger } from 'conversations/addEntry.js';

config();

const bot = new Bot<BotContext>(process.env.BOT_API_KEY);

export const mainMenu = new Menu<BotContext>('main-menu').text('Логирование', async (ctx) =>
  ctx.conversation.enter('logger'),
);

// export const loggerMenu = new Menu<BotContext>("logger-menu")
//   .text("Добавить запись", async (ctx) => ctx.conversation.enter("addEntry"))
//   .text("Закончить логирование", (ctx) => ctx.reply("endLogger"))
//   .row()
//   .back("Вернуться назад");

// mainMenu.register(loggerMenu);

bot.use(
  session({
    initial: () => ({
      // scenes: "main",
      loggerEntries: [],
      loggerMode: 'init',
    }),
  }),
);

bot.use(
  conversations({
    async onExit(
      id: string,
      ctx: Context & {
        conversation: ConversationControls;
      } & SessionFlavor<SessionData>,
    ) {
      const keyboard = new Keyboard().text('Вернуться в главное меню').resized();

      if (id === 'addEntry') {
        await ctx.editMessageText('Логирование закончено');
        await ctx.reply('Нажмите кнопку, если хотите вернуться в главное меню', { reply_markup: keyboard });
      }
    },
  }),
);

bot.use(createConversation(logger));

bot.use(mainMenu);

bot.api.setMyCommands([
  { command: 'start', description: 'Запуск бота' },
  // { command: "logger", description: "Начать логирование" },
  // { command: "log_work", description: "Залогировать рабочее время" },
]);

bot.use(loggerComposer);

// bot.use(scenes.manager());
// bot.use(scenes);

bot.command('start', async (ctx) => {
  await ctx.reply('Выберите действие', { reply_markup: mainMenu });
});

// bot.command("logger", async (ctx) => {
//   await ctx.reply("Меню логгера", { reply_markup: loggerMenu });
// });

bot.on('message:text', async (ctx) => {
  await ctx.reply('Выберите действие', { reply_markup: mainMenu });
});

bot.catch((err) => {
  const ctx = err.ctx;
  console.error(`Error while handling update ${ctx.update.update_id}:`);
  const e = err.error;

  if (e instanceof GrammyError) {
    console.error('Error in request:', e.description);
  } else if (e instanceof HttpError) {
    console.error('Could not contact Telegram:', e);
  } else {
    console.error('Unknown error:', e);
  }
});

const job = schedule.scheduleJob('30 19 * * *', async () => {
  await bot.api.sendMessage(497340426, 'Настало время залогировать время', {
    reply_markup: {
      inline_keyboard: [[{ text: 'Залогировать время', callback_data: 'loggerReminder' }]],
    },
  });
});

// bot.on("callback_query:data", async (ctx) => {
//   await ctx.answerCallbackQuery();
//   const choice = ctx.callbackQuery.data;
//
//   if (choice === "loggerReminder") {
//     await ctx.scenes.enter("logger");
//   }
// });

bot.start();

// CHAT ID: 497340426
