# CashUp 💸

A mobile-first teen finance game prototype built with Expo + React Native.

> Feels like a game. Not a finance app. Never a school app.

---

## Run Instructions

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS or Android)

### Setup

```bash
cd cashup
npm install
npm start
```

Scan the QR code with **Expo Go** on your phone.

### Platform-specific

```bash
npm run android   # Android emulator or device
npm run ios       # iOS simulator (macOS only)
npm run web       # Browser (limited native feel)
```

---

## Project Structure

```
cashup/
├── App.tsx                        # Root: screen router (onboarding → main)
├── app.json                       # Expo config
├── package.json
├── tsconfig.json
├── babel.config.js
└── src/
    ├── constants/
    │   └── colors.ts              # Design tokens (dark theme + accents)
    ├── types/
    │   └── index.ts               # TypeScript interfaces
    ├── data/
    │   └── mockData.ts            # All game copy, actions, fake players, XP config
    ├── hooks/
    │   └── useGameState.ts        # All game logic (no backend, local state only)
    ├── screens/
    │   ├── OnboardingScreen.tsx   # Currency select (₪ / $)
    │   └── MainScreen.tsx         # Main game screen
    └── components/
        ├── TopBar.tsx             # Avatar + balance + streak + level + XP bar
        ├── PocketMoneyCard.tsx    # Animated "pocket drop" card
        ├── ActionButtons.tsx      # 2×2 action grid (YOLO / Grow / Stack / Risk)
        ├── ResultCard.tsx         # Modal result after each tap
        ├── LeaderboardPreview.tsx # 3 fake players + user ranking
        ├── BonusDropCard.tsx      # Random bonus slide-in from top
        └── DailyChallenge.tsx     # Daily XP challenge card
```

---

## V1 Features

| Feature | Status |
|---------|--------|
| Currency onboarding (₪ / $) | ✅ |
| Dashboard (balance, streak, level, XP) | ✅ |
| Pocket money drop card (animated) | ✅ |
| 4 action buttons with unique risk/reward | ✅ |
| Dramatic result overlay (win/lose) | ✅ |
| Leaderboard preview (3 fake + user) | ✅ |
| Random bonus drop | ✅ |
| Daily challenge with XP reward | ✅ |
| Dark theme + neon accents | ✅ |
| Hebrew UI with teen slang | ✅ |
| No backend — local state only | ✅ |

---

## Game Mechanics

| Action | Win Chance | Win Multiplier | Vibe |
|--------|-----------|----------------|------|
| YOLO 🤙 | 35% | ×2.5–4× bet | High risk, high drama |
| Grow it 🌱 | 80% | +10–20% bet | Smart and steady |
| Stack it 💰 | 95% | +5–10% bet | Safe grind |
| Risk it 🎲 | 50% | ×1.5–2.5× bet | Pure 50/50 |

Base bet = 10% of starting balance per action.
Bonus drops trigger randomly every ~3 moves (45% chance).

---

## Tech Stack

- **Expo ~51** — zero-config React Native
- **React Native 0.74** — core UI primitives + Animated API
- **expo-linear-gradient** — card gradients and glow effects
- **react-native-safe-area-context** — safe area handling
- **TypeScript** — strict typing throughout
- **No backend** — all state is local, no auth, no DB

---

## Design System

```
Background:   #0B0B14  (near-black)
Cards:        #15152A → #1E1E38
YOLO:         #FF6B35  (orange)
Grow it:      #39FF14  (neon green)
Stack it:     #FFD700  (gold)
Risk it:      #00F5FF  (cyan)
XP:           #A855F7  (purple)
Win:          #39FF14
Lose:         #FF4444
```
