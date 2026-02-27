import { useState, useCallback } from 'react';
import ChatList from './components/ChatList';
import ChatView from './components/ChatView';
import SettingsPage from './components/SettingsPage';
import { useChats } from './hooks/useChats';
import { useTheme } from './hooks/useTheme';

type Screen = 'list' | 'chat' | 'settings';

export default function App() {
  const { theme, setTheme } = useTheme();

  const {
    chats,
    messagesByChat,
    typingChats,
    agentStatuses,
    llmErrors,
    createChat,
    sendMessage,
    deleteChat,
    markRead,
    getAgent,
    togglePin,
    toggleReaction,
  } = useChats();

  const [screen, setScreen] = useState<Screen>('list');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const handleOpenChat = useCallback(
    (chatId: string) => {
      markRead(chatId);
      setActiveChatId(chatId);
      setScreen('chat');
    },
    [markRead],
  );

  const handleCreateChat = useCallback(() => {
    const chat = createChat();
    setActiveChatId(chat.id);
    setScreen('chat');
  }, [createChat]);

  const handleBack = useCallback(() => {
    setActiveChatId(null);
    setScreen('list');
  }, []);

  // ── Settings Screen ────────────────────────────────────────
  if (screen === 'settings') {
    return (
      <div className="h-dvh flex flex-col">
        <SettingsPage
          onBack={() => setScreen('list')}
          currentTheme={theme}
          onThemeChange={setTheme}
        />
      </div>
    );
  }

  // ── Chat View ──────────────────────────────────────────────
  if (screen === 'chat' && activeChatId) {
    const chat = chats.find((c) => c.id === activeChatId);
    const agent = chat ? getAgent(chat.agentId) : undefined;
    const messages = messagesByChat[activeChatId] ?? [];
    const isTyping = typingChats[activeChatId] ?? false;
    const agentStatus = agentStatuses[activeChatId];
    const llmError = llmErrors[activeChatId];
    const unreadCount = chats.filter((c) => c.id !== activeChatId && c.unread).length;

    if (!agent || !chat) {
      setActiveChatId(null);
      setScreen('list');
      return null;
    }

    return (
      <div className="h-dvh flex flex-col">
        <ChatView
          agent={agent}
          messages={messages}
          isTyping={isTyping}
          agentStatus={agentStatus}
          llmError={llmError}
          unreadCount={unreadCount}
          onBack={handleBack}
          onSend={(text, replyToId) => sendMessage(activeChatId, text, replyToId)}
          onReaction={(messageId, reaction) => toggleReaction(activeChatId, messageId, reaction)}
        />
      </div>
    );
  }

  // ── Chat List ──────────────────────────────────────────────
  return (
    <div className="h-dvh flex flex-col">
      <ChatList
        chats={chats}
        getAgent={getAgent}
        agentStatuses={agentStatuses}
        onOpenChat={handleOpenChat}
        onCreateChat={handleCreateChat}
        onDeleteChat={deleteChat}
        onTogglePin={togglePin}
        onOpenSettings={() => setScreen('settings')}
      />
    </div>
  );
}
