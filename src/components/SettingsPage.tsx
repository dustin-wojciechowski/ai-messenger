import { useState, useEffect } from 'react';
import {
  loadSettings,
  saveSettings,
  MODEL_PRESETS,
  type LLMSettings,
} from '../utils/llmSettings';
import { isSoundEnabled, setSoundEnabled } from '../utils/sounds';

interface SettingsPageProps {
  onBack: () => void;
  currentTheme: 'light' | 'dark' | 'system';
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void;
}

export default function SettingsPage({ onBack, currentTheme, onThemeChange }: SettingsPageProps) {
  const [settings, setSettings] = useState<LLMSettings>(loadSettings);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testError, setTestError] = useState('');

  // Save on any change
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  function update(patch: Partial<LLMSettings>) {
    setSettings((prev) => ({ ...prev, ...patch }));
    setSaved(false);
  }

  function handlePresetChange(modelId: string) {
    const preset = MODEL_PRESETS.find((p) => p.id === modelId);
    if (preset) {
      update({
        model: preset.id,
        provider: preset.provider,
        baseUrl: preset.baseUrl,
      });
    } else {
      update({ model: modelId });
    }
  }

  async function testConnection() {
    if (!settings.apiKey.trim()) {
      setTestStatus('error');
      setTestError('No API key entered');
      return;
    }

    setTestStatus('testing');
    setTestError('');

    try {
      if (settings.provider === 'anthropic') {
        const res = await fetch(`${settings.baseUrl}/v1/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': settings.apiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model: settings.model,
            messages: [{ role: 'user', content: 'Say "ok" and nothing else.' }],
            max_tokens: 10,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setTestStatus('success');
      } else {
        const res = await fetch(`${settings.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${settings.apiKey}`,
          },
          body: JSON.stringify({
            model: settings.model,
            messages: [{ role: 'user', content: 'Say "ok" and nothing else.' }],
            max_tokens: 10,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setTestStatus('success');
      }
    } catch (err) {
      setTestStatus('error');
      setTestError(err instanceof Error ? err.message : 'Connection failed');
    }
  }

  function handleSave() {
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3 px-3 py-2.5">
          <button
            onClick={onBack}
            className="p-1.5 -ml-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Back"
          >
            <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">Settings</h1>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* ── LLM Configuration ──────────────────────────── */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            AI Configuration
          </h2>
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
            {/* API Key */}
            <div className="p-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                API Key
              </label>
              <div className="flex gap-2">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={settings.apiKey}
                  onChange={(e) => update({ apiKey: e.target.value })}
                  placeholder="sk-..."
                  className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                />
                <button
                  onClick={() => setShowKey(!showKey)}
                  className="px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-xl text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  type="button"
                >
                  {showKey ? 'Hide' : 'Show'}
                </button>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">
                Without a key, agents use template-based replies.
              </p>
            </div>

            {/* Model */}
            <div className="p-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Model
              </label>
              <select
                value={settings.model}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="w-full bg-gray-100 dark:bg-gray-800 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500/30 appearance-none"
              >
                {MODEL_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.provider})
                  </option>
                ))}
              </select>
            </div>

            {/* Base URL */}
            <div className="p-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Base URL
              </label>
              <input
                type="text"
                value={settings.baseUrl}
                onChange={(e) => update({ baseUrl: e.target.value })}
                className="w-full bg-gray-100 dark:bg-gray-800 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
              />
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">
                Use a custom URL for Ollama, LiteLLM, or other proxies.
              </p>
            </div>

            {/* Temperature */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Temperature
                </label>
                <span className="text-sm font-mono text-gray-500 dark:text-gray-400">
                  {settings.temperature.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => update({ temperature: parseFloat(e.target.value) })}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mt-1">
                <span>Focused</span>
                <span>Creative</span>
              </div>
            </div>

            {/* Max Tokens */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Max Tokens
                </label>
                <span className="text-sm font-mono text-gray-500 dark:text-gray-400">
                  {settings.maxTokens}
                </span>
              </div>
              <input
                type="range"
                min="64"
                max="1024"
                step="32"
                value={settings.maxTokens}
                onChange={(e) => update({ maxTokens: parseInt(e.target.value, 10) })}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mt-1">
                <span>Short</span>
                <span>Long</span>
              </div>
            </div>

            {/* Test & Save buttons */}
            <div className="p-4 flex gap-2">
              <button
                onClick={testConnection}
                disabled={testStatus === 'testing'}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                {testStatus === 'testing' ? 'Testing...' :
                 testStatus === 'success' ? '✓ Connected' :
                 testStatus === 'error' ? '✗ Failed' :
                 'Test Connection'}
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-blue-500 text-white hover:bg-blue-600 transition-colors"
              >
                {saved ? '✓ Saved' : 'Save'}
              </button>
            </div>

            {testStatus === 'error' && testError && (
              <div className="px-4 pb-4">
                <p className="text-xs text-red-500 dark:text-red-400">{testError}</p>
              </div>
            )}
          </div>
        </section>

        {/* ── Appearance ─────────────────────────────────── */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Appearance
          </h2>
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden">
            <div className="p-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Theme
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'dark', 'system'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => onThemeChange(t)}
                    className={`py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      currentTheme === t
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {t === 'light' ? '☀️ Light' : t === 'dark' ? '🌙 Dark' : '⚙️ System'}
                  </button>
                ))}
              </div>
            </div>
            <div className="border-t border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Notification Sounds
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                  Play sounds for sent/received messages
                </p>
              </div>
              <button
                onClick={() => {
                  const next = !soundOn;
                  setSoundOn(next);
                  setSoundEnabled(next);
                }}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  soundOn ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                }`}
                aria-label="Toggle notification sounds"
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    soundOn ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* ── About ──────────────────────────────────────── */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            About
          </h2>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-bold">AI Messenger</span> v2.0
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              20 unique AI agents with Big Five personality system.
              {settings.apiKey ? ' LLM-powered replies active.' : ' Using template replies (no API key).'}
            </p>
          </div>
        </section>

        {/* ── Danger Zone ────────────────────────────────── */}
        <section>
          <h2 className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-3">
            Danger Zone
          </h2>
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden">
            <button
              onClick={() => {
                if (window.confirm('Delete all chats and data? This cannot be undone.')) {
                  localStorage.clear();
                  window.location.reload();
                }
              }}
              className="w-full p-4 text-left text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              Clear All Data
            </button>
          </div>
        </section>

        <div className="h-8" />
      </div>
    </div>
  );
}
