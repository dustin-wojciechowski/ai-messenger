// ── Settings store (localStorage) ─────────────────────────────

export interface LLMSettings {
  apiKey: string;
  model: string;
  baseUrl: string;
  provider: 'openai' | 'anthropic' | 'custom';
  maxTokens: number;
  temperature: number;
}

const SETTINGS_KEY = 'aim_llm_settings';

const DEFAULTS: LLMSettings = {
  apiKey: '',
  model: 'gpt-4o-mini',
  baseUrl: 'https://api.openai.com/v1',
  provider: 'openai',
  maxTokens: 256,
  temperature: 0.9,
};

export function loadSettings(): LLMSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) } as LLMSettings;
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings: LLMSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function hasApiKey(): boolean {
  return loadSettings().apiKey.trim().length > 0;
}

// ── Model presets ─────────────────────────────────────────────

export interface ModelPreset {
  id: string;
  name: string;
  provider: 'openai' | 'anthropic' | 'custom';
  baseUrl: string;
}

export const MODEL_PRESETS: ModelPreset[] = [
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', baseUrl: 'https://api.openai.com/v1' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai', baseUrl: 'https://api.openai.com/v1' },
  { id: 'gpt-4.1-mini', name: 'GPT-4.1 Mini', provider: 'openai', baseUrl: 'https://api.openai.com/v1' },
  { id: 'gpt-4.1-nano', name: 'GPT-4.1 Nano', provider: 'openai', baseUrl: 'https://api.openai.com/v1' },
  { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', provider: 'anthropic', baseUrl: 'https://api.anthropic.com' },
  { id: 'claude-haiku-4-20250514', name: 'Claude Haiku 4', provider: 'anthropic', baseUrl: 'https://api.anthropic.com' },
];
