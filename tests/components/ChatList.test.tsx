import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ChatList from '../../src/components/ChatList';
import type { Chat, AgentPersonality } from '../../src/types';

const mockAgent: AgentPersonality = {
  id: 'luna',
  name: 'Luna',
  avatarSeed: 'luna-moonchild',
  tagline: 'Dreaming with her eyes open',
  oceanScores: { openness: 5, conscientiousness: 2, extraversion: 3, agreeableness: 4, neuroticism: 3 },
  cognitionStyle: 'intuitive',
  affectStyle: 'expressive',
  traits: ['philosophical', 'dreamy'],
  backstory: 'Luna grew up in a lighthouse.',
  mood: 'wistful',
  catchphrases: ['The moon remembers.'],
  speechQuirk: 'References the moon',
  emojiStyle: '🌙✨',
  vocabulary: ['stardust'],
  greetings: ['Hello, stargazer.'],
  opinions: ['The stars are beautiful.'],
  signoffs: ['Stay luminous.'],
};

const mockChat: Chat = {
  id: 'chat-1',
  agentId: 'luna',
  createdAt: Date.now(),
  lastMessageText: 'The moon remembers.',
  lastMessageTimestamp: Date.now(),
  unread: true,
};

const defaultListProps = {
  agentStatuses: {} as Record<string, 'online' | 'away' | 'typing'>,
  onTogglePin: vi.fn(),
  onOpenSettings: vi.fn(),
};

describe('ChatList', () => {
  it('shows empty state when no chats exist', () => {
    const onCreateChat = vi.fn();
    render(
      <ChatList
        chats={[]}
        getAgent={() => undefined}
        onOpenChat={vi.fn()}
        onCreateChat={onCreateChat}
        onDeleteChat={vi.fn()}
        {...defaultListProps}
      />,
    );

    expect(screen.getByText('No conversations yet')).toBeInTheDocument();
    expect(screen.getByText('Start your first chat')).toBeInTheDocument();
  });

  it('renders chat rows with agent name and last message', () => {
    render(
      <ChatList
        chats={[mockChat]}
        getAgent={() => mockAgent}
        onOpenChat={vi.fn()}
        onCreateChat={vi.fn()}
        onDeleteChat={vi.fn()}
        {...defaultListProps}
      />,
    );

    expect(screen.getByText('Luna')).toBeInTheDocument();
    expect(screen.getByText('The moon remembers.')).toBeInTheDocument();
  });

  it('calls onOpenChat when a chat row is clicked', async () => {
    const user = userEvent.setup();
    const onOpenChat = vi.fn();

    render(
      <ChatList
        chats={[mockChat]}
        getAgent={() => mockAgent}
        onOpenChat={onOpenChat}
        onCreateChat={vi.fn()}
        onDeleteChat={vi.fn()}
        {...defaultListProps}
      />,
    );

    await user.click(screen.getByText('Luna'));
    expect(onOpenChat).toHaveBeenCalledWith('chat-1');
  });

  it('filters chats by search query', async () => {
    const user = userEvent.setup();

    render(
      <ChatList
        chats={[mockChat]}
        getAgent={() => mockAgent}
        onOpenChat={vi.fn()}
        onCreateChat={vi.fn()}
        onDeleteChat={vi.fn()}
        {...defaultListProps}
      />,
    );

    const searchInput = screen.getByPlaceholderText('Search conversations...');
    await user.type(searchInput, 'nonexistent');

    expect(screen.queryByText('Luna')).not.toBeInTheDocument();
    expect(screen.getByText(/Rex has a theory/)).toBeInTheDocument();
  });

  it('shows unread indicator on unread chats', () => {
    render(
      <ChatList
        chats={[mockChat]}
        getAgent={() => mockAgent}
        onOpenChat={vi.fn()}
        onCreateChat={vi.fn()}
        onDeleteChat={vi.fn()}
        {...defaultListProps}
      />,
    );

    // Unread indicator is a blue dot — check it exists via its class
    const dots = document.querySelectorAll('.bg-blue-500.rounded-full');
    expect(dots.length).toBeGreaterThan(0);
  });
});
