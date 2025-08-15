import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { chatMessagesTable } from '../db/schema';
import { type CreateChatMessageInput } from '../schema';
import { createChatMessage } from '../handlers/create_chat_message';
import { eq } from 'drizzle-orm';

// Test inputs for different scenarios
const userMessageInput: CreateChatMessageInput = {
  content: 'What is 2 + 2?',
  is_user: true
};

const botMessageInput: CreateChatMessageInput = {
  content: 'The answer is 4',
  is_user: false
};

const longMessageInput: CreateChatMessageInput = {
  content: 'This is a very long message that tests whether the handler can properly handle larger amounts of text content without any issues or truncation problems.',
  is_user: true
};

describe('createChatMessage', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a user message', async () => {
    const result = await createChatMessage(userMessageInput);

    // Basic field validation
    expect(result.content).toEqual('What is 2 + 2?');
    expect(result.is_user).toEqual(true);
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('number');
    expect(result.id).toBeGreaterThan(0);
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should create a bot message', async () => {
    const result = await createChatMessage(botMessageInput);

    // Basic field validation
    expect(result.content).toEqual('The answer is 4');
    expect(result.is_user).toEqual(false);
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('number');
    expect(result.id).toBeGreaterThan(0);
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save message to database', async () => {
    const result = await createChatMessage(userMessageInput);

    // Query using proper drizzle syntax
    const messages = await db.select()
      .from(chatMessagesTable)
      .where(eq(chatMessagesTable.id, result.id))
      .execute();

    expect(messages).toHaveLength(1);
    expect(messages[0].content).toEqual('What is 2 + 2?');
    expect(messages[0].is_user).toEqual(true);
    expect(messages[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle long message content', async () => {
    const result = await createChatMessage(longMessageInput);

    expect(result.content).toEqual(longMessageInput.content);
    expect(result.is_user).toEqual(true);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);

    // Verify in database
    const messages = await db.select()
      .from(chatMessagesTable)
      .where(eq(chatMessagesTable.id, result.id))
      .execute();

    expect(messages[0].content).toEqual(longMessageInput.content);
  });

  it('should create multiple messages with different IDs', async () => {
    const result1 = await createChatMessage(userMessageInput);
    const result2 = await createChatMessage(botMessageInput);

    // Each message should have a unique ID
    expect(result1.id).not.toEqual(result2.id);
    expect(result1.is_user).toEqual(true);
    expect(result2.is_user).toEqual(false);

    // Both messages should be in database
    const allMessages = await db.select()
      .from(chatMessagesTable)
      .execute();

    expect(allMessages).toHaveLength(2);
    expect(allMessages.find(m => m.id === result1.id)).toBeDefined();
    expect(allMessages.find(m => m.id === result2.id)).toBeDefined();
  });

  it('should set created_at timestamp automatically', async () => {
    const beforeCreate = new Date();
    const result = await createChatMessage(userMessageInput);
    const afterCreate = new Date();

    // Timestamp should be between before and after the creation
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.created_at.getTime()).toBeGreaterThanOrEqual(beforeCreate.getTime());
    expect(result.created_at.getTime()).toBeLessThanOrEqual(afterCreate.getTime());
  });

  it('should preserve message content exactly', async () => {
    const specialContentInput: CreateChatMessageInput = {
      content: 'Special chars: !@#$%^&*()_+{}[]|\\:";\'<>?,./',
      is_user: true
    };

    const result = await createChatMessage(specialContentInput);

    expect(result.content).toEqual(specialContentInput.content);

    // Verify in database
    const messages = await db.select()
      .from(chatMessagesTable)
      .where(eq(chatMessagesTable.id, result.id))
      .execute();

    expect(messages[0].content).toEqual(specialContentInput.content);
  });
});