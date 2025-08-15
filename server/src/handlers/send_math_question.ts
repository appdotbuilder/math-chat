import { type SendMathQuestionInput, type ChatConversationResponse } from '../schema';
import { createChatMessage } from './create_chat_message';
import { evaluateMathExpression } from './evaluate_math_expression';

export const sendMathQuestion = async (input: SendMathQuestionInput): Promise<ChatConversationResponse> => {
    try {
        // 1. Create and save the user's question message
        const userMessage = await createChatMessage({
            content: input.question,
            is_user: true
        });
        
        // 2. Evaluate the mathematical expression
        const mathResult = await evaluateMathExpression(input.question);
        
        // 3. Create bot response content based on evaluation result
        const botResponseContent = mathResult.is_valid 
            ? `The answer is: ${mathResult.answer}`
            : `Sorry, I couldn't solve that. ${mathResult.error_message || 'Please check your mathematical expression.'}`;
        
        // 4. Create and save the bot's response message
        const botMessage = await createChatMessage({
            content: botResponseContent,
            is_user: false
        });
        
        // 5. Return both messages as a conversation pair
        return {
            user_message: userMessage,
            bot_message: botMessage
        };
    } catch (error) {
        console.error('Failed to process math question:', error);
        throw error;
    }
};