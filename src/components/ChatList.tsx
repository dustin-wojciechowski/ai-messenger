import AgentAvatar from './AgentAvatar';
import EmptyState from './EmptyState';
import { relativeTime } from '../utils/time';
import type { Chat, AgentPersonality } from '../types';
import { useState, useRef } from 'react';

interface ChatListProps {
  chats: Chat[];
  getAgent: (agentId: string) => AgentPersonality | undefined;
  onOpenChat: (chatId: string) => void;
  onCreateChat: () => void;
  onDeleteChat: (chatId: string) => void;
}

export default function ChatList({
  chats,
  getAgent,
  onOpenChat,
  onCreateChat,
  onDeleteChat,
}: ChatListProps) {
  const [search, setSearch] = useState('');

  // Swipe-to-delete state
  const [swipingId, setSwipingId] = useState<string | null>(null);
  const touchStartX = useRef(0);
  const [swipeOffset, setSwipeOffset] = useState(0);

  const filtered = search.trim()
    ? chats.filter((c) => {
        const agent = getAgent(c.agentId);
        const q = search.toLowerCase();
        return (
          agent?.name.toLowerCase().includes(q) ||
          c.lastMessageText.toLowerCase().includes(q)
        );
      })
    : chats;

  function handleTouchStart(chatId: string, e: React.TouchEvent) {
    setSwipingId(chatId);
    touchStartX.current = e.touches[0]!.clientX;
    setSwipeOffset(0);
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (!swipingId) return;
    const diff = touchStartX.current - e.touches[0]!.clientX;
    setSwipeOffset(Math.max(0, Math.min(diff, 100)));
  }

  function handleTouchEnd() {
    if (swipingId && swipeOffset > 60) {
      onDeleteChat(swipingId);
    }
    setSwipingId(null);
    setSwipeOffset(0);
  }

  if (chats.length === 0) {
    return (
      <div className="h-full flex flex-col">
        <Header />
        <EmptyState onCreateChat={onCreateChat} />
        <FAB onClick={onCreateChat} />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <Header />

      {/* Search */}
      <div className="px-4 pb-2">
        <input
          type="text"
          placeholder="Search conversations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-gray-100 dark:bg-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
        />
      </div>

      {/* Chat rows */}
      <div className="flex-1 overflow-y-auto">
        {filtered.map((chat) => {
          const agent = getAgent(chat.agentId);
          if (!agent) return null;
          const isSwiping = swipingId === chat.id;

          return (
            <div
              key={chat.id}
              className="relative overflow-hidden"
              onTouchStart={(e) => handleTouchStart(chat.id, e)}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {/* Delete background */}
              <div className="absolute inset-y-0 right-0 w-24 bg-red-500 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>

              <button
                onClick={() => onOpenChat(chat.id)}
                className="relative w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900/50 active:bg-gray-100 dark:active:bg-gray-800 transition-colors bg-white dark:bg-gray-950"
                style={{
                  transform: isSwiping ? `translateX(-${swipeOffset}px)` : undefined,
                  transition: isSwiping ? 'none' : 'transform 0.2s ease-out',
                }}
              >
                <div className="relative">
                  <AgentAvatar seed={agent.avatarSeed} size={48} />
                  {chat.unread && (
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-blue-500 rounded-full border-2 border-white dark:border-gray-950" />
                  )}
                </div>

                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className={`text-sm truncate ${chat.unread ? 'font-bold text-gray-900 dark:text-gray-100' : 'font-medium text-gray-800 dark:text-gray-200'}`}>
                      {agent.name}
                    </p>
                    <span className="text-[11px] text-gray-400 dark:text-gray-500 shrink-0">
                      {relativeTime(chat.lastMessageTimestamp)}
                    </span>
                  </div>
                  <p className={`text-sm truncate ${chat.unread ? 'text-gray-700 dark:text-gray-300' : 'text-gray-500 dark:text-gray-400'}`}>
                    {chat.lastMessageText}
                  </p>
                </div>
              </button>
            </div>
          );
        })}

        {filtered.length === 0 && search && (
          <p className="text-center text-sm text-gray-400 dark:text-gray-500 mt-12">
            No matches — but Rex has a theory about that.
          </p>
        )}
      </div>

      <FAB onClick={onCreateChat} />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-4 py-3">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
        Messages
      </h1>
    </header>
  );
}

function FAB({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-20 w-14 h-14 bg-blue-500 hover:bg-blue-600 active:scale-90 text-white rounded-full shadow-lg shadow-blue-500/30 flex items-center justify-center transition-all"
      aria-label="New chat"
    >
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    </button>
  );
}
