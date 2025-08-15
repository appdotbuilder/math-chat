import { serial, text, pgTable, timestamp, boolean } from 'drizzle-orm/pg-core';

export const chatMessagesTable = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  content: text('content').notNull(),
  is_user: boolean('is_user').notNull(), // true for user messages, false for bot responses
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// TypeScript types for the table schema
export type ChatMessage = typeof chatMessagesTable.$inferSelect; // For SELECT operations
export type NewChatMessage = typeof chatMessagesTable.$inferInsert; // For INSERT operations

// Important: Export all tables for proper query building
export const tables = { chatMessages: chatMessagesTable };