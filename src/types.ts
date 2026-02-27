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
export interface Message {
  id: string;
  chatId: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: number;
}

// ── Chats ────────────────────────────────────────────────────────
export interface Chat {
  id: string;
  agentId: string;
  createdAt: number;
  lastMessageText: string;
  lastMessageTimestamp: number;
  unread: boolean;
}

// ── App State ────────────────────────────────────────────────────
export interface AppState {
  chats: Chat[];
  messagesByChat: Record<string, Message[]>;
  usedAgentIds: string[];
}
