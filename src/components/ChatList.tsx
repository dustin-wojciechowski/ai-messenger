import AgentAvatar from './AgentAvatar';
import EmptyState from './EmptyState';
import { relativeTime } from '../utils/time';
import type { Chat, AgentPersonality, AgentStatus } from '../types';
import { useState, useRef } from 'react';

interface ChatListProps {
  chats: Chat[];
  getAgent: (agentId: string) => AgentPersonality | undefined;
  agentStatuses: Record<string, AgentStatus>;
  onOpenChat: (chatId: string) => void;
  onCreateChat: () => void;
  onDeleteChat: (chatId: string) => void;
  onTogglePin: (chatId: string) => void;
  onOpenSettings: () => void;
}

export default function ChatList({
  chats,
  getAgent,
  agentStatuses,
  onOpenChat,
  onCreateChat,
  onDeleteChat,
  onTogglePin,
  onOpenSettings,
}: ChatListProps) {
  const [search, setSearch] = useState('');
  const [contextMenu, setContextMenu] = useState<{ chatId: string; x: number; y: number } | null>(null);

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
        <Header onOpenSettings={onOpenSettings} />
        <EmptyState onCreateChat={onCreateChat} />
        <FAB onClick={onCreateChat} />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <Header onOpenSettings={onOpenSettings} />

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
          const status = agentStatuses[chat.id];

          return (
            <div
              key={chat.id}
              className="relative overflow-hidden"
              onTouchStart={(e) => handleTouchStart(chat.id, e)}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onContextMenu={(e) => {
                e.preventDefault();
                setContextMenu({ chatId: chat.id, x: e.clientX, y: e.clientY });
              }}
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
                {/* Pin indicator */}
                {chat.pinned && (
                  <span className="absolute top-1 left-1 text-[10px] text-blue-500">📌</span>
                )}

                <div className="relative">
                  <AgentAvatar seed={agent.avatarSeed} size={48} />
                  {/* Status dot */}
                  {status && (
                    <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-gray-950 ${
                      status === 'online' || status === 'typing' ? 'bg-green-500' :
                      status === 'away' ? 'bg-yellow-500' : 'bg-gray-400'
                    }`} />
                  )}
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
                    {status === 'typing' ? (
                      <span className="text-green-500 italic">typing...</span>
                    ) : (
                      chat.lastMessageText
                    )}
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

      {/* Context menu (right-click / long-press) */}
      {contextMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setContextMenu(null)} />
          <div
            className="fixed z-50 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden min-w-[160px] animate-fade-in"
            style={{ top: contextMenu.y, left: Math.min(contextMenu.x, window.innerWidth - 180) }}
          >
            <button
              onClick={() => {
                onTogglePin(contextMenu.chatId);
                setContextMenu(null);
              }}
              className="w-full px-4 py-2.5 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
            >
              📌 {chats.find((c) => c.id === contextMenu.chatId)?.pinned ? 'Unpin' : 'Pin'}
            </button>
            <button
              onClick={() => {
                onDeleteChat(contextMenu.chatId);
                setContextMenu(null);
              }}
              className="w-full px-4 py-2.5 text-left text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2"
            >
              🗑️ Delete
            </button>
          </div>
        </>
      )}

      <FAB onClick={onCreateChat} />
    </div>
  );
}

function Header({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center justify-between">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
        Messages
      </h1>
      <button
        onClick={onOpenSettings}
        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        aria-label="Settings"
      >
        <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>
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
