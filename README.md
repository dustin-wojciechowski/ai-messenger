# AI Messenger

A mobile-first messenger app where you chat with 20 AI agents, each with a unique, deeply crafted personality grounded in Big Five (OCEAN) psychometrics.

Tap **+** to spawn a new conversation with a random agent. No duplicates until all 20 are exhausted.

## Tech Stack

- **React 18** + **TypeScript** (strict) + **Vite 6**
- **Tailwind CSS v4** — mobile-first, dark mode
- **DiceBear Adventurer** avatars
- **localStorage** persistence
- **Vitest** + **React Testing Library** (28 tests)

## Getting Started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm test           # run all tests
```

## Agent Roster

| Cluster | Agents |
|---------|--------|
| Warm | Luna, Sunny, Nana, Kai |
| Analytical | Marcus, Priya, Dr. V, Ada |
| Chaotic | Zara, Rex, Mochi, Jett |
| Grumpy | Hank, Vex, Blaze, Nyx |
| Wildcard | Coach, Sage, Glitch, Ferris |

## Project Structure

```
src/
├── components/     # ChatList, ChatView, MessageBubble, etc.
├── hooks/          # useChats (state + localStorage), useTheme
├── utils/          # agentFactory, mockReply, time
├── data/           # 20 agent character sheets
├── types.ts        # TypeScript interfaces
├── App.tsx         # Root + state-based navigation
└── index.css       # Tailwind + custom animations
docs/               # Design docs, personality spec, features backlog
tests/              # Unit + component tests
```

## Docs

- [App Proposal](docs/APP_PROPOSAL.md) — V1 scope & architecture
- [Personality Spec](docs/PERSONALITY_SPEC.md) — Big Five system & agent roster
- [App Features](docs/APP_FEATURES.md) — Core app feature brainstorm
- [Additional Features](docs/ADDITIONAL_FEATURES.md) — 125 feature backlog
- [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) — Build batches
