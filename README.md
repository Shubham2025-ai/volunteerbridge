# VolunteerBridge 🌱

> Hyperlocal volunteer & community work opportunity finder — Built for Next Byte Hacks January 2026

**VolunteerBridge** connects individuals with nearby organizations offering volunteer positions, paid community work, and skill-based engagements. Filter by city, work type, and compensation to find meaningful local involvement.

---

## 🚀 Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS + custom design tokens |
| Database + Auth | Supabase (PostgreSQL + Row Level Security) |
| Email | Resend |
| Fonts | Fraunces (display) + Plus Jakarta Sans (body) |
| Deployment | Vercel |

---

## ✨ Features

- **🔍 Opportunity Search** — Filter by city, category, keywords, compensation type
- **🏢 Organization Portal** — Register org, post roles, manage listings
- **❤️ Bookmarks** — Save opportunities to your profile
- **🔔 Email Alerts** — Get notified when matching new roles are posted
- **📬 Express Interest** — One-click contact form for each listing
- **🛡️ Row Level Security** — Supabase RLS keeps data safe
- **📱 Responsive** — Works great on mobile and desktop

---

## 🛠️ Setup Guide

### 1. Clone & Install

```bash
git clone https://github.com/Shubham2025-ai/volunteerbridge.git
cd volunteerbridge
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the full schema from `supabase/schema.sql`
3. Go to **Authentication → Settings** and enable email auth
4. Copy your Project URL and anon key

### 3. Configure Environment

```bash
cp .env.local.example .env.local
```

Fill in your values:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
RESEND_API_KEY=your-resend-key
RESEND_FROM_EMAIL=noreply@yourdomain.com
NEXT_PUBLIC_APP_URL=http://localhost:3000
ALERT_SECRET=some-random-secret-string
```

### 4. Set up Resend (Email)

1. Sign up at [resend.com](https://resend.com) (free tier: 100 emails/day)
2. Verify your sending domain or use their sandbox for dev
3. Add your API key to `.env.local`

### 5. Run Locally

```bash
npm run dev
# Open http://localhost:3000
```

### 6. Seed Demo Data

To add sample opportunities for demo purposes, run this SQL in Supabase:

```sql
-- First create a test user via Supabase Auth or the signup page,
-- then create an org and some listings.
-- See supabase/seed.sql for sample data.
```

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── search/
│   │   ├── page.tsx                # Search page
│   │   └── SearchResults.tsx       # Server component with Supabase query
│   ├── opportunities/[id]/
│   │   ├── page.tsx                # Opportunity detail
│   │   └── ExpressInterestForm.tsx # Client form
│   ├── post/page.tsx               # Org registration + listing form
│   ├── org/
│   │   ├── page.tsx                # Organizations directory
│   │   ├── [slug]/page.tsx         # Org profile page
│   │   └── dashboard/page.tsx      # Org admin dashboard
│   ├── profile/page.tsx            # Seeker profile + bookmarks + alerts
│   ├── auth/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   └── api/
│       └── alerts/send/route.ts    # Email alert batch sender
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   └── ui/
│       ├── OpportunityCard.tsx
│       └── SearchBar.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Browser client
│   │   └── server.ts               # Server + admin clients
│   └── utils.ts
├── types/index.ts                  # All TypeScript types + UI helpers
└── middleware.ts                   # Session refresh
```

---

## 📧 Email Alert System

The `/api/alerts/send` endpoint can be triggered:

1. **Manual**: `POST /api/alerts/send` with `Authorization: Bearer YOUR_ALERT_SECRET`
2. **Cron**: Use [cron-job.org](https://cron-job.org) (free) to hit the endpoint every 24 hours
3. **Supabase cron**: Use `pg_cron` extension to call the endpoint via a webhook

---

## 🚀 Deploy to Vercel

```bash
npx vercel deploy
```

Set all environment variables in Vercel Dashboard → Project → Settings → Environment Variables.

---

## 🎯 Hackathon Notes

Built in ~48 hours for **Next Byte Hacks January 2026**.

**Impact**: Reduces the friction of finding local volunteer & paid community work, connecting motivated individuals with organizations that need them.

**Future plans**:
- Skills-based matching (auto-suggest roles based on profile)
- Mobile app with push notifications
- Multi-language support
- NGO verification badge system (registration number check)
- Impact tracking: volunteer hours logged + endorsements

---

## License

MIT
