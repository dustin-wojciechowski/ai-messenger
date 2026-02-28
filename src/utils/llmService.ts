import { loadSettings } from './llmSettings';
import { buildMessages } from './systemPrompt';
import type { AgentPersonality } from '../types';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Call the LLM API with streaming.
 * Returns an async generator that yields text chunks.
 *
 * Supports OpenAI-compatible and Anthropic APIs.
 */
export async function* streamReply(
  agent: AgentPersonality,
  history: ChatMessage[],
  signal?: AbortSignal,
): AsyncGenerator<string, void, unknown> {
  const settings = loadSettings();
  
  if (!settings.apiKey) {
    throw new Error('No API key configured. Go to Settings to add one.');
  }

  if (settings.provider === 'anthropic') {
    yield* streamAnthropic(agent, history, settings, signal);
  } else {
    yield* streamOpenAI(agent, history, settings, signal);
  }
}

/**
 * Non-streaming fallback — returns the full reply at once.
 */
export async function getReply(
  agent: AgentPersonality,
  history: ChatMessage[],
): Promise<string> {
  let result = '';
  for await (const chunk of streamReply(agent, history)) {
    result += chunk;
  }
  return result;
}

// ── OpenAI-compatible streaming ───────────────────────────────
async function* streamOpenAI(
  agent: AgentPersonality,
  history: ChatMessage[],
  settings: ReturnType<typeof loadSettings>,
  signal?: AbortSignal,
): AsyncGenerator<string, void, unknown> {
  const messages = buildMessages(agent, history);

  const res = await fetch(`${settings.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      messages,
      max_tokens: settings.maxTokens,
      temperature: settings.temperature,
      stream: true,
    }),
    signal,
  });

  if (!res.ok) {
    const err = await res.text().catch(() => 'Unknown error');
    throw new Error(`API error ${res.status}: ${err}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;
      const data = trimmed.slice(6);
      if (data === '[DONE]') return;

      try {
        const parsed = JSON.parse(data) as {
          choices?: { delta?: { content?: string } }[];
        };
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) yield content;
      } catch {
        // Skip malformed JSON chunks
      }
    }
  }
}

// ── Anthropic Messages API streaming ──────────────────────────
async function* streamAnthropic(
  agent: AgentPersonality,
  history: ChatMessage[],
  settings: ReturnType<typeof loadSettings>,
  signal?: AbortSignal,
): AsyncGenerator<string, void, unknown> {
  const messages = buildMessages(agent, history);
  const systemMsg = messages[0]!.content;
  const chatMessages = messages.slice(1).map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }));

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
      system: systemMsg,
      messages: chatMessages,
      max_tokens: settings.maxTokens,
      temperature: settings.temperature,
      stream: true,
    }),
    signal,
  });

  if (!res.ok) {
    const err = await res.text().catch(() => 'Unknown error');
    throw new Error(`Anthropic API error ${res.status}: ${err}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;
      const data = trimmed.slice(6);

      try {
        const parsed = JSON.parse(data) as {
          type?: string;
          delta?: { type?: string; text?: string };
        };
        if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
          yield parsed.delta.text;
        }
      } catch {
        // Skip malformed chunks
      }
    }
  }
}
