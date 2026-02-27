import { describe, it, expect } from 'vitest';
import { buildSystemPrompt, buildMessages } from '../../src/utils/systemPrompt';
import agents from '../../src/data/agents';

describe('systemPrompt', () => {
  it('generates a non-empty system prompt for every agent', () => {
    for (const agent of agents) {
      const prompt = buildSystemPrompt(agent);
      expect(prompt).toBeTruthy();
      expect(prompt.length).toBeGreaterThan(200);
    }
  });

  it('includes agent name and backstory in the prompt', () => {
    const luna = agents.find((a) => a.id === 'luna')!;
    const prompt = buildSystemPrompt(luna);
    expect(prompt).toContain('Luna');
    expect(prompt).toContain('lighthouse');
    expect(prompt).toContain('stardust');
  });

  it('includes OCEAN scores in the prompt', () => {
    const marcus = agents.find((a) => a.id === 'marcus')!;
    const prompt = buildSystemPrompt(marcus);
    expect(prompt).toContain('Openness: 3/5');
    expect(prompt).toContain('Conscientiousness: 5/5');
    expect(prompt).toContain('Extraversion: 4/5');
  });

  it('includes speech quirk and emoji style', () => {
    const luna = agents.find((a) => a.id === 'luna')!;
    const prompt = buildSystemPrompt(luna);
    expect(prompt).toContain(luna.speechQuirk);
    expect(prompt).toContain(luna.emojiStyle);
  });

  it('includes communication rules', () => {
    const agent = agents[0]!;
    const prompt = buildSystemPrompt(agent);
    expect(prompt).toContain('Keep messages SHORT');
    expect(prompt).toContain('Never break character');
  });

  it('buildMessages prepends system prompt to history', () => {
    const agent = agents[0]!;
    const history = [
      { role: 'user' as const, content: 'Hello' },
      { role: 'assistant' as const, content: 'Hi there' },
    ];
    const messages = buildMessages(agent, history);
    expect(messages[0]!.role).toBe('system');
    expect(messages[1]!.role).toBe('user');
    expect(messages[2]!.role).toBe('assistant');
    expect(messages).toHaveLength(3);
  });
});
