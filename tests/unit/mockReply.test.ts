import { describe, it, expect } from 'vitest';
import { generateReply, replyDelay } from '../../src/utils/mockReply';
import agents from '../../src/data/agents';

describe('mockReply', () => {
  it('generates a non-empty reply for every agent', () => {
    for (const agent of agents) {
      const reply = generateReply(agent);
      expect(reply).toBeTruthy();
      expect(typeof reply).toBe('string');
      expect(reply.length).toBeGreaterThan(0);
    }
  });

  it('reply contains text from the agent\'s content pools', () => {
    const agent = agents.find((a) => a.id === 'luna')!;
    // Run many times — at least one should contain a known phrase fragment
    const replies = Array.from({ length: 50 }, () => generateReply(agent));
    const allText = replies.join(' ');

    // Luna should reference at least one of her known phrases
    const knownFragments = [
      ...agent.greetings,
      ...agent.opinions,
      ...agent.signoffs,
      ...agent.vocabulary,
    ];
    const found = knownFragments.some((frag) => allText.includes(frag));
    expect(found).toBe(true);
  });

  it('replyDelay returns a value between 1000 and 3000 without agent', () => {
    for (let i = 0; i < 100; i++) {
      const delay = replyDelay();
      expect(delay).toBeGreaterThanOrEqual(1000);
      expect(delay).toBeLessThanOrEqual(3000);
    }
  });

  it('replyDelay varies by agent extraversion', () => {
    const highE = agents.find((a) => a.oceanScores.extraversion >= 4)!;
    const lowE = agents.find((a) => a.oceanScores.extraversion <= 2)!;

    const highDelays = Array.from({ length: 50 }, () => replyDelay(highE));
    const lowDelays = Array.from({ length: 50 }, () => replyDelay(lowE));

    const avgHigh = highDelays.reduce((a, b) => a + b, 0) / highDelays.length;
    const avgLow = lowDelays.reduce((a, b) => a + b, 0) / lowDelays.length;

    // High extraversion agents should type faster on average
    expect(avgHigh).toBeLessThan(avgLow);
  });
});
