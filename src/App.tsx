import { useState, useCallback } from 'react';
import ChatList from './components/ChatList';
import ChatView from './components/ChatView';
import { useChats } from './hooks/useChats';
import { useTheme } from './hooks/useTheme';

export default function App() {
  useTheme();

  const {
    chats,
    messagesByChat,
    typingChats,
    createChat,
    sendMessage,
    deleteChat,
    markRead,
    getAgent,
  } = useChats();

  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const handleOpenChat = useCallback(
    (chatId: string) => {
      markRead(chatId);
      setActiveChatId(chatId);
    },
    [markRead],
  );

  const handleCreateChat = useCallback(() => {
    const chat = createChat();
    setActiveChatId(chat.id);
  }, [createChat]);

  const handleBack = useCallback(() => {
    setActiveChatId(null);
  }, []);

  // ── Chat View ──────────────────────────────────────────────
  if (activeChatId) {
    const chat = chats.find((c) => c.id === activeChatId);
    const agent = chat ? getAgent(chat.agentId) : undefined;
    const messages = messagesByChat[activeChatId] ?? [];
    const isTyping = typingChats[activeChatId] ?? false;

    if (!agent || !chat) {
      setActiveChatId(null);
      return null;
    }

    return (
      <div className="h-dvh flex flex-col">
        <ChatView
          agent={agent}
          messages={messages}
          isTyping={isTyping}
          onBack={handleBack}
          onSend={(text) => sendMessage(activeChatId, text)}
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
        onOpenChat={handleOpenChat}
        onCreateChat={handleCreateChat}
        onDeleteChat={deleteChat}
      />
    </div>
  );
}
