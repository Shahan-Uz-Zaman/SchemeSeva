# SchemeSeva — Voice-First Government Scheme Finder

A minimal, voice-first Next.js 14 application that helps citizens discover eligible Indian government schemes using real-time speech-to-text (English & Hindi), NLP entity extraction, and voice output.

## Features

- **Voice-First Input & Live Transcript**: Real-time browser speech recognition (`en-IN`, `hi-IN`, `en-US`) with a text fallback and quick sample queries.
- **Multilingual Entity Extraction**: Extracts age, annual income, state, and education/occupation from English and Hindi input.
- **Voice Output**: Reads matched schemes aloud and speaks scheme details (Overview, How to Apply, Documents) in the detected input language, with a floating **Stop Speaking** button.
- **Saved Schemes Slide**: Bookmark schemes to review later in a dedicated slide-over drawer.
- **User Accounts & Persistence**: Sign up / Log in with user type (`Citizen`, `Farmer`, `Student`, `Business`, `Women & Child`), `scrypt` password hashing, `HttpOnly` HMAC-signed session cookies, and Upstash Redis / Vercel KV support.

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in Google Chrome or Microsoft Edge for live microphone support.

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the project in Vercel.
3. Add `SESSION_SECRET` in **Project Settings → Environment Variables**.
4. *(Optional)* Connect **Upstash Redis / Vercel KV** (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) for persistent user accounts and saved schemes across serverless invocations.
