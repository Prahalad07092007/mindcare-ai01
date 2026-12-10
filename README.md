# MindCare — AI-Powered Mental Healthcare Awareness & Helpline Directory

**Developed by Kishor M V**

MindCare is a full-stack mental healthcare awareness, verified doctor & helpline directory, live GPS hospital finder, appointment management, and AI-assisted wellness platform built with Next.js, TypeScript, Tailwind CSS, Supabase PostgreSQL (with Row Level Security), OpenStreetMap/Leaflet, and Google Gemini AI.

---

## Core Modules & Pages

- **Public & Awareness Pages**: Home (`/`), About MindCare (`/about`), Mental Health Awareness Center (`/awareness`), Educational Articles (`/resources`), FAQ (`/faq`), Contact Us (`/contact`), Terms (`/legal/terms`), Privacy Policy (`/legal/privacy`)
- **Emergency & Directory**: Emergency Support (`/emergency`), Verified Helpline Directory (`/helplines`), Live GPS Hospital Finder (`/hospitals`), Doctor Directory (`/doctors`), Doctor Profile (`/doctors/[id]`), Atomic Appointment Booking (`/appointments/book`)
- **Role Dashboards & Auth**: Login (`/auth/login`), Registration (`/auth/register`), Forgot Password (`/auth/forgot-password`), Patient Dashboard (`/dashboard/patient`), Doctor Dashboard (`/dashboard/doctor`), Admin Dashboard (`/dashboard/admin`), User Profile (`/profile`), Notifications (`/notifications`), Privacy & Consent Settings (`/settings/privacy`)
- **Wellness & Community**: Mood Tracker (`/wellness/mood`), Private Journal (`/wellness/journal`), Daily Wellness Planner (`/wellness/planner`), Relaxation Room (`/wellness/relaxation`), Anonymous Community Support (`/community`)
- **AI Wellness Center (Safety-Guarded)**: Hub (`/ai-wellness`), AI Chatbot (`/ai-wellness/chatbot`), AI Voice Wellness Assessment (`/ai-wellness/voice-assessment`), Personal AI Wellness Twin (`/ai-wellness/wellness-twin`), AI CBT Learning Companion (`/ai-wellness/cbt`), Consultation Preparation Assistant (`/ai-wellness/consultation-prep`), Knowledge Assistant (`/ai-wellness/knowledge`)

---

## 1. Local Installation

```bash
npm install --legacy-peer-deps
cp .env.example .env.local
```

---

## 2. Supabase Setup Instructions

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run the migrations in order:
   1. `supabase/migrations/001_initial_schema.sql` (34 tables, indexes, signup trigger)
   2. `supabase/migrations/002_rls_policies.sql` (strict Row Level Security policies)
   3. `supabase/migrations/003_atomic_booking.sql` (atomic double-booking prevention RPCs)
   4. `supabase/seed.sql` (verified India helplines, public hospitals, educational articles)
3. Copy your Project URL, `anon` key, and `service_role` key into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. To create an Admin user, register normally and run in Supabase SQL Editor:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin-email@example.com';
   ```

---

## 3. Google Gemini AI Setup Instructions

1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/).
2. Set in `.env.local`:
   ```env
   GEMINI_API_KEY=your-key
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. All AI requests run strictly on the server (`/api/ai/chat`) with deterministic crisis detection and non-diagnostic healthcare safety system rules.

---

## 4. SMS & Email Notifications Setup

- **SMS**: Set `SMS_PROVIDER=twilio` (with `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`) or `SMS_PROVIDER=msg91` (with `MSG91_AUTH_KEY`, `MSG91_SENDER_ID`, `MSG91_TEMPLATE_ID`).
- **Email**: Set `RESEND_API_KEY` and `EMAIL_FROM`.
- **24h & 1h Reminders**: Set `CRON_SECRET` in `.env.local`. `vercel.json` runs `/api/appointments/reminders` every 30 minutes (authorize with `Authorization: Bearer <CRON_SECRET>`).

---

## 5. Maps & Hospital Discovery

- **Default (No Key Required)**: Uses browser `navigator.geolocation` + Leaflet + OpenStreetMap tiles + live Overpass API queries.
- **Optional Google Places**: Add `GOOGLE_MAPS_API_KEY` and set `NEXT_PUBLIC_MAP_PROVIDER=google`.

---

## 6. Quality Checks & Production Build

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## 7. Deployment (Vercel)

1. Push repository to GitHub/GitLab or deploy via Vercel CLI (`vercel --prod`).
2. Add all variables from `.env.example` in Vercel Project Settings → Environment Variables.
3. Ensure HTTPS is enabled (default on Vercel) so browser `navigator.geolocation` and microphone APIs work securely.
