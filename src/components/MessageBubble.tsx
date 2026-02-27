import { relativeTime } from '../utils/time';
import type { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.sender === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-2 px-3 animate-fade-in`}>
      <div
        className={`
          max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm
          ${isUser
            ? 'bg-blue-500 text-white rounded-br-md'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-md'
          }
        `}
      >
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
        <p
          className={`text-[10px] mt-1 ${
            isUser ? 'text-blue-200' : 'text-gray-400 dark:text-gray-500'
          }`}
        >
          {relativeTime(message.timestamp)}
        </p>
      </div>
    </div>
  );
}
