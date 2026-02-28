// ── Agent Personality ─────────────────────────────────────────────
export interface OceanScores {
  openness: number;        // 1-5
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
}

export type CognitionStyle = 'analytical' | 'intuitive' | 'balanced';
export type AffectStyle = 'expressive' | 'reserved' | 'moderate';

export interface AgentPersonality {
  id: string;
  name: string;
  avatarSeed: string;
  tagline: string;

  oceanScores: OceanScores;
  cognitionStyle: CognitionStyle;
  affectStyle: AffectStyle;

  traits: string[];
  backstory: string;
  mood: string;
  catchphrases: string[];
  speechQuirk: string;
  emojiStyle: string;
  vocabulary: string[];

  greetings: string[];
  opinions: string[];
  signoffs: string[];
}

// ── Messages ─────────────────────────────────────────────────────
export type MessageReaction = '❤️' | '👍' | '👎' | '😂' | '😮' | '😢';

export interface Message {
  id: string;
  chatId: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: number;
  /** Read receipt status for user messages */
  status?: 'sent' | 'delivered' | 'read';
  /** Emoji reaction on this message */
  reaction?: MessageReaction;
  /** ID of message being replied to */
  replyToId?: string;
  /** Whether this message is currently being streamed from LLM */
  isStreaming?: boolean;
}

// ── Chats ────────────────────────────────────────────────────────
export type AgentStatus = 'online' | 'away' | 'typing';

export interface Chat {
  id: string;
  agentId: string;
  createdAt: number;
  lastMessageText: string;
  lastMessageTimestamp: number;
  unread: boolean;
  pinned?: boolean;
}

// ── App State ────────────────────────────────────────────────────
export interface AppState {
  chats: Chat[];
  messagesByChat: Record<string, Message[]>;
  usedAgentIds: string[];
}
