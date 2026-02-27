import { useState } from 'react';
import { relativeTime } from '../utils/time';
import type { Message, MessageReaction } from '../types';

const REACTIONS: MessageReaction[] = ['❤️', '👍', '👎', '😂', '😮', '😢'];

// URL detection regex — matches http(s), www., and bare domain patterns
const URL_REGEX = /(https?:\/\/[^\s<]+|www\.[^\s<]+\.[^\s<]+)/gi;

/** Split text into alternating plain-text and link segments. */
function linkify(text: string, isUser: boolean): (string | React.ReactElement)[] {
  const parts: (string | React.ReactElement)[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(URL_REGEX.source, 'gi');
  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const url = match[0];
    const href = url.startsWith('http') ? url : `https://${url}`;
    parts.push(
      <a
        key={match.index}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`underline underline-offset-2 break-all ${
          isUser ? 'text-blue-100 hover:text-white' : 'text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {url}
      </a>
    );
    lastIndex = re.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts.length ? parts : [text];
}

interface MessageBubbleProps {
  message: Message;
  replyToMessage?: Message;
  onReaction?: (reaction: MessageReaction) => void;
  onReply?: () => void;
}

export default function MessageBubble({ message, replyToMessage, onReaction, onReply }: MessageBubbleProps) {
  const isUser = message.sender === 'user';
  const [showReactions, setShowReactions] = useState(false);

  function handleLongPress() {
    setShowReactions(true);
  }

  function handleReaction(r: MessageReaction) {
    onReaction?.(r);
    setShowReactions(false);
  }

  // Read receipt indicator
  const statusIcon = isUser && message.status ? (
    <span className="ml-1 inline-flex items-center">
      {message.status === 'sent' && (
        <svg className="w-3 h-3 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )}
      {message.status === 'delivered' && (
        <span className="flex -space-x-1.5">
          <svg className="w-3 h-3 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <svg className="w-3 h-3 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </span>
      )}
      {message.status === 'read' && (
        <span className="flex -space-x-1.5">
          <svg className="w-3 h-3 text-blue-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <svg className="w-3 h-3 text-blue-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </span>
      )}
    </span>
  ) : null;

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-2 px-3 animate-fade-in relative group`}>
      <div className="relative max-w-[80%]">
        {/* Reply-to preview */}
        {replyToMessage && (
          <div className={`text-xs px-3 py-1.5 mb-0.5 rounded-t-xl border-l-2 ${
            isUser
              ? 'bg-blue-400/30 border-blue-300 text-blue-100'
              : 'bg-gray-200 dark:bg-gray-700 border-gray-400 dark:border-gray-500 text-gray-600 dark:text-gray-300'
          }`}>
            <p className="truncate">{replyToMessage.text}</p>
          </div>
        )}

        {/* Bubble */}
        <div
          className={`
            rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm cursor-pointer select-none
            ${isUser
              ? 'bg-blue-500 text-white rounded-br-md'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-md'
            }
            ${message.isStreaming ? 'animate-pulse' : ''}
          `}
          onContextMenu={(e) => { e.preventDefault(); handleLongPress(); }}
          onDoubleClick={handleLongPress}
        >
          <p className="whitespace-pre-wrap break-words">{message.text ? linkify(message.text, isUser) : (message.isStreaming ? '...' : '')}</p>
          <p
            className={`text-[10px] mt-1 flex items-center gap-0.5 ${
              isUser ? 'text-blue-200' : 'text-gray-400 dark:text-gray-500'
            }`}
          >
            {relativeTime(message.timestamp)}
            {statusIcon}
          </p>
        </div>

        {/* Reaction badge */}
        {message.reaction && (
          <button
            onClick={() => onReaction?.(message.reaction!)}
            className={`absolute -bottom-2 ${isUser ? 'left-2' : 'right-2'} bg-white dark:bg-gray-800 rounded-full px-1.5 py-0.5 text-sm shadow-md border border-gray-200 dark:border-gray-700 hover:scale-110 transition-transform`}
          >
            {message.reaction}
          </button>
        )}

        {/* Reply button (shows on hover) */}
        {onReply && (
          <button
            onClick={onReply}
            className={`absolute top-1/2 -translate-y-1/2 ${isUser ? '-left-8' : '-right-8'} opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700`}
            aria-label="Reply"
          >
            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </button>
        )}

        {/* Reaction picker */}
        {showReactions && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowReactions(false)} />
            <div className={`absolute z-50 bottom-full mb-1 ${isUser ? 'right-0' : 'left-0'} bg-white dark:bg-gray-800 rounded-full shadow-lg border border-gray-200 dark:border-gray-700 px-2 py-1.5 flex gap-1 animate-fade-in`}>
              {REACTIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => handleReaction(r)}
                  className="text-lg hover:scale-125 transition-transform px-0.5"
                >
                  {r}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
