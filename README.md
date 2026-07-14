# Knoball

Mobile NFL trivia for fans — Daily Quiz (skill contest + weekly leaderboard) and async Duel Mode.

## Stack

- **App:** Expo (React Native) managed workflow
- **Backend:** Firebase Auth, Firestore, Cloud Functions, FCM (planned)
- **State:** React Context + hooks
- **IAP:** `react-native-iap` (stubbed — Duel Mode coins only)

## Quick start

```bash
npm install
npx expo start
```

Without Firebase env vars the app runs in **demo mode** (on-device AsyncStorage + seeded questions). Full Daily Quiz, leaderboard, CPU duels, and explanation cards work offline.

### Firebase (production)

Copy `.env.example` → `.env` and set:

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

Deploy functions & rules:

```bash
cd functions && npm install && npm run build
firebase deploy --only functions,firestore:rules
```

## Architecture boundaries (legal)

Daily Quiz is a **skill-based knowledge contest**:

- Scoring = accuracy + speed only (Cloud Functions / demo scorer)
- **No randomness** in Daily Quiz scoring
- **Coin economy is fully walled off** from Daily Quiz and `leaderboard_weekly`
- Clients never write scores, coin balances, or leaderboard entries

### FLAG — speed curve placeholder

`pointsAwarded = basePointValue * speedMultiplier` for correct answers (0 if wrong).

Current placeholder (tune before shipping):

- Full multiplier `1.0` if answered in ≤ 5s
- Linear decay to floor `0.5` by 30s

See `src/utils/scoring.ts` and `functions/src/index.ts`.

## Build order status

| Area | Status |
|------|--------|
| Expo scaffold + Firebase wiring | Done |
| Auth + onboarding (email; Apple/Google hooks ready) | Done (demo + Firebase paths) |
| Tab shell (Daily / Duels / Leaderboard / Profile) | Done |
| Daily Quiz E2E + explanations + rules screen | Done |
| Weekly leaderboard (top 50 + pinned rank) | Done |
| Duel Mode (CPU first, friend invite) | Done (async; FCM turn ping stub) |
| Coin economy + IAP | Stubs only (intentional — build last) |

## Content rules

Every question in `daily_quiz_sets` and `duel_questions` **must** include a non-empty `explanation`. Missing explanations are treated as content bugs.

## Out of scope (v1)

Real-time duels, AI explanations, multi-sport, contacts sync, Daily Quiz monetization, chat, web, chance-based mechanics.
