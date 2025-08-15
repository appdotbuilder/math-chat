import { db } from '../db';
import { chatMessagesTable } from '../db/schema';
import { type ChatMessage } from '../schema';
import { asc } from 'drizzle-orm';

export const getChatMessages = async (): Promise<ChatMessage[]> => {
  try {
    // Fetch all chat messages ordered by creation time (oldest first)
    const results = await db.select()
      .from(chatMessagesTable)
      .orderBy(asc(chatMessagesTable.created_at))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch chat messages:', error);
    throw error;
  }
};