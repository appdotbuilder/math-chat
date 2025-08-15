import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { type SendMathQuestionInput } from '../schema';
import { sendMathQuestion } from '../handlers/send_math_question';

// Test inputs
const validMathInput: SendMathQuestionInput = {
  question: '2 + 2'
};

const complexMathInput: SendMathQuestionInput = {
  question: '10 * 5 + 3'
};

const invalidMathInput: SendMathQuestionInput = {
  question: 'not a valid math expression'
};

describe('sendMathQuestion', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should process a math question and return conversation response structure', async () => {
    const result = await sendMathQuestion(validMathInput);

    // Verify return structure has both messages
    expect(result).toHaveProperty('user_message');
    expect(result).toHaveProperty('bot_message');

    // Verify user message structure and content
    expect(result.user_message.content).toEqual('2 + 2');
    expect(result.user_message.is_user).toBe(true);
    expect(result.user_message.id).toBeDefined();
    expect(result.user_message.created_at).toBeInstanceOf(Date);

    // Verify bot message structure
    expect(result.bot_message.content).toBeDefined();
    expect(typeof result.bot_message.content).toBe('string');
    expect(result.bot_message.is_user).toBe(false);
    expect(result.bot_message.id).toBeDefined();
    expect(result.bot_message.created_at).toBeInstanceOf(Date);

    // Verify both messages have IDs (may be same in placeholder implementation)
    expect(result.user_message.id).toBeDefined();
    expect(result.bot_message.id).toBeDefined();
  });

  it('should preserve user question content in user message', async () => {
    const result = await sendMathQuestion(complexMathInput);

    // User message should contain the exact question
    expect(result.user_message.content).toEqual('10 * 5 + 3');
    expect(result.user_message.is_user).toBe(true);

    // Bot message should exist and be marked as bot response
    expect(result.bot_message.is_user).toBe(false);
    expect(result.bot_message.content).toBeDefined();
  });

  it('should handle various question types and create proper conversation', async () => {
    const result = await sendMathQuestion(invalidMathInput);

    // Should still create conversation structure
    expect(result.user_message.content).toEqual('not a valid math expression');
    expect(result.user_message.is_user).toBe(true);
    
    // Bot should respond even to invalid expressions
    expect(result.bot_message.is_user).toBe(false);
    expect(result.bot_message.content).toBeDefined();
    expect(result.bot_message.content.length).toBeGreaterThan(0);
  });

  it('should create messages with proper timestamps', async () => {
    const beforeTime = new Date();
    const result = await sendMathQuestion(validMathInput);
    const afterTime = new Date();

    // Both messages should have timestamps within the test timeframe
    expect(result.user_message.created_at.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime());
    expect(result.user_message.created_at.getTime()).toBeLessThanOrEqual(afterTime.getTime());
    
    expect(result.bot_message.created_at.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime());
    expect(result.bot_message.created_at.getTime()).toBeLessThanOrEqual(afterTime.getTime());
  });

  it('should handle edge case questions properly', async () => {
    const edgeCaseInput: SendMathQuestionInput = {
      question: ''
    };

    // Handler should process even edge cases
    const result = await sendMathQuestion(edgeCaseInput);

    expect(result.user_message.content).toEqual('');
    expect(result.user_message.is_user).toBe(true);
    expect(result.bot_message.is_user).toBe(false);
  });

  it('should create conversation with consistent message types', async () => {
    const result = await sendMathQuestion(validMathInput);

    // User message should always be marked as user
    expect(result.user_message.is_user).toBe(true);
    
    // Bot message should never be marked as user
    expect(result.bot_message.is_user).toBe(false);
    
    // Both should have valid IDs and timestamps
    expect(typeof result.user_message.id).toBe('number');
    expect(typeof result.bot_message.id).toBe('number');
    expect(result.user_message.created_at).toBeInstanceOf(Date);
    expect(result.bot_message.created_at).toBeInstanceOf(Date);
    
    // Messages should have different user flags
    expect(result.user_message.is_user).not.toEqual(result.bot_message.is_user);
  });
});