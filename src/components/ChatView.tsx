import { useState, useRef, useEffect, useMemo } from 'react';
import AgentHeader from './AgentHeader';
import AgentAvatar from './AgentAvatar';
import AgentProfileSheet from './AgentProfileSheet';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { isDifferentDay, dateHeader, isSignificantGap, formatTime } from '../utils/time';
import { getWallpaper } from '../utils/wallpaper';
import type { Message, AgentPersonality, MessageReaction, AgentStatus } from '../types';

interface ChatViewProps {
  agent: AgentPersonality;
  messages: Message[];
  isTyping: boolean;
  agentStatus?: AgentStatus;
  llmError?: string;
  unreadCount?: number;
  onBack: () => void;
  onSend: (text: string, replyToId?: string) => void;
  onReaction: (messageId: string, reaction: MessageReaction) => void;
}

export default function ChatView({ agent, messages, isTyping, agentStatus, llmError, unreadCount, onBack, onSend, onReaction }: ChatViewProps) {
  const [input, setInput] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Generate agent-specific wallpaper
  const isDark = typeof window !== 'undefined' && document.documentElement.classList.contains('dark');
  const wallpaperStyle = useMemo(
    () => getWallpaper(agent.avatarSeed ?? agent.id, isDark),
    [agent.avatarSeed, agent.id, isDark],
  );

  // Auto-scroll to bottom on new messages / typing
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Track scroll position for scroll-to-bottom FAB
  function handleScroll() {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 100);
  }

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    onSend(text, replyTo?.id);
    setInput('');
    setReplyTo(null);
    inputRef.current?.focus();
  }

  return (
    <div className="h-full flex flex-col">
      <AgentHeader
        agent={agent}
        agentStatus={agentStatus}
        unreadCount={unreadCount}
        onBack={onBack}
        onProfileClick={() => setShowProfile(true)}
      />

      {/* LLM error banner */}
      {llmError && (
        <div className="mx-3 mt-2 px-3 py-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl text-xs text-red-600 dark:text-red-400">
          ⚠️ {llmError} — fell back to template reply
        </div>
      )}

      {/* Messages area */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        style={wallpaperStyle}
        className="flex-1 overflow-y-auto py-4"
      >
        {/* Agent entrance — shown when the chat is brand new */}
        {messages.length === 0 && !isTyping && (
          <div className="flex flex-col items-center justify-center pt-16 pb-8 animate-fade-in">
            <div className="animate-bounce-in">
              <AgentAvatar seed={agent.avatarSeed} size={80} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-gray-100">
              {agent.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-[240px] mt-1">
              {agent.tagline}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 text-center max-w-[260px] italic">
              &ldquo;{agent.catchphrases[0]}&rdquo;
            </p>
            <div className="mt-4 flex gap-1.5 flex-wrap justify-center max-w-[280px]">
              {agent.traits.slice(0, 4).map((trait) => (
                <span
                  key={trait}
                  className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                >
                  {trait}
                </span>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => {
          const prev = messages[i - 1];
          const showDateSeparator = i === 0 || (prev && isDifferentDay(prev.timestamp, msg.timestamp));
          const showTimestamp = i === 0 || (prev && isSignificantGap(prev.timestamp, msg.timestamp));

          const replyToMsg = msg.replyToId
            ? messages.find((m) => m.id === msg.replyToId)
            : undefined;

          return (
            <div key={msg.id}>
              {/* Date separator pill */}
              {showDateSeparator && (
                <div className="text-center my-3">
                  <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                    {dateHeader(msg.timestamp)}
                  </span>
                </div>
              )}

              {/* Time gap label */}
              {!showDateSeparator && showTimestamp && (
                <div className="text-center my-2">
                  <span className="text-[10px] text-gray-400 dark:text-gray-500">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
              )}

              <MessageBubble
                message={msg}
                replyToMessage={replyToMsg}
                onReaction={(r) => onReaction(msg.id, r)}
                onReply={() => {
                  setReplyTo(msg);
                  inputRef.current?.focus();
                }}
              />
            </div>
          );
        })}

        {isTyping && <TypingIndicator />}

        <div ref={bottomRef} />
      </div>

      {/* Scroll-to-bottom FAB */}
      {showScrollBtn && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-20 right-4 z-10 w-9 h-9 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full shadow-md flex items-center justify-center transition-all hover:bg-gray-50 dark:hover:bg-gray-700"
          aria-label="Scroll to bottom"
        >
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
      )}

      {/* Reply-to banner */}
      {replyTo && (
        <div className="mx-3 mb-0 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-t-xl border-l-2 border-blue-500 flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-blue-500">
              Replying to {replyTo.sender === 'user' ? 'yourself' : agent.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {replyTo.text}
            </p>
          </div>
          <button
            onClick={() => setReplyTo(null)}
            className="shrink-0 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
            aria-label="Cancel reply"
          >
            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Input bar */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-0 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 px-3 py-2 flex items-center gap-2 safe-bottom"
      >
        <input
          ref={inputRef}
          type="text"
          placeholder="Message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="w-9 h-9 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 dark:disabled:bg-gray-700 rounded-full flex items-center justify-center transition-colors active:scale-90 shrink-0"
          aria-label="Send message"
        >
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      </form>

      {/* Profile sheet */}
      {showProfile && (
        <AgentProfileSheet
          agent={agent}
          messageCount={messages.length}
          onClose={() => setShowProfile(false)}
        />
      )}
    </div>
  );
}
