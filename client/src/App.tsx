import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { trpc } from '@/utils/trpc';
import { ChatBubble } from '@/components/ChatBubble';
import { ExampleQuestions } from '@/components/ExampleQuestions';
import { EmptyState } from '@/components/EmptyState';
import type { ChatMessage, SendMathQuestionInput } from '../../server/src/schema';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Load chat messages on component mount
  const loadMessages = useCallback(async () => {
    try {
      const result = await trpc.getChatMessages.query();
      setMessages(result);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const questionInput: SendMathQuestionInput = {
      question: inputValue.trim()
    };

    setIsLoading(true);
    try {
      const response = await trpc.sendMathQuestion.mutate(questionInput);
      
      // Add both user message and bot response to the messages
      setMessages((prev: ChatMessage[]) => [...prev, response.user_message, response.bot_message]);
      setInputValue('');
    } catch (error) {
      console.error('Failed to send message:', error);
      // Add error message for user feedback
      const errorMessage: ChatMessage = {
        id: Date.now(), // Temporary ID for display
        content: 'Sorry, there was an error processing your question. Please try again.',
        is_user: false,
        created_at: new Date()
      };
      setMessages((prev: ChatMessage[]) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <span>🧮</span>
            <span>Math Chat Assistant</span>
          </h1>
          <p className="text-gray-600 text-lg mb-3">
            Ask me any math question! I can solve arithmetic, algebra, and more.
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              Online
            </span>
            <span>•</span>
            <span>{messages.length} messages</span>
          </div>
        </div>

        <Card className="bg-white shadow-xl border-0 card-hover">
          <div className="p-6">
            {/* Chat Messages Area */}
            <ScrollArea 
              className="h-96 w-full rounded-md border p-4 mb-4"
              ref={scrollAreaRef}
            >
              {messages.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="space-y-4">
                  {messages.map((message: ChatMessage, index: number) => (
                    <div key={message.id || index}>
                      <ChatBubble message={message} index={index} />
                      {index < messages.length - 1 && (
                        <Separator className="mt-4 opacity-30" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="flex gap-3">
              <Input
                type="text"
                placeholder="Ask a math question... (e.g., 'What is 15 * 8?')"
                value={inputValue}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
                className="flex-1 text-lg py-3 px-4 border-2 focus:border-blue-500"
              />
              <Button 
                type="submit" 
                disabled={isLoading || !inputValue.trim()}
                className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    Thinking...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span>Send</span>
                    <span>📤</span>
                  </div>
                )}
              </Button>
            </form>

            {/* Example Questions */}
            <ExampleQuestions 
              onQuestionSelect={(question: string) => setInputValue(question)}
              isLoading={isLoading}
            />
          </div>
        </Card>

        <div className="text-center mt-6 text-gray-500 text-sm">
          <p>🔒 This chat runs locally without any external AI services</p>
        </div>
      </div>
    </div>
  );
}

export default App;