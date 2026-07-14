# CampusVoice

**AI-Powered Smart Campus Governance & Issue Intelligence Platform**

A real-time campus issue intelligence and operational management platform that treats a college campus as a micro-city. Built with Next.js, TypeScript, Tailwind CSS, Shadcn/ui, and Firebase.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React + TypeScript
- **Styling:** Tailwind CSS + Shadcn/ui component system
- **Backend/DB/Realtime:** Firebase Firestore (accessed via a Supabase-compatible adapter in `src/lib/firebase.ts`)
- **AI:** Google Gemini (vision + issue analysis) for the WhatsApp intake webhook
- **Charts:** Recharts
- **State:** React Context

## Getting Started

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase / Gemini keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

> Without Firebase env vars the app falls back to placeholder config and runs on local mock data only.

## Demo Accounts

All demo accounts use password: `demo123`

| Role | Email |
|---|---|
| Student | student@demo.campusvoice.app |
| Hosteller | hosteller@demo.campusvoice.app |
| Faculty | faculty@demo.campusvoice.app |
| Staff | staff@demo.campusvoice.app |
| Warden | warden@demo.campusvoice.app |
| Admin | admin@demo.campusvoice.app |
| Developer | developer@demo.campusvoice.app |
