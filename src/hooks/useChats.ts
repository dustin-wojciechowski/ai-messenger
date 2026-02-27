import { useState, useCallback, useRef, useEffect } from 'react';
import type { Chat, Message, AgentPersonality, MessageReaction, AgentStatus } from '../types';
import { spawnAgent, getAgentById } from '../utils/agentFactory';
import { generateReply, replyDelay } from '../utils/mockReply';
import { streamReply, type ChatMessage } from '../utils/llmService';
import { hasApiKey } from '../utils/llmSettings';
import { uid } from '../utils/time';
import { playMessageSent, playMessageReceived, playReaction, isSoundEnabled } from '../utils/sounds';

// ── localStorage keys ────────────────────────────────────────────
const CHATS_KEY = 'aim_chats';
const MESSAGES_PREFIX = 'aim_messages_';
const AGENTS_KEY = 'aim_spawned_agents';

// ── Helpers ──────────────────────────────────────────────────────
function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// ── Hook ─────────────────────────────────────────────────────────
export function useChats() {
  const [chats, setChats] = useState<Chat[]>(() => load<Chat[]>(CHATS_KEY, []));
  const [spawnedAgents, setSpawnedAgents] = useState<Record<string, AgentPersonality>>(
    () => load<Record<string, AgentPersonality>>(AGENTS_KEY, {}),
  );
  const [messagesByChat, setMessagesByChat] = useState<Record<string, Message[]>>(() => {
    const result: Record<string, Message[]> = {};
    const storedChats = load<Chat[]>(CHATS_KEY, []);
    for (const c of storedChats) {
      result[c.id] = load<Message[]>(`${MESSAGES_PREFIX}${c.id}`, []);
    }
    return result;
  });

  // Track typing indicators: chatId → true
  const [typingChats, setTypingChats] = useState<Record<string, boolean>>({});
  // Track agent statuses: chatId → status
  const [agentStatuses, setAgentStatuses] = useState<Record<string, AgentStatus>>({});
  // Track LLM errors: chatId → error message
  const [llmErrors, setLlmErrors] = useState<Record<string, string>>({});

  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());

  // ── Persist on change ────────────────────────────────────────
  useEffect(() => { save(CHATS_KEY, chats); }, [chats]);
  useEffect(() => { save(AGENTS_KEY, spawnedAgents); }, [spawnedAgents]);
  useEffect(() => {
    for (const [chatId, msgs] of Object.entries(messagesByChat)) {
      save(`${MESSAGES_PREFIX}${chatId}`, msgs);
    }
  }, [messagesByChat]);

  // ── Simulate agent coming "online" / "away" randomly ─────────
  useEffect(() => {
    const interval = setInterval(() => {
      setAgentStatuses((prev) => {
        const next = { ...prev };
        for (const chat of chats) {
          if (next[chat.id] === 'typing') continue; // Don't interrupt typing
          next[chat.id] = Math.random() > 0.3 ? 'online' : 'away';
        }
        return next;
      });
    }, 15000); // shuffle every 15s
    return () => clearInterval(interval);
  }, [chats]);

  // ── Create chat ──────────────────────────────────────────────
  const createChat = useCallback((): Chat => {
    const agent = spawnAgent();
    const chatId = uid();
    const now = Date.now();

    // Agent sends first message
    const greeting = agent.greetings[Math.floor(Math.random() * agent.greetings.length)]!;
    const firstMsg: Message = {
      id: uid(),
      chatId,
      sender: 'agent',
      text: greeting,
      timestamp: now,
    };

    const chat: Chat = {
      id: chatId,
      agentId: agent.id,
      createdAt: now,
      lastMessageText: greeting,
      lastMessageTimestamp: now,
      unread: true,
      pinned: false,
    };

    setSpawnedAgents((prev) => ({ ...prev, [agent.id]: agent }));
    setMessagesByChat((prev) => ({ ...prev, [chatId]: [firstMsg] }));
    setChats((prev) => [chat, ...prev]);
    setAgentStatuses((prev) => ({ ...prev, [chatId]: 'online' }));

    return chat;
  }, []);

  // ── Send message ─────────────────────────────────────────────
  const sendMessage = useCallback((chatId: string, text: string, replyToId?: string) => {
    const now = Date.now();
    const msg: Message = {
      id: uid(), chatId, sender: 'user', text, timestamp: now,
      status: 'sent',
      replyToId,
    };

    // Play send sound
    if (isSoundEnabled()) playMessageSent();

    // Add user message
    setMessagesByChat((prev) => ({
      ...prev,
      [chatId]: [...(prev[chatId] ?? []), msg],
    }));
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, lastMessageText: text, lastMessageTimestamp: now, unread: false } : c,
      ),
    );

    // Mark as delivered after a short delay
    setTimeout(() => {
      setMessagesByChat((prev) => ({
        ...prev,
        [chatId]: (prev[chatId] ?? []).map((m) =>
          m.id === msg.id ? { ...m, status: 'delivered' as const } : m,
        ),
      }));
    }, 300);

    // Find agent
    const chat = chats.find((c) => c.id === chatId);
    if (!chat) return;
    const agent = spawnedAgents[chat.agentId] ?? getAgentById(chat.agentId);
    if (!agent) return;

    // Clear any existing timer/abort for this chat
    const existing = timersRef.current.get(chatId);
    if (existing) clearTimeout(existing);
    const existingAbort = abortControllersRef.current.get(chatId);
    if (existingAbort) existingAbort.abort();

    // Clear previous errors
    setLlmErrors((prev) => {
      const next = { ...prev };
      delete next[chatId];
      return next;
    });

    // Show typing indicator
    setTypingChats((prev) => ({ ...prev, [chatId]: true }));
    setAgentStatuses((prev) => ({ ...prev, [chatId]: 'typing' }));

    // Mark user message as read when agent "sees" it
    setTimeout(() => {
      setMessagesByChat((prev) => ({
        ...prev,
        [chatId]: (prev[chatId] ?? []).map((m) =>
          m.id === msg.id ? { ...m, status: 'read' as const } : m,
        ),
      }));
    }, 800);

    if (hasApiKey()) {
      // ── LLM streaming reply ──────────────────────────────
      const replyId = uid();
      const abortController = new AbortController();
      abortControllersRef.current.set(chatId, abortController);

      // Add a small delay before starting to stream (feels more natural)
      const delay = 600 + Math.floor(Math.random() * 800);
      const timer = setTimeout(async () => {
        // Create placeholder message for streaming
        const replyTimestamp = Date.now();
        const replyMsg: Message = {
          id: replyId,
          chatId,
          sender: 'agent',
          text: '',
          timestamp: replyTimestamp,
          isStreaming: true,
        };

        setMessagesByChat((prev) => ({
          ...prev,
          [chatId]: [...(prev[chatId] ?? []), replyMsg],
        }));
        setTypingChats((prev) => ({ ...prev, [chatId]: false }));

        try {
          // Build history from current messages (without the streaming placeholder)
          const currentMsgs = messagesByChat[chatId] ?? [];
          const history: ChatMessage[] = [
            ...currentMsgs
              .filter((m) => !m.isStreaming)
              .map((m) => ({
                role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
                content: m.text,
              })),
            { role: 'user' as const, content: text },
          ];

          let accumulated = '';
          for await (const chunk of streamReply(agent, history, abortController.signal)) {
            accumulated += chunk;
            const currentText = accumulated;
            setMessagesByChat((prev) => ({
              ...prev,
              [chatId]: (prev[chatId] ?? []).map((m) =>
                m.id === replyId ? { ...m, text: currentText } : m,
              ),
            }));
          }

          // Finalize: remove streaming flag, update chat preview
          const finalText = accumulated || '...';
          if (isSoundEnabled()) playMessageReceived();
          setMessagesByChat((prev) => ({
            ...prev,
            [chatId]: (prev[chatId] ?? []).map((m) =>
              m.id === replyId ? { ...m, text: finalText, isStreaming: false } : m,
            ),
          }));
          setChats((prev) =>
            prev.map((c) =>
              c.id === chatId
                ? { ...c, lastMessageText: finalText, lastMessageTimestamp: Date.now(), unread: true }
                : c,
            ),
          );
        } catch (err) {
          if (abortController.signal.aborted) return;

          const errorMsg = err instanceof Error ? err.message : 'LLM request failed';
          setLlmErrors((prev) => ({ ...prev, [chatId]: errorMsg }));

          // Fall back to mock reply on error
          const fallbackText = generateReply(agent);
          setMessagesByChat((prev) => ({
            ...prev,
            [chatId]: (prev[chatId] ?? []).map((m) =>
              m.id === replyId ? { ...m, text: fallbackText, isStreaming: false } : m,
            ),
          }));
          setChats((prev) =>
            prev.map((c) =>
              c.id === chatId
                ? { ...c, lastMessageText: fallbackText, lastMessageTimestamp: Date.now(), unread: true }
                : c,
            ),
          );
        } finally {
          setAgentStatuses((prev) => ({ ...prev, [chatId]: 'online' }));
          abortControllersRef.current.delete(chatId);
        }
      }, delay);

      timersRef.current.set(chatId, timer);
    } else {
      // ── Mock reply fallback (no API key) ─────────────────
      const delay = replyDelay(agent);
      const timer = setTimeout(() => {
        const replyText = generateReply(agent);
        const replyTimestamp = Date.now();
        if (isSoundEnabled()) playMessageReceived();
        const reply: Message = {
          id: uid(),
          chatId,
          sender: 'agent',
          text: replyText,
          timestamp: replyTimestamp,
        };

        setMessagesByChat((prev) => ({
          ...prev,
          [chatId]: [...(prev[chatId] ?? []), reply],
        }));
        setChats((prev) =>
          prev.map((c) =>
            c.id === chatId
              ? { ...c, lastMessageText: replyText, lastMessageTimestamp: replyTimestamp, unread: true }
              : c,
          ),
        );
        setTypingChats((prev) => ({ ...prev, [chatId]: false }));
        setAgentStatuses((prev) => ({ ...prev, [chatId]: 'online' }));
        timersRef.current.delete(chatId);
      }, delay);

      timersRef.current.set(chatId, timer);
    }
  }, [chats, spawnedAgents, messagesByChat]);

  // ── Toggle pin ───────────────────────────────────────────────
  const togglePin = useCallback((chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, pinned: !c.pinned } : c)),
    );
  }, []);

  // ── Toggle reaction ──────────────────────────────────────────
  const toggleReaction = useCallback((chatId: string, messageId: string, reaction: MessageReaction) => {
    if (isSoundEnabled()) playReaction();
    setMessagesByChat((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] ?? []).map((m) =>
        m.id === messageId
          ? { ...m, reaction: m.reaction === reaction ? undefined : reaction }
          : m,
      ),
    }));
  }, []);

  // ── Delete chat ──────────────────────────────────────────────
  const deleteChat = useCallback((chatId: string) => {
    // Abort any in-flight LLM request
    const controller = abortControllersRef.current.get(chatId);
    if (controller) controller.abort();
    abortControllersRef.current.delete(chatId);

    setChats((prev) => prev.filter((c) => c.id !== chatId));
    setMessagesByChat((prev) => {
      const next = { ...prev };
      delete next[chatId];
      return next;
    });
    localStorage.removeItem(`${MESSAGES_PREFIX}${chatId}`);

    // Clear pending timer
    const timer = timersRef.current.get(chatId);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(chatId);
    }
  }, []);

  // ── Mark read ────────────────────────────────────────────────
  const markRead = useCallback((chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unread: false } : c)),
    );
  }, []);

  // ── Get agent for a chat ─────────────────────────────────────
  const getAgent = useCallback(
    (agentId: string): AgentPersonality | undefined =>
      spawnedAgents[agentId] ?? getAgentById(agentId),
    [spawnedAgents],
  );

  // ── Sorted chats (pinned first, then most recent) ───────────
  const sortedChats = [...chats].sort((a, b) => {
    // Pinned chats first
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    // Then by recency
    return b.lastMessageTimestamp - a.lastMessageTimestamp;
  });

  return {
    chats: sortedChats,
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
  };
}
