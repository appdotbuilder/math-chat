import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { chatMessagesTable } from '../db/schema';
import { getChatMessages } from '../handlers/get_chat_messages';

describe('getChatMessages', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no messages exist', async () => {
    const result = await getChatMessages();

    expect(result).toEqual([]);
  });

  it('should return all chat messages ordered by creation time', async () => {
    // Create test messages with specific timestamps to test ordering
    const now = new Date();
    const earlier = new Date(now.getTime() - 60000); // 1 minute earlier
    const later = new Date(now.getTime() + 60000); // 1 minute later

    // Insert messages in non-chronological order to test ordering
    await db.insert(chatMessagesTable)
      .values([
        {
          content: 'Third message',
          is_user: true,
          created_at: later
        },
        {
          content: 'First message',
          is_user: false,
          created_at: earlier
        },
        {
          content: 'Second message',
          is_user: true,
          created_at: now
        }
      ])
      .execute();

    const result = await getChatMessages();

    expect(result).toHaveLength(3);
    
    // Verify messages are ordered by creation time (oldest first)
    expect(result[0].content).toEqual('First message');
    expect(result[0].is_user).toEqual(false);
    expect(result[0].created_at).toBeInstanceOf(Date);
    
    expect(result[1].content).toEqual('Second message');
    expect(result[1].is_user).toEqual(true);
    
    expect(result[2].content).toEqual('Third message');
    expect(result[2].is_user).toEqual(true);

    // Verify all messages have required fields
    result.forEach(message => {
      expect(message.id).toBeDefined();
      expect(typeof message.content).toBe('string');
      expect(typeof message.is_user).toBe('boolean');
      expect(message.created_at).toBeInstanceOf(Date);
    });
  });

  it('should handle mixed user and bot messages correctly', async () => {
    // Create a conversation with alternating user and bot messages
    await db.insert(chatMessagesTable)
      .values([
        {
          content: 'Hello, what is 2+2?',
          is_user: true
        },
        {
          content: '2 + 2 = 4',
          is_user: false
        },
        {
          content: 'What about 5*6?',
          is_user: true
        },
        {
          content: '5 × 6 = 30',
          is_user: false
        }
      ])
      .execute();

    const result = await getChatMessages();

    expect(result).toHaveLength(4);
    
    // Verify the conversation flow
    expect(result[0].content).toEqual('Hello, what is 2+2?');
    expect(result[0].is_user).toEqual(true);
    
    expect(result[1].content).toEqual('2 + 2 = 4');
    expect(result[1].is_user).toEqual(false);
    
    expect(result[2].content).toEqual('What about 5*6?');
    expect(result[2].is_user).toEqual(true);
    
    expect(result[3].content).toEqual('5 × 6 = 30');
    expect(result[3].is_user).toEqual(false);
  });

  it('should handle messages with special characters and long content', async () => {
    const specialContent = 'Math symbols: π, ∑, ∫, √, ≠, ≤, ≥, ∞, ±, ÷, ×';
    const longContent = 'This is a very long message that contains multiple sentences and should be handled correctly by the database. It includes various punctuation marks, numbers like 123 and 456, and should maintain its full content when retrieved from the database.';

    await db.insert(chatMessagesTable)
      .values([
        {
          content: specialContent,
          is_user: true
        },
        {
          content: longContent,
          is_user: false
        }
      ])
      .execute();

    const result = await getChatMessages();

    expect(result).toHaveLength(2);
    expect(result[0].content).toEqual(specialContent);
    expect(result[1].content).toEqual(longContent);
  });

  it('should preserve chronological order even with many messages', async () => {
    // Create multiple messages quickly
    const messages = [];
    for (let i = 0; i < 10; i++) {
      messages.push({
        content: `Message ${i + 1}`,
        is_user: i % 2 === 0 // Alternate between user and bot messages
      });
    }

    await db.insert(chatMessagesTable)
      .values(messages)
      .execute();

    const result = await getChatMessages();

    expect(result).toHaveLength(10);
    
    // Verify messages are in chronological order
    for (let i = 0; i < 10; i++) {
      expect(result[i].content).toEqual(`Message ${i + 1}`);
      expect(result[i].is_user).toEqual(i % 2 === 0);
      
      // Each subsequent message should have a later or equal timestamp
      if (i > 0) {
        expect(result[i].created_at.getTime()).toBeGreaterThanOrEqual(
          result[i - 1].created_at.getTime()
        );
      }
    }
  });
});