import { describe, it, expect, beforeEach } from 'vitest';
import { loadSettings, saveSettings, hasApiKey, type LLMSettings } from '../../src/utils/llmSettings';

describe('llmSettings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns defaults when no settings are stored', () => {
    const settings = loadSettings();
    expect(settings.apiKey).toBe('');
    expect(settings.model).toBe('gpt-4o-mini');
    expect(settings.provider).toBe('openai');
    expect(settings.temperature).toBe(0.9);
    expect(settings.maxTokens).toBe(256);
  });

  it('round-trips settings through save/load', () => {
    const custom: LLMSettings = {
      apiKey: 'sk-test-123',
      model: 'gpt-4o',
      baseUrl: 'https://api.openai.com/v1',
      provider: 'openai',
      maxTokens: 512,
      temperature: 0.7,
    };
    saveSettings(custom);
    const loaded = loadSettings();
    expect(loaded).toEqual(custom);
  });

  it('hasApiKey returns false with empty key', () => {
    expect(hasApiKey()).toBe(false);
  });

  it('hasApiKey returns true with a populated key', () => {
    saveSettings({
      ...loadSettings(),
      apiKey: 'sk-test-123',
    });
    expect(hasApiKey()).toBe(true);
  });

  it('merges partial stored settings with defaults', () => {
    localStorage.setItem('aim_llm_settings', JSON.stringify({ apiKey: 'sk-x' }));
    const settings = loadSettings();
    expect(settings.apiKey).toBe('sk-x');
    expect(settings.model).toBe('gpt-4o-mini'); // default filled in
  });
});
