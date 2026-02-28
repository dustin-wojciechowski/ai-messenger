# AI Messenger — App Proposal

## Overview
AI Messenger is a mobile-first messenger app where users chat with AI agents,
each with a unique, deeply crafted personality. Tap "+" to spawn a new
conversation with a random agent. V1 ships with mock responses — no live AI
backend — to nail the UX and personality system first.

## Tech Stack

| Layer         | Technology                        |
|---------------|-----------------------------------|
| Framework     | React 18+ (SPA)                   |
| Language      | TypeScript (strict mode)          |
| Build Tool    | Vite 6                            |
| Styling       | Tailwind CSS v4                   |
| State         | React hooks + localStorage        |
| Avatars       | DiceBear API (Adventurer style)   |
| Routing       | State-based (no router library)   |
| Package Mgr   | npm                               |

## Test Stack

| Tool              | Purpose                                    |
|-------------------|--------------------------------------------|
| Vitest            | Unit & integration tests (Vite-native)     |
| React Testing Lib | Component testing (user-centric queries)   |
| jsdom             | DOM environment for component tests        |
| Playwright        | E2E tests (chat flow, navigation, persist) |

### Test Coverage Targets
- **Unit tests**: Agent factory, mock reply engine, localStorage hook
- **Component tests**: ChatList renders agents, ChatView sends/receives messages,
  floating "+" button creates a new chat
- **E2E tests**: Full flow — open app → create chat → send message → receive
  reply → navigate back → verify persistence after refresh

## Core Functionality (V1)

### 1. Chat List Screen
- Displays all active conversations sorted by most recent message
- Each row shows: agent avatar, agent name, last message preview, timestamp
- Floating "+" button (bottom-right) to create a new chat
- Swipe-to-delete or long-press to remove a chat
- Empty state with prompt to start first chat

### 2. Chat View Screen
- Full-screen conversation with back arrow navigation
- Header: agent avatar, name, short bio/tagline
- Message bubbles: user messages right-aligned (blue), agent messages
  left-aligned (gray)
- Text input bar pinned to bottom with send button
- Typing indicator (animated dots) while agent "reply" is pending
- Auto-scroll to newest message

### 3. Agent Spawning
- Tapping "+" picks a random unused agent from a pool of 20
- Each agent has a deep character sheet (see Personality Spec)
- No duplicate agents until all 20 are exhausted, then pool resets
- Agent's DiceBear avatar generated from a unique seed

### 4. Mock Reply Engine
- User sends a message → 1-3s random delay → typing indicator → agent reply
- Replies are personality-driven using template system:
  `{greeting} {opinion} {catchphrase}`
- Speech quirks and emoji style applied as post-processing
- Replies are contextually flavored but not truly context-aware (V1 mock)

### 5. Persistence
- All chats, messages, and agent assignments saved to localStorage
- State rehydrated on app load
- Used-agent tracking persisted to prevent duplicates

## Project Structure

```
src/
├── components/
│   ├── ChatList.tsx          # Chat list screen
│   ├── ChatView.tsx          # Conversation screen
│   ├── MessageBubble.tsx     # Individual message bubble
│   ├── AgentHeader.tsx       # Chat view header bar
│   ├── TypingIndicator.tsx   # Animated dots
│   └── EmptyState.tsx        # No-chats prompt
├── hooks/
│   └── useChats.ts           # Chat state + localStorage
├── utils/
│   ├── agentFactory.ts       # Agent pool + spawning
│   └── mockReply.ts          # Template reply engine
├── data/
│   └── agents.ts             # 20 agent character sheets
├── types.ts                  # TypeScript interfaces
├── App.tsx                   # Root component + navigation
├── main.tsx                  # Entry point
└── index.css                 # Tailwind directives
tests/
├── unit/
│   ├── agentFactory.test.ts
│   └── mockReply.test.ts
├── components/
│   ├── ChatList.test.tsx
│   └── ChatView.test.tsx
└── e2e/
    └── messenger.spec.ts
```

## Out of Scope (V1)
- Real LLM backend / API calls
- User auth / accounts
- Multi-device sync
- Push notifications
- Group chats
- Media messages (images, voice)
