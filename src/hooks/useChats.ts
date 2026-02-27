import { useState, useCallback, useRef, useEffect } from 'react';
import type { Chat, Message, AgentPersonality } from '../types';
import { spawnAgent, getAgentById } from '../utils/agentFactory';
import { generateReply, replyDelay } from '../utils/mockReply';
import { uid } from '../utils/time';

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
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // ── Persist on change ────────────────────────────────────────
  useEffect(() => { save(CHATS_KEY, chats); }, [chats]);
  useEffect(() => { save(AGENTS_KEY, spawnedAgents); }, [spawnedAgents]);
  useEffect(() => {
    for (const [chatId, msgs] of Object.entries(messagesByChat)) {
      save(`${MESSAGES_PREFIX}${chatId}`, msgs);
    }
  }, [messagesByChat]);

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
    };

    setSpawnedAgents((prev) => ({ ...prev, [agent.id]: agent }));
    setMessagesByChat((prev) => ({ ...prev, [chatId]: [firstMsg] }));
    setChats((prev) => [chat, ...prev]);

    return chat;
  }, []);

  // ── Send message ─────────────────────────────────────────────
  const sendMessage = useCallback((chatId: string, text: string) => {
    const now = Date.now();
    const msg: Message = { id: uid(), chatId, sender: 'user', text, timestamp: now };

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

    // Schedule agent reply
    const chat = chats.find((c) => c.id === chatId);
    if (!chat) return;

    const agent = spawnedAgents[chat.agentId] ?? getAgentById(chat.agentId);
    if (!agent) return;

    // Show typing indicator
    setTypingChats((prev) => ({ ...prev, [chatId]: true }));

    // Clear any existing timer for this chat
    const existing = timersRef.current.get(chatId);
    if (existing) clearTimeout(existing);

    const delay = replyDelay();
    const timer = setTimeout(() => {
      const replyText = generateReply(agent);
      const replyTimestamp = Date.now();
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
      timersRef.current.delete(chatId);
    }, delay);

    timersRef.current.set(chatId, timer);
  }, [chats, spawnedAgents]);

  // ── Delete chat ──────────────────────────────────────────────
  const deleteChat = useCallback((chatId: string) => {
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

  // ── Sorted chats (most recent first) ────────────────────────
  const sortedChats = [...chats].sort(
    (a, b) => b.lastMessageTimestamp - a.lastMessageTimestamp,
  );

  return {
    chats: sortedChats,
    messagesByChat,
    typingChats,
    createChat,
    sendMessage,
    deleteChat,
    markRead,
    getAgent,
  };
}
