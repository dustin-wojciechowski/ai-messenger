import { describe, it, expect, beforeEach } from 'vitest';
import { spawnAgent, getAgentById, remainingAgents, resetAgentPool } from '../../src/utils/agentFactory';

beforeEach(() => {
  localStorage.clear();
  resetAgentPool();
});

describe('agentFactory', () => {
  it('spawns an agent with a valid ID and name', () => {
    const agent = spawnAgent();
    expect(agent.id).toBeTruthy();
    expect(agent.name).toBeTruthy();
    expect(agent.greetings.length).toBeGreaterThan(0);
  });

  it('does not spawn duplicate agents until pool is exhausted', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 20; i++) {
      const agent = spawnAgent();
      expect(ids.has(agent.id)).toBe(false);
      ids.add(agent.id);
    }
    expect(ids.size).toBe(20);
  });

  it('resets the pool after all 20 agents are used', () => {
    // Use all 20
    for (let i = 0; i < 20; i++) spawnAgent();
    expect(remainingAgents()).toBe(0);

    // 21st agent should succeed (pool reset)
    const agent = spawnAgent();
    expect(agent.id).toBeTruthy();
    expect(remainingAgents()).toBe(19);
  });

  it('decrements remaining agents on each spawn', () => {
    expect(remainingAgents()).toBe(20);
    spawnAgent();
    expect(remainingAgents()).toBe(19);
    spawnAgent();
    expect(remainingAgents()).toBe(18);
  });

  it('looks up agents by ID', () => {
    const agent = spawnAgent();
    const found = getAgentById(agent.id);
    expect(found).toBeDefined();
    expect(found!.name).toBe(agent.name);
  });

  it('returns undefined for unknown IDs', () => {
    expect(getAgentById('nonexistent-agent')).toBeUndefined();
  });

  it('resets the pool manually', () => {
    spawnAgent();
    spawnAgent();
    expect(remainingAgents()).toBe(18);
    resetAgentPool();
    expect(remainingAgents()).toBe(20);
  });
});
