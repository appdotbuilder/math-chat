import type { ChatMessage } from '../../../server/src/schema';

interface ChatBubbleProps {
  message: ChatMessage;
  index: number;
}

export function ChatBubble({ message, index }: ChatBubbleProps) {
  return (
    <div
      className={`flex ${
        message.is_user ? 'justify-end' : 'justify-start'
      } chat-message-animation`}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div
        className={`max-w-[80%] rounded-lg px-4 py-3 chat-bubble ${
          message.is_user
            ? 'bg-blue-500 text-white ml-4 chat-bubble-user'
            : 'bg-gray-100 text-gray-800 mr-4 chat-bubble-bot'
        }`}
      >
        <div className="flex items-start gap-2">
          <span className="text-lg flex-shrink-0">
            {message.is_user ? '👤' : '🤖'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="whitespace-pre-wrap break-words">
              {message.content}
            </p>
            <p className={`text-xs mt-2 ${
              message.is_user ? 'text-blue-100' : 'text-gray-500'
            }`}>
              {message.created_at.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}