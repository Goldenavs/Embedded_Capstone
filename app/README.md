# Companion Web Dashboard

Frontend companion dashboard built with **React 18**, **TypeScript**, **Vite**, and **Tailwind CSS** for real-time door control, security monitoring, visitor access approval, and audit log analytics.

---

## Planned Directory Structure

```text
app/
├── src/
│   ├── components/
│   │   ├── AuditLogTable.tsx      # Member 4: Timestamped logs, triggerSource filters & CSV export
│   │   ├── LockControlCard.tsx    # Member 1: Live status, Lock/Unlock, Auto-Lock toggle & 5s–60s slider
│   │   ├── SecurityAlarmCard.tsx  # Member 2: OPEN/CLOSED badge, forced-entry banner & Silence Alarm
│   │   └── VisitorAccessCard.tsx  # Member 3: Live Approve/Deny prompt & Guest Mode toggle
│   ├── hooks/
│   │   └── useAwsIotMqtt.ts       # Cognito WebSocket MQTT connection & pub/sub hook
│   ├── lib/
│   │   └── supabaseClient.ts      # Supabase JS client initialization
│   ├── App.tsx
│   └── main.tsx
├── .env.example                   # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, Cognito Pool ID, etc.
├── package.json
└── README.md
```

---

## Setup & Dependencies

1. Initialize the Vite + React + TypeScript project inside `app/` (if not yet scaffolded).
2. Install required client dependencies:

```bash
npm install mqtt @supabase/supabase-js lucide-react clsx tailwind-merge
```

3. Configure environment variables in `app/.env` (never commit `.env`):
   - `VITE_AWS_REGION=us-west-2`
   - `VITE_AWS_IOT_ENDPOINT=a1vzvyrus3qan7-ats.iot.us-west-2.amazonaws.com`
   - `VITE_COGNITO_IDENTITY_POOL_ID=<your-identity-pool-id>`
   - `VITE_SUPABASE_URL=https://<PROJECT_ID>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY=<ANON_KEY>`
