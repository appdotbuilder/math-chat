import { z } from 'zod';

// Chat message schema
export const chatMessageSchema = z.object({
  id: z.number(),
  content: z.string(),
  is_user: z.boolean(),
  created_at: z.coerce.date()
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

// Input schema for creating chat messages
export const createChatMessageInputSchema = z.object({
  content: z.string().min(1, 'Message content cannot be empty'),
  is_user: z.boolean()
});

export type CreateChatMessageInput = z.infer<typeof createChatMessageInputSchema>;

// Input schema for sending user math questions
export const sendMathQuestionInputSchema = z.object({
  question: z.string().min(1, 'Question cannot be empty')
});

export type SendMathQuestionInput = z.infer<typeof sendMathQuestionInputSchema>;

// Math evaluation result schema
export const mathEvaluationResultSchema = z.object({
  question: z.string(),
  answer: z.string(),
  is_valid: z.boolean(),
  error_message: z.string().nullable()
});

export type MathEvaluationResult = z.infer<typeof mathEvaluationResultSchema>;

// Chat conversation response schema (includes both user question and bot response)
export const chatConversationResponseSchema = z.object({
  user_message: chatMessageSchema,
  bot_message: chatMessageSchema
});

export type ChatConversationResponse = z.infer<typeof chatConversationResponseSchema>;