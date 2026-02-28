import type { AgentPersonality } from '../types';

/**
 * Mood shift engine — analyzes conversation history and suggests
 * dynamic mood adjustments for the agent's system prompt.
 *
 * The mood evolves based on:
 * 1. Conversation length (agents warm up over time)
 * 2. User sentiment signals (positive/negative keywords)
 * 3. Agent personality traits (neuroticism, agreeableness affect reactivity)
 */

const POSITIVE_SIGNALS = /\b(thanks?|thank you|love|great|awesome|haha|lol|lmao|amazing|cool|nice|wow|❤️|😊|🥰|💕|good|happy|funny|hilarious|brilliant|perfect)\b/i;
const NEGATIVE_SIGNALS = /\b(hate|angry|annoyed|frustrated|upset|sad|terrible|awful|worst|boring|stupid|ugh|🙄|😡|😤|whatever|leave me alone|shut up|stop|don't talk)\b/i;
const QUESTION_SIGNALS = /\?|tell me|what do you think|how do you feel|explain/i;

export interface MoodContext {
  /** Current inferred mood description */
  mood: string;
  /** Energy level 1-5 (affects message length / exclamation intensity) */
  energy: number;
  /** Openness to user 1-5 (affects vulnerability / depth of sharing) */
  warmth: number;
}

/**
 * Analyze conversation history and return a mood context
 * that should be injected into the system prompt.
 */
export function analyzeMood(
  agent: AgentPersonality,
  history: { role: 'user' | 'assistant'; content: string }[],
): MoodContext {
  const messageCount = history.length;
  const userMessages = history.filter((m) => m.role === 'user');
  const recentUser = userMessages.slice(-3).map((m) => m.content).join(' ');

  // Baseline from agent personality
  let energy = Math.round(agent.oceanScores.extraversion * 0.8 + 1);
  let warmth = Math.round(agent.oceanScores.agreeableness * 0.8 + 1);

  // Warm-up effect: agents open up over conversation length
  if (messageCount > 6) warmth = Math.min(5, warmth + 1);
  if (messageCount > 14) energy = Math.min(5, energy + 1);

  // Sentiment shifts from recent user messages
  const positiveHits = (recentUser.match(POSITIVE_SIGNALS) || []).length;
  const negativeHits = (recentUser.match(NEGATIVE_SIGNALS) || []).length;

  if (positiveHits > negativeHits) {
    energy = Math.min(5, energy + 1);
    warmth = Math.min(5, warmth + 1);
  } else if (negativeHits > positiveHits) {
    // High neuroticism agents get more reactive
    const reactivity = agent.oceanScores.neuroticism >= 4 ? 2 : 1;
    energy = Math.max(1, energy - reactivity);
    warmth = Math.max(1, warmth - 1);
  }

  // Questions increase engagement energy
  if (QUESTION_SIGNALS.test(recentUser)) {
    energy = Math.min(5, energy + 1);
  }

  const mood = inferMoodLabel(energy, warmth, agent);
  return { mood, energy, warmth };
}

function inferMoodLabel(energy: number, warmth: number, agent: AgentPersonality): string {
  if (energy >= 4 && warmth >= 4) return 'excited and affectionate';
  if (energy >= 4 && warmth <= 2) return 'hyper but guarded';
  if (energy <= 2 && warmth >= 4) return 'calm and tender';
  if (energy <= 2 && warmth <= 2) {
    return agent.oceanScores.neuroticism >= 4
      ? 'withdrawn and anxious'
      : 'quiet and distant';
  }
  if (energy >= 4) return 'energized';
  if (warmth >= 4) return 'warm and open';
  if (energy <= 2) return 'mellow';
  if (warmth <= 2) return 'reserved';
  return agent.mood; // fallback to base mood
}

/**
 * Build a dynamic mood addendum for the system prompt.
 */
export function buildMoodAddendum(ctx: MoodContext, messageCount: number): string {
  const lines: string[] = [
    `\n## Current Dynamic Mood (conversation turn ${messageCount})`,
    `- Mood right now: ${ctx.mood}`,
    `- Energy level: ${ctx.energy}/5${ctx.energy >= 4 ? ' — be enthusiastic, maybe use more exclamations' : ctx.energy <= 2 ? ' — keep it chill, shorter messages' : ''}`,
    `- Warmth toward user: ${ctx.warmth}/5${ctx.warmth >= 4 ? ' — you feel comfortable sharing more, be open' : ctx.warmth <= 2 ? ' — keep some emotional distance' : ''}`,
  ];

  if (messageCount <= 2) {
    lines.push('- This is the start of the conversation. Be natural but not overly familiar yet.');
  } else if (messageCount > 10) {
    lines.push('- You\'ve been chatting for a while. You can reference earlier topics or show that you remember what was said.');
  }

  return lines.join('\n');
}
