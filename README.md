# Pulse - Adaptive Fitness Planner

A modern Progressive Web Application that creates personalized workout plans based on user goals — without any AI/LLM services.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, TailwindCSS, shadcn/ui
- **Auth:** Firebase Authentication (Google Sign-In)
- **Database:** Cloud Firestore
- **Hosting:** Cloudflare Pages
- **PWA:** Installable, offline-capable

## Getting Started

### Prerequisites

- Node.js 20+
- Firebase project with Google Auth and Firestore enabled

### Setup

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Copy environment variables:

```bash
cp .env.example .env
```

4. Fill in your Firebase configuration in `.env`

5. Deploy Firestore security rules:

```bash
npx firebase-tools@latest deploy --only firestore:rules
```

6. Start the development server:

```bash
npm run dev
```

### Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Google Sign-In in Authentication
3. Create a Firestore database
4. Add `localhost` to authorized domains
5. Copy your web app config to `.env`

### Deployment (Cloudflare Pages)

1. Connect your repository to Cloudflare Pages
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variables from `.env`

## Features

- Google Sign-In with persistent sessions
- Multi-step onboarding questionnaire
- Deterministic workout plan generation (30/60/90/120 days)
- 1,500+ exercises with GIF demonstrations via ExerciseDB (AscendAPI)
- Workout player with rest timers
- Progressive overload built into plans
- Adaptive scheduling for missed workouts
- Weight and body measurement tracking
- Statistics and analytics dashboard
- Achievements and streak tracking
- Exercise search and favorites
- Dark/light/system theme support
- Installable PWA with offline caching

## Project Structure

```
src/
├── assets/        # Static images and icons
├── components/
│   ├── ui/        # Design system primitives (Button, Card, Input)
│   └── common/    # Shared app components (PageHeader, ExerciseGifPlayer)
├── features/      # Domain modules — components, hooks, logic per feature
│   ├── auth/      # Auth context and provider
│   ├── onboarding/# Onboarding step components
│   └── achievements/
├── hooks/         # Cross-cutting React hooks (theme, etc.)
├── layouts/       # App shell layouts
├── pages/         # Route entry points (thin — compose features + fetch data)
├── routes/        # React Router configuration
├── services/      # External integrations (Firebase, Firestore, ExerciseDB, planner)
├── types/         # Shared TypeScript types
├── utils/         # Pure utility functions
└── constants/     # Static data (achievements, legacy exercise metadata)
```

### Exercise data (ExerciseDB / AscendAPI)

Exercise library, GIFs, and instructions come from the free [ExerciseDB OSS API](https://oss.exercisedb.dev/docs) (`https://oss.exercisedb.dev`). No API key is required for development.

Optional override:

```bash
VITE_EXERCISEDB_API_URL=https://oss.exercisedb.dev
```

For production/commercial use, see [AscendAPI on RapidAPI](https://docs.ascendapi.com/quickstart/overview).

### Conventions

- **`pages/`** — One file per route. Keeps routing simple. Pages fetch data and compose UI; they should stay relatively thin.
- **`features/`** — Add a folder here when a domain has reusable pieces (components, hooks, helpers). Don't create empty placeholders upfront.
- **`services/`** — Anything that talks to Firebase or runs business logic (planner engine). No React code.
- **`components/ui/`** — Generic, style-only building blocks. No domain knowledge.
- **`components/common/`** — App-wide shared components that aren't tied to one feature.

Create new `features/<name>/` folders only when you extract code out of a page — e.g. `features/workouts/` when WorkoutPlayer gets its own sub-components and hooks.

## License

MIT
