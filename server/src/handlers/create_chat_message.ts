import { db } from '../db';
import { chatMessagesTable } from '../db/schema';
import { type CreateChatMessageInput, type ChatMessage } from '../schema';

export const createChatMessage = async (input: CreateChatMessageInput): Promise<ChatMessage> => {
  try {
    // Insert chat message record
    const result = await db.insert(chatMessagesTable)
      .values({
        content: input.content,
        is_user: input.is_user
      })
      .returning()
      .execute();

    // Return the created message
    const message = result[0];
    return {
      id: message.id,
      content: message.content,
      is_user: message.is_user,
      created_at: message.created_at
    };
  } catch (error) {
    console.error('Chat message creation failed:', error);
    throw error;
  }
};