import { BotContext, BotConversation, SessionData } from 'types/index.js';
// import { loggerMenu } from "index.js";

const defaultText = `Логирование времени\nВведите записи в формате блаблабла\nКаждое сообщение отдельная запись\nДля окончания ввода блаблабла\n`;

// TODO: типизировать
// SessionData['loggerMode']

const modeTexts = {
  add: '➡️ Режим добавления: отправьте текст записи\n\n',
  delete: '🗑 Режим удаления: отправьте номер записи\n\n',
};

export async function logger(conversation: BotConversation, ctx: BotContext) {
  let isEnded = false;

  async function updateMessage() {
    const session = await conversation.external((ctx) => ctx.session);
    console.log(session);
    const entriesText =
      session.loggerEntries.length > 0 ? `Записи:\n${session.loggerEntries.join('\n')}` : 'Записи отсутствуют';

    const modeText = modeTexts[session.loggerMode] || '';

    const menu = conversation
      .menu('logger-menu')
      .text('Отправить записи', async () => {
        if (session.loggerEntries.length > 0) {
          await ctx.reply('✅ Записи отправлены!');
          await conversation.external((ctx) => {
            ctx.session = {
              loggerEntries: [],
              loggerMode: 'init',
            };
          });
          isEnded = true;
          await conversation.halt();
        } else {
          await ctx.editMessageText('❌ У вас нет записей', { reply_markup: menu });
        }
      })
      .row()
      .text('Добавить запись', async () => {
        // if (session.loggerMode === 'add') return;

        await conversation.external((ctx) => {
          ctx.session.loggerMode = 'add';
        });
        await updateMessage();
      })
      .text('Удалить запись', async () => {
        // if (session.loggerMode === 'delete') return;

        if (session.loggerEntries.length === 0) {
          await ctx.editMessageText('❌ Нет записей для удаления', { reply_markup: menu });
          return;
        }

        await conversation.external((ctx) => {
          ctx.session.loggerMode = 'delete';
        });
        await updateMessage();
      })
      .row()
      .text('Закончить логирование', async () => {
        await conversation.external(
          (ctx) =>
            (ctx.session = {
              loggerEntries: [],
              loggerMode: 'init',
            }),
        );
        await ctx.editMessageText('⏹ Логирование завершено.');
        isEnded = true;
        await conversation.halt();
      });

    await ctx.editMessageText(modeText + defaultText + '\n' + entriesText, {
      reply_markup: menu,
    });
  }

  // const menu = conversation
  //   .menu('logger-menu')
  //   .text('Отправить записи', async (ctx) => {
  //     const session = await conversation.external((ctx) => ctx.session);
  //
  //     if (session.loggerEntries.length > 0) {
  //       await ctx.reply('Записи отправлены');
  //       await conversation.halt();
  //     } else {
  //       await ctx.editMessageText('У вас нету записей', { reply_markup: menu });
  //     }
  //   })
  //   .row()
  //   .text('Добавить запись', async () => {})
  //   .text('Удалить запись', async () => {
  //     const session = await conversation.external((ctx) => ctx.session);
  //     const entriesText = session.loggerEntries.length > 0 ? `Записи:\n${session.loggerEntries.join('\n')}` : '';
  //     const deleteModeText = 'Режим удаления записи\nВведите номер записи, которую хотите удалить';
  //
  //     await ctx.editMessageText(deleteModeText + entriesText, {
  //       reply_markup: menu,
  //     });
  //
  //     const entries = [...session.loggerEntries];
  //
  //     const entry = await conversation.waitFor('message:text');
  //     const entryText = Number(entry.message.text);
  //
  //     if (!entryText || !entries[entryText - 1]) {
  //       await entry.deleteMessage();
  //       return;
  //     }
  //
  //     entries.splice(entryText - 1, 1);
  //     await conversation.external((ctx) => {
  //       ctx.session.loggerEntries = entries;
  //     });
  //
  //     const newEntriesText = entries.length > 0 ? `Записи:\n${entries.join('\n')}` : '';
  //
  //     await ctx.editMessageText(defaultText + newEntriesText, {
  //       reply_markup: menu,
  //     });
  //
  //     await entry.deleteMessage();
  //   })
  //   .row()
  //   .text('Закончить логирование', async () => {
  //     await ctx.editMessageText('Логирование закончено');
  //     await conversation.halt();
  //   });

  await updateMessage();

  const messageWaitCheckpoint = conversation.checkpoint();

  const session = await conversation.external((ctx) => ctx.session);
  const entries = session.loggerEntries;
  const mode = session.loggerMode;

  const update = await conversation.waitFor('message:text');
  const text = update.message.text;

  await update.deleteMessage();

  if (update.message?.text === undefined || mode === 'init') {
    return;
  }

  if (mode === 'add') {
    const newEntries = [...entries, text];
    await conversation.external((ctx) => {
      ctx.session.loggerEntries = newEntries;
      console.log(ctx.session);
    });
    await updateMessage();
  }

  if (mode === 'delete') {
    const entryIndex = Number(text) - 1;

    if (entryIndex >= 0 && entries[entryIndex]) {
      const newEntries = [...entries];
      newEntries.splice(entryIndex, 1);

      await conversation.external((ctx) => {
        ctx.session.loggerEntries = newEntries;
      });

      await updateMessage();
    }
  }

  if (!isEnded) await conversation.rewind(messageWaitCheckpoint);

  // const session = await conversation.external((ctx) => ctx.session);
  // const entriesText =
  //   session.loggerEntries.length > 0 ? `Записи:\n${session.loggerEntries.join('\n')}` : 'Записи отсутствуют';
  // const entryModeText = 'Режим добавления записи\n';
  //
  // await ctx.editMessageText(entryModeText + entriesText, {
  //   reply_markup: menu,
  // });
  //
  // const entries = [...session.loggerEntries];
  //
  // const message = await conversation.waitFor('message:text');
  // const messageText = message.message.text;
  //
  // entries.push(messageText);
  // await conversation.external((ctx) => {
  //   ctx.session.loggerEntries = entries;
  // });
  //
  // const newEntriesText = entries.length > 0 ? `Записи:\n${entries.join('\n')}` : 'Записи отсутствуют';
  //
  // await ctx.editMessageText(defaultText + newEntriesText, {
  //   reply_markup: menu,
  // });
  //
  // await entry.deleteMessage();

  // const entries = [...session.loggerEntries];
  //
  // const entry = await conversation.waitFor("message:text");
  // const entryText = entry.message.text;
  //
  // session.loggerEntries.push(entryText);
  // entries.push(entryText);
  //
  // await ctx.editMessageText(
  //   `Логирование времени\nВведите записи в формате блаблабла\nКаждое сообщение отдельная запись\nДля окончания ввода блаблабла\n${entries.length > 0 ? `Записи:\n${entries.join("\n")}` : ""}`,
  //   { reply_markup: menu },
  // );
  //
}
