import { describe, it, expect } from 'vitest';
import { analyzeMood, buildMoodAddendum } from '../../src/utils/moodShift';
import type { AgentPersonality } from '../../src/types';

const baseAgent: AgentPersonality = {
  id: 'test-agent',
  name: 'Test',
  tagline: 'test',
  avatar: '🤖',
  backstory: 'A test agent',
  mood: 'neutral',
  traits: ['curious'],
  oceanScores: { openness: 3, conscientiousness: 3, extraversion: 3, agreeableness: 3, neuroticism: 3 },
  cognitionStyle: 'balanced',
  affectStyle: 'balanced',
  speechQuirk: 'none',
  emojiStyle: 'moderate',
  vocabulary: ['cool'],
  catchphrases: ['nice'],
  topicAffinities: ['general'],
};

describe('analyzeMood', () => {
  it('returns baseline mood for empty history', () => {
    const ctx = analyzeMood(baseAgent, []);
    expect(ctx.energy).toBeGreaterThanOrEqual(1);
    expect(ctx.warmth).toBeGreaterThanOrEqual(1);
    expect(ctx.mood).toBeTruthy();
  });

  it('increases warmth after many messages (warm-up effect)', () => {
    const short = [
      { role: 'user' as const, content: 'hi' },
      { role: 'assistant' as const, content: 'hello' },
    ];
    const long = Array.from({ length: 8 }, (_, i) => ({
      role: (i % 2 === 0 ? 'user' : 'assistant') as 'user' | 'assistant',
      content: 'message ' + i,
    }));

    const shortCtx = analyzeMood(baseAgent, short);
    const longCtx = analyzeMood(baseAgent, long);
    expect(longCtx.warmth).toBeGreaterThanOrEqual(shortCtx.warmth);
  });

  it('responds positively to positive user signals', () => {
    const neutral = [{ role: 'user' as const, content: 'okay' }];
    const happy = [{ role: 'user' as const, content: 'haha awesome love it!' }];

    const neutralCtx = analyzeMood(baseAgent, neutral);
    const happyCtx = analyzeMood(baseAgent, happy);
    expect(happyCtx.energy).toBeGreaterThanOrEqual(neutralCtx.energy);
  });

  it('responds to negative user signals', () => {
    const neutral = [{ role: 'user' as const, content: 'okay' }];
    const angry = [{ role: 'user' as const, content: 'I hate this, terrible, awful' }];

    const neutralCtx = analyzeMood(baseAgent, neutral);
    const angryCtx = analyzeMood(baseAgent, angry);
    expect(angryCtx.warmth).toBeLessThanOrEqual(neutralCtx.warmth);
  });

  it('high neuroticism agents react more strongly to negative signals', () => {
    const neurotic = { ...baseAgent, oceanScores: { ...baseAgent.oceanScores, neuroticism: 5 } };
    const stable = { ...baseAgent, oceanScores: { ...baseAgent.oceanScores, neuroticism: 1 } };

    const msgs = [{ role: 'user' as const, content: 'I hate everything, leave me alone' }];
    const neuroticCtx = analyzeMood(neurotic, msgs);
    const stableCtx = analyzeMood(stable, msgs);
    expect(neuroticCtx.energy).toBeLessThanOrEqual(stableCtx.energy);
  });
});

describe('buildMoodAddendum', () => {
  it('includes conversation start hint for early messages', () => {
    const addendum = buildMoodAddendum({ mood: 'neutral', energy: 3, warmth: 3 }, 1);
    expect(addendum).toContain('start of the conversation');
  });

  it('includes long conversation hint for many messages', () => {
    const addendum = buildMoodAddendum({ mood: 'warm and open', energy: 4, warmth: 4 }, 12);
    expect(addendum).toContain('chatting for a while');
  });

  it('includes energy and warmth descriptions', () => {
    const addendum = buildMoodAddendum({ mood: 'excited', energy: 5, warmth: 5 }, 5);
    expect(addendum).toContain('Energy level: 5/5');
    expect(addendum).toContain('Warmth toward user: 5/5');
  });
});
