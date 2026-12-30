# EDITH — AI Career Coach (Firebase Auth + Firestore)

Next.js 15 AI career coach powered by **Firebase Authentication**, **Cloud Firestore**, **Google Gemini**, **Tailwind CSS**, **Shadcn UI**, and **Inngest**.

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```env
# App
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Gemini API (either variable works)
GEMINI_API_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=

# Firebase Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin SDK (Service Account)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

## Firebase Setup

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Authentication → Email/Password** (and **Google** sign-in if desired).
3. Create a **Firestore Database** (all server actions use `firebase-admin`, so `firestore.rules` locks down direct client access).
4. Copy the Web App config into `NEXT_PUBLIC_FIREBASE_*`.
5. Go to **Project Settings → Service Accounts → Generate new private key** and copy `project_id`, `client_email`, and `private_key` into `FIREBASE_*`.

## Run Locally

```bash
npm install
npm run dev
```

## Firestore Collections

- `users/{uid}` — profile, industry, bio, experience, skills
- `industryInsights/{industry}` — salary ranges, demand, trends, skills
- `resumes/{uid}` — one markdown resume per user
- `coverLetters/{id}` — generated cover letters scoped by `userId`
- `assessments/{id}` — interview quiz scores and questions scoped by `userId`
