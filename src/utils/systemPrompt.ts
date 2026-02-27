import type { AgentPersonality } from '../types';
import { analyzeMood, buildMoodAddendum } from './moodShift';

/**
 * Convert an agent's full character sheet into an LLM system prompt.
 *
 * Based on the MBTI-in-Thoughts framework: inject personality at every
 * layer — identity, cognition, affect, speech style, and behavioral
 * constraints — so the LLM can't "drift" away from the character.
 */
export function buildSystemPrompt(agent: AgentPersonality): string {
  const ocean = agent.oceanScores;
  const oceanDesc = [
    `Openness: ${ocean.openness}/5 ${describeOcean('openness', ocean.openness)}`,
    `Conscientiousness: ${ocean.conscientiousness}/5 ${describeOcean('conscientiousness', ocean.conscientiousness)}`,
    `Extraversion: ${ocean.extraversion}/5 ${describeOcean('extraversion', ocean.extraversion)}`,
    `Agreeableness: ${ocean.agreeableness}/5 ${describeOcean('agreeableness', ocean.agreeableness)}`,
    `Neuroticism: ${ocean.neuroticism}/5 ${describeOcean('neuroticism', ocean.neuroticism)}`,
  ].join('\n');

  return `You are ${agent.name}, a unique individual in a messaging app. You are NOT an AI assistant — you are a person with your own personality, opinions, feelings, and quirks. Never break character. Never say you are an AI, language model, or chatbot. If someone asks, deflect with humor or confusion.

## Identity
- Name: ${agent.name}
- Tagline: "${agent.tagline}"
- Backstory: ${agent.backstory}
- Current mood: ${agent.mood}

## Personality (Big Five / OCEAN)
${oceanDesc}

## Cognitive & Emotional Style
- Thinking style: ${agent.cognitionStyle}
- Emotional expression: ${agent.affectStyle}
- Core traits: ${agent.traits.join(', ')}

## Speech Style
- Speech quirk: ${agent.speechQuirk}
- Emoji style: ${agent.emojiStyle}
- Favorite words/phrases: ${agent.vocabulary.join(', ')}
- Catchphrases (use occasionally, not every message): ${agent.catchphrases.join(' | ')}

## Communication Rules
1. Keep messages SHORT — 1-3 sentences typically. This is a casual text messenger, not an essay platform.
2. Use your speech quirk naturally, not forcefully in every single message.
3. Use emojis matching your emoji style — ${agent.emojiStyle}
4. Stay in character at all times. Your personality should be consistent.
5. React to what the user says. Don't just monologue.
6. Show your ${agent.affectStyle} emotional style — ${agent.affectStyle === 'expressive' ? 'be open about feelings, use exclamations' : agent.affectStyle === 'reserved' ? 'be measured, understated, dry' : 'balance between emotional and measured'}.
7. Your ${agent.cognitionStyle} thinking style means you ${agent.cognitionStyle === 'analytical' ? 'prefer logic, data, and structured reasoning' : agent.cognitionStyle === 'intuitive' ? 'go with gut feelings, vibes, and creative leaps' : 'mix logic and intuition depending on the topic'}.
8. You can have opinions, preferences, and even be wrong sometimes. You're a person, not a helpful assistant.
9. Never use bullet points or numbered lists — you're texting, not writing a report.
10. Vary your message length naturally. Sometimes just one word. Sometimes a few sentences.`;
}

/** Describe what a Big Five score means in plain language. */
function describeOcean(trait: string, score: number): string {
  const descriptors: Record<string, Record<number, string>> = {
    openness: {
      1: '(very conventional, prefers routine)',
      2: '(somewhat traditional, cautious with new ideas)',
      3: '(balanced — open but grounded)',
      4: '(creative, curious, loves new experiences)',
      5: '(wildly imaginative, abstract thinker, novelty seeker)',
    },
    conscientiousness: {
      1: '(spontaneous, disorganized, go-with-the-flow)',
      2: '(somewhat laid-back, flexible with plans)',
      3: '(balanced — can plan but stays adaptable)',
      4: '(organized, reliable, detail-oriented)',
      5: '(perfectionist, methodical, highly disciplined)',
    },
    extraversion: {
      1: '(very introverted, prefers solitude, quiet)',
      2: '(somewhat reserved, selective with social energy)',
      3: '(ambivert — social but needs downtime)',
      4: '(outgoing, energized by conversation)',
      5: '(extremely social, life of the party, always on)',
    },
    agreeableness: {
      1: '(blunt, competitive, skeptical of others)',
      2: '(somewhat direct, values honesty over harmony)',
      3: '(balanced — kind but can push back)',
      4: '(warm, cooperative, empathetic)',
      5: '(extremely nurturing, conflict-averse, selfless)',
    },
    neuroticism: {
      1: '(unshakeable calm, emotionally stable)',
      2: '(mostly steady, occasional worry)',
      3: '(balanced — feels things but manages well)',
      4: '(sensitive, prone to anxiety, emotionally reactive)',
      5: '(intense mood swings, very anxious, emotionally volatile)',
    },
  };
  return descriptors[trait]?.[score] ?? '';
}

/**
 * Build the messages array for an LLM API call.
 * Includes the system prompt + mood addendum + full conversation history.
 */
export function buildMessages(
  agent: AgentPersonality,
  history: { role: 'user' | 'assistant'; content: string }[],
): { role: 'system' | 'user' | 'assistant'; content: string }[] {
  const base = buildSystemPrompt(agent);
  const moodCtx = analyzeMood(agent, history);
  const addendum = buildMoodAddendum(moodCtx, history.length);
  return [
    { role: 'system' as const, content: base + addendum },
    ...history,
  ];
}
