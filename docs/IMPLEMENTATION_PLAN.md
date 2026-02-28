# AI Messenger — Implementation Plan

## Scope: V1 Core

Everything from APP_PROPOSAL.md: chat list, chat view, 20 agents with
full personality data, mock reply engine, localStorage persistence,
mobile-first iMessage-style UX.

---

## Batch 1 — Project Scaffolding
- [ ] Vite + React + TypeScript project init
- [ ] Tailwind CSS v4 install & config
- [ ] ESLint + Prettier setup
- [ ] Vitest + React Testing Library + jsdom setup
- [ ] Playwright setup
- [ ] Directory structure creation
- [ ] PWA manifest + icons placeholder

## Batch 2 — Types & Data Layer
- [ ] `src/types.ts` — all TypeScript interfaces
- [ ] `src/data/agents.ts` — all 20 agent character sheets with full
      OCEAN scores, greetings, opinions, catchphrases, quirks, vocabulary

## Batch 3 — Core Utilities
- [ ] `src/utils/agentFactory.ts` — random agent spawning, no-duplicate
      tracking, pool reset logic
- [ ] `src/utils/mockReply.ts` — template reply engine with personality
      post-processing (quirks, emoji, vocabulary)
- [ ] `src/utils/time.ts` — relative timestamp formatting

## Batch 4 — State Management
- [ ] `src/hooks/useChats.ts` — full chat state: create, send, receive,
      delete. localStorage read/write. Typing indicator timing.
- [ ] `src/hooks/useTheme.ts` — dark/light/system theme

## Batch 5 — UI Components
- [ ] `src/components/MessageBubble.tsx` — styled message with timestamp
- [ ] `src/components/TypingIndicator.tsx` — animated dots
- [ ] `src/components/EmptyState.tsx` — no-chats prompt
- [ ] `src/components/AgentAvatar.tsx` — DiceBear avatar wrapper
- [ ] `src/components/AgentHeader.tsx` — chat view header with back nav

## Batch 6 — Screens
- [ ] `src/components/ChatList.tsx` — chat list with rows, search, FAB
- [ ] `src/components/ChatView.tsx` — conversation view, input bar,
      auto-scroll, typing indicator integration
- [ ] `src/App.tsx` — state-based navigation, theme provider
- [ ] `src/main.tsx` + `src/index.css` — entry point, Tailwind directives

## Batch 7 — Polish & UX
- [ ] Dark mode theming (full Tailwind dark: classes)
- [ ] Animations (message entrance, screen transitions)
- [ ] Swipe-to-delete on chat list
- [ ] Scroll-to-bottom FAB in chat view
- [ ] Mobile viewport fixes, safe area handling
- [ ] Empty states for all screens
- [ ] Agent profile sheet (slide-up modal)

## Batch 8 — Tests
- [ ] Unit: agentFactory (spawn, no-dupes, reset)
- [ ] Unit: mockReply (template assembly, quirk application)
- [ ] Component: ChatList renders, FAB creates chat
- [ ] Component: ChatView sends/receives messages
- [ ] E2E: full flow — open → create → send → reply → navigate → persist

## Batch 9 — Build & Ship
- [ ] Production build verification
- [ ] Bundle size check
- [ ] Git commit & push all code
- [ ] README update with description + run instructions

---

*Batches are sequential but will be executed as one continuous session.*
