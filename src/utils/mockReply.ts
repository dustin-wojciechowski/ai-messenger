import type { AgentPersonality } from '../types';

/** Pick a random element from an array. */
function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

/**
 * Apply the agent's speech quirk as a lightweight post-process.
 * V1 keeps it simple — append catchphrase flavoring and emojis
 * rather than full regex transforms.
 */
function applyQuirk(text: string, agent: AgentPersonality): string {
  // Sprinkle in a vocabulary word occasionally
  if (Math.random() < 0.3 && agent.vocabulary.length > 0) {
    const word = pick(agent.vocabulary);
    // Prepend a vocabulary word as a filler/interjection
    return `${word}... ${text}`;
  }
  return text;
}

/**
 * Generate a mock reply for the given agent.
 *
 * Template: {greeting} {opinion} {signoff}
 *
 * Not every reply includes all three parts — short replies
 * sometimes skip the greeting or signoff to feel natural.
 */
export function generateReply(agent: AgentPersonality): string {
  const roll = Math.random();

  // ~30 % chance of a short reply (opinion only)
  if (roll < 0.3) {
    return applyQuirk(pick(agent.opinions), agent);
  }

  // ~30 % chance of greeting + opinion
  if (roll < 0.6) {
    return applyQuirk(`${pick(agent.greetings)} ${pick(agent.opinions)}`, agent);
  }

  // ~20 % chance of opinion + signoff
  if (roll < 0.8) {
    return applyQuirk(`${pick(agent.opinions)} ${pick(agent.signoffs)}`, agent);
  }

  // ~20 % chance of full template
  return applyQuirk(
    `${pick(agent.greetings)} ${pick(agent.opinions)} ${pick(agent.signoffs)}`,
    agent,
  );
}

/**
 * Return a random delay in ms for the typing indicator.
 * Agent personality affects typing speed:
 * - High extraversion (4-5) → fast typer (800-1800ms)
 * - Medium extraversion (3)  → normal (1000-2500ms)
 * - Low extraversion (1-2)   → slow, thoughtful (1500-3500ms)
 * - High neuroticism adds variability (sometimes instant, sometimes long pause)
 */
export function replyDelay(agent?: AgentPersonality): number {
  if (!agent) return 1000 + Math.floor(Math.random() * 2000);

  const e = agent.oceanScores.extraversion;
  const n = agent.oceanScores.neuroticism;

  let base: number;
  let range: number;

  if (e >= 4) {
    base = 800;
    range = 1000;
  } else if (e >= 3) {
    base = 1000;
    range = 1500;
  } else {
    base = 1500;
    range = 2000;
  }

  // High neuroticism adds chaos — sometimes super fast, sometimes extra pause
  if (n >= 4 && Math.random() < 0.3) {
    return Math.random() < 0.5 ? 400 : base + range + 1000;
  }

  return base + Math.floor(Math.random() * range);
}
