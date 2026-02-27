# AI Messenger — Core App Features Brainstorm

This document covers the **app itself** — the shell, UX, infrastructure,
and platform-level features that make everything else possible.

---

## 1. Onboarding Experience

### First Launch
- No sign-up wall — app opens instantly to an empty chat list
- A single "welcome" message from the app itself (not an agent):
  "Tap + to meet someone new."
- First agent introduction plays out as a tutorial without feeling
  like a tutorial — the agent teaches you how the app works through
  conversation
- Subtle animations: chat list fades in, + button pulses gently

### Progressive Disclosure
- Features unlock as you use the app — don't overwhelm day-one users
- First chat: basic messaging only
- After 3 chats: group chat unlocks
- After first week: stories, status, reactions unlock
- Settings expand as features become relevant

---

## 2. Navigation & Layout

### Chat List Screen (Home)
- Full-screen list, iMessage-style
- Each row: agent avatar (DiceBear), name, last message preview,
  timestamp, unread badge
- Swipe actions: archive (left), pin (right)
- Long-press: mute, delete, agent profile
- Search bar at top — searches agent names AND message content
- Floating + button (bottom-right) to spawn new agent

### Chat View Screen
- Full-screen conversation, back button to return
- Agent avatar + name in header, tap for profile sheet
- Message bubbles: user = right/blue, agent = left/gray
- Typing indicator with personality (see Additional Features #7)
- Scroll-to-bottom FAB when scrolled up
- Input bar: text field, send button, attachment menu (future)

### Agent Profile Sheet
- Slide-up modal from chat header tap
- Avatar (large), name, tagline, personality summary
- Relationship meter (V2)
- Quick actions: mute, archive, block, view dossier (V3)
- Stats: messages exchanged, days known, mood history

---

## 3. Notification System

### Push Notifications
- Agent messages arrive as real push notifications
- Notification text matches agent personality (not generic)
- Grouped by conversation — expandable
- Quick reply from notification shade
- Smart timing: agents don't all message at once — staggered delivery

### In-App Notifications
- Badge counts on chat list
- Toast notifications for events (drama, achievements, deaths)
- Notification center: scrollable feed of everything that happened
  while you were away

### Notification Intelligence
- Learn when user is active — agents message during those windows
- "Do Not Disturb" detection — agents notice and comment on it later
- Notification fatigue protection: caps daily notifications, prioritizes
  high-value content (drama > small talk)

---

## 4. Theming & Visual Identity

### Default Theme
- Clean, modern, slightly playful
- Light mode default, dark mode toggle
- System theme detection (follows OS)

### App Palette
- Primary: soft blue (#4A90D9) — trustworthy, calm
- Secondary: warm coral (#FF6B6B) — personality, energy
- Background: near-white (#FAFAFA) / near-black (#1A1A1A)
- Agent bubbles: light gray (#F0F0F0) / dark gray (#2A2A2A)
- User bubbles: primary blue with white text
- Accent colors per agent (used in profile sheets, subtle highlights)

### Animations & Motion
- Spring-based message animations (messages bounce in slightly)
- Smooth screen transitions (slide left/right for chat open/close)
- Typing indicator: personality-matched (bouncing dots, glitchy static,
  slow methodical dots, etc.)
- Skeleton loading for chat history
- Confetti / effects for achievements and special events

### Accessibility
- Font size scaling (respects system settings)
- High contrast mode
- Screen reader support with meaningful labels
- Reduced motion option (disables animations)
- Color-blind safe palettes

---

## 5. Data & Storage

### localStorage Strategy (V1)
- All data in localStorage with structured keys:
  - `aim_chats` — chat list with metadata
  - `aim_messages_{chatId}` — messages per chat
  - `aim_agents` — spawned agent data
  - `aim_settings` — user preferences
  - `aim_achievements` — unlocked achievements
- Serialized as JSON, compressed if needed
- Max storage monitoring with graceful degradation

### Data Export / Import
- Export all data as JSON (backup)
- Import to restore (new device / cleared storage)
- Shareable conversation exports (screenshot-style or text)

### Future: Cloud Sync (V3+)
- Optional account creation for cross-device sync
- Encrypted cloud storage for chat history
- Conflict resolution for multi-device access

---

## 6. Performance & Offline

### Performance Targets
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Chat message render: < 16ms (60fps)
- Agent reply generation: < 100ms (template-based)
- Smooth scrolling through 10,000+ messages

### Offline Support
- App works fully offline (all logic is client-side)
- Service worker for PWA caching
- No network dependency for core features
- Future API features (selfies, voice) gracefully degrade offline

### Bundle Optimization
- Code splitting by route/feature
- Lazy load agent data (only load active agents' full profiles)
- Tree-shaking unused personality templates
- Target: < 200KB initial bundle (gzipped)

---

## 7. PWA & Installation

### Progressive Web App
- Installable on mobile home screen
- Full-screen mode (no browser chrome)
- Splash screen with app icon
- Offline-first with service worker

### App Manifest
- Name: "AI Messenger"
- Short name: "AIM"
- Theme color: #4A90D9
- Icons: 192x192, 512x512
- Display: standalone
- Orientation: portrait (primary), landscape (supported)

### Platform Features
- Share target: receive shared text/images from other apps
- Badging API: unread count on home screen icon
- Web Push: real notification delivery
- Shortcuts: "New Chat" from long-press app icon

---

## 8. Settings & Preferences

### General
- Display name (agents use it)
- Theme: Light / Dark / System
- Notification preferences (global + per-agent)
- Language (future: i18n)

### Chat Settings
- Message font size
- Bubble style: rounded / sharp / minimal
- Timestamp format: relative / absolute
- Enter to send vs. newline

### Agent Settings
- Auto-reply speed: Fast / Normal / Slow / Realistic
- Agent chattiness: how often agents initiate
- Drama level: Low / Medium / High / Chaos
- Death Mode toggle (V4)

### Privacy & Data
- Export data
- Clear all data
- "Sell My Soul" toggle (Dossier #114)
- Analytics opt-in/out

### Experimental
- Feature flags for beta features
- Debug mode (show agent personality scores, template selection)
- Developer console (inspect agent state)

---

## 9. Sound Design

### Message Sounds
- Send sound: soft pop
- Receive sound: gentle chime (different per agent? V2)
- Typing indicator: subtle tapping
- Muted conversations: no sound

### Event Sounds
- Achievement unlock: satisfying ding
- New agent spawn: whoosh + sparkle
- Agent death (if enabled): low, somber tone
- Drama alert: dramatic sting
- Horror events: unsettling ambient

### Sound Settings
- Master volume
- Per-category toggles (messages, events, ambient)
- Haptic feedback toggle (mobile)

---

## 10. Error Handling & Edge Cases

### Graceful Degradation
- localStorage full: warn user, suggest archiving old chats
- Corrupt data: attempt recovery, fallback to defaults
- Missing agent data: regenerate from seed
- API failures (future): fallback to offline templates

### Empty States
- No chats: friendly illustration + "Tap + to begin"
- No messages in chat: agent sends first message automatically
- No search results: "No matches — but Rex has a theory about that"
- Archived chats empty: "Nothing here — yet"

### Loading States
- Skeleton screens (not spinners)
- Progressive loading: show chat list → load messages on open
- Optimistic UI: messages appear instantly, confirm async

---

## 11. Analytics & Metrics (Internal)

### Engagement Metrics
- DAU / WAU / MAU
- Messages sent per session
- Average session length
- Agent spawn rate
- Feature adoption rates

### Agent Metrics
- Most/least popular agents
- Average conversation length per agent personality type
- Which agents get archived most
- Which agents users return to most

### Content Metrics
- Most-triggered achievements
- Most-shared conversations
- Feature flag engagement
- Crash / error rates

### Privacy-First Approach
- All analytics anonymized
- No PII in analytics pipeline
- Opt-in only
- Transparent data practices page in-app

---

## 12. Monetization Brainstorm

### Free Tier (Core Experience)
- 20 agent roster
- All basic messaging
- localStorage persistence
- Core personality engine

### Premium Ideas (V3+)
- Additional agent packs (themed: horror agents, comedy agents)
- Custom agent creator
- Cloud sync & backup
- Ad-free experience
- Exclusive events & storylines
- Cosmetic upgrades (chat themes, bubble styles, avatar accessories)

### Dossier Data Play (#114)
- Aggregated, anonymized interest graphs
- Engagement pattern data
- Emotional response mapping
- Opt-in with full transparency and agent commentary
- Revenue share concept: users who opt in get premium features free

### Non-Monetization Principles
- Core experience is ALWAYS free
- No pay-to-win (no paying to influence agent behavior)
- No paywalled agents from the base 20
- No ads in conversations (sacred space)

---

## 13. Testing Strategy

### Unit Tests (Vitest)
- Personality engine: trait scoring, template selection, mood calc
- Message generation: greeting/opinion/catchphrase assembly
- State management: chat CRUD, agent spawning, persistence
- Utility functions: time formatting, avatar generation, search

### Component Tests (React Testing Library)
- Chat list rendering and interaction
- Message bubble display and formatting
- Agent profile sheet content
- Settings toggles and persistence
- Empty states and loading states

### Integration Tests
- Full chat flow: spawn agent → send message → receive reply
- Persistence: create data → refresh → verify data
- Agent spawning: no duplicates, correct personality loading

### E2E Tests (Playwright)
- Complete user journey: first launch → first chat → multiple agents
- Cross-browser: Chrome, Firefox, Safari, Edge
- Mobile viewport testing
- Offline functionality
- PWA installation flow

---

## 14. Deployment & CI/CD

### Hosting
- Vercel (primary) or Netlify
- Custom domain (future)
- CDN for static assets
- Preview deployments on PRs

### CI Pipeline (GitHub Actions)
- Lint (ESLint + Prettier)
- Type check (tsc --noEmit)
- Unit + component tests
- Build verification
- Bundle size check (fail if > threshold)
- Lighthouse score check

### Release Strategy
- Semantic versioning
- Changelog generation from conventional commits
- Feature flags for gradual rollout
- Canary releases for experimental features

---

## Open Questions

- [ ] Should agents message you first unprompted, or only respond?
- [ ] How aggressive should the notification system be at launch?
- [ ] PWA-first or consider native wrapper (Capacitor) for app stores?
- [ ] Multiplayer features (V4): how does auth work? WebSocket vs polling?
- [ ] Accessibility audit: when and how thorough?
- [ ] Content moderation: do agents need guardrails on generated content?
- [ ] Localization: which languages first?

---

*This is a living document. Items will move to APP_PROPOSAL.md or
ADDITIONAL_FEATURES.md as they solidify.*
