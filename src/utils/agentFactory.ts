import agents from '../data/agents';
import type { AgentPersonality } from '../types';

const STORAGE_KEY = 'aim_used_agents';

function getUsedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function saveUsedIds(ids: string[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

/**
 * Pick a random agent that hasn't been used yet.
 * When all 20 are exhausted the pool resets.
 */
export function spawnAgent(): AgentPersonality {
  let used = getUsedIds();

  // Reset pool if all agents have been used
  if (used.length >= agents.length) {
    used = [];
    saveUsedIds(used);
  }

  const available = agents.filter((a) => !used.includes(a.id));
  const pick = available[Math.floor(Math.random() * available.length)]!;

  used.push(pick.id);
  saveUsedIds(used);

  return pick;
}

/** Look up an agent by ID (always succeeds for valid IDs). */
export function getAgentById(id: string): AgentPersonality | undefined {
  return agents.find((a) => a.id === id);
}

/** Number of agents still available before pool reset. */
export function remainingAgents(): number {
  const used = getUsedIds();
  return Math.max(0, agents.length - used.length);
}

/** Reset the used-agent pool (testing / debug). */
export function resetAgentPool(): void {
  localStorage.removeItem(STORAGE_KEY);
}
