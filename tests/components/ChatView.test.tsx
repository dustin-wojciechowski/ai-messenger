import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ChatView from '../../src/components/ChatView';
import type { Message, AgentPersonality } from '../../src/types';

const mockAgent: AgentPersonality = {
  id: 'marcus',
  name: 'Marcus',
  avatarSeed: 'marcus-champion',
  tagline: 'Already winning this conversation',
  oceanScores: { openness: 3, conscientiousness: 5, extraversion: 4, agreeableness: 1, neuroticism: 1 },
  cognitionStyle: 'analytical',
  affectStyle: 'reserved',
  traits: ['sarcastic', 'competitive'],
  backstory: 'Marcus was captain of every team.',
  mood: 'deadpan',
  catchphrases: ['...just saying.'],
  speechQuirk: 'Ends with just saying',
  emojiStyle: '🏆',
  vocabulary: ['objectively'],
  greetings: ['Hey. You\'re late.'],
  opinions: ['That\'s one way to look at it.'],
  signoffs: ['Scoreboard doesn\'t lie.'],
};

const mockMessages: Message[] = [
  { id: 'msg-1', chatId: 'chat-1', sender: 'agent', text: 'Hey. You\'re late. ...just saying.', timestamp: Date.now() - 60000 },
  { id: 'msg-2', chatId: 'chat-1', sender: 'user', text: 'Hello Marcus!', timestamp: Date.now() - 30000 },
  { id: 'msg-3', chatId: 'chat-1', sender: 'agent', text: 'That\'s one way to look at it.', timestamp: Date.now() },
];

const defaultViewProps = {
  agentStatus: 'online' as const,
  llmError: undefined as string | undefined,
  onReaction: vi.fn(),
};

describe('ChatView', () => {
  it('renders agent name in header', () => {
    render(
      <ChatView
        agent={mockAgent}
        messages={mockMessages}
        isTyping={false}
        onBack={vi.fn()}
        onSend={vi.fn()}
        {...defaultViewProps}
      />,
    );

    expect(screen.getByText('Marcus')).toBeInTheDocument();
  });

  it('renders all messages', () => {
    render(
      <ChatView
        agent={mockAgent}
        messages={mockMessages}
        isTyping={false}
        onBack={vi.fn()}
        onSend={vi.fn()}
        {...defaultViewProps}
      />,
    );

    expect(screen.getByText(/Hey\. You're late/)).toBeInTheDocument();
    expect(screen.getByText('Hello Marcus!')).toBeInTheDocument();
    expect(screen.getByText(/That's one way to look at it/)).toBeInTheDocument();
  });

  it('shows typing indicator when agent is typing', () => {
    render(
      <ChatView
        agent={mockAgent}
        messages={mockMessages}
        isTyping={true}
        onBack={vi.fn()}
        onSend={vi.fn()}
        {...defaultViewProps}
      />,
    );

    // Typing indicator has animated dots
    const dots = document.querySelectorAll('.animate-bounce');
    expect(dots.length).toBe(3);
  });

  it('calls onSend when user types and submits', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();

    render(
      <ChatView
        agent={mockAgent}
        messages={mockMessages}
        isTyping={false}
        onBack={vi.fn()}
        onSend={onSend}
        {...defaultViewProps}
      />,
    );

    const input = screen.getByPlaceholderText('Message...');
    await user.type(input, 'Hello there!');
    await user.type(input, '{Enter}');

    expect(onSend).toHaveBeenCalledWith('Hello there!', undefined);
  });

  it('does not send empty messages', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();

    render(
      <ChatView
        agent={mockAgent}
        messages={mockMessages}
        isTyping={false}
        onBack={vi.fn()}
        onSend={onSend}
        {...defaultViewProps}
      />,
    );

    const input = screen.getByPlaceholderText('Message...');
    await user.type(input, '   {Enter}');

    expect(onSend).not.toHaveBeenCalled();
  });

  it('shows LLM error banner when llmError is set', () => {
    render(
      <ChatView
        agent={mockAgent}
        messages={mockMessages}
        isTyping={false}
        onBack={vi.fn()}
        onSend={vi.fn()}
        onReaction={vi.fn()}
        llmError="API error 401: Unauthorized"
      />,
    );

    expect(screen.getByText(/API error 401/)).toBeInTheDocument();
  });

  it('calls onBack when back button is clicked', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();

    render(
      <ChatView
        agent={mockAgent}
        messages={mockMessages}
        isTyping={false}
        onBack={onBack}
        onSend={vi.fn()}
        {...defaultViewProps}
      />,
    );

    await user.click(screen.getByLabelText('Back to chat list'));
    expect(onBack).toHaveBeenCalled();
  });
});
