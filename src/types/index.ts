import { Context, SessionFlavor } from 'grammy';
import { Conversation, ConversationFlavor } from '@grammyjs/conversations';

export type SessionData = {
  loggerEntries: string[];
  loggerMode: 'delete' | 'add' | 'init';
};

export type BotContext = ConversationFlavor<Context> & SessionFlavor<SessionData>;
export type BotConversation = Conversation<BotContext>;
