# ApexVault — Institutional Custody & Treasury Platform

## Folder Structure
```text
apexvault-company-ready/
├── index.html                  # Public landing page + Live Proof-of-Settlement Ledger
├── custody.html                # Vault yield tiers & active strategy breakdown
├── security.html               # Zero-trust MPC & RLS security architecture
├── auth.html                   # Client & Admin authentication portal
├── dashboard.html              # Authenticated client custody & TXID submission terminal
├── admin.html                  # Protected treasury operator verification console
├── supabase_schema.sql         # PostgreSQL schema, triggers, RLS policies & seed data
├── vercel.json                 # Clean URL routing & security headers for Vercel
├── .gitignore                  # Standard Git ignore rules
├── README.md                   # Deployment & setup runbook
└── assets/
    ├── css/
    │   └── styles.css          # Institutional dark-mode emerald design system
    └── js/
        ├── config.js           # Pre-configured Supabase URL & Publishable Key
        └── supabase-client.js  # Shared Supabase SDK client, RBAC route guards & helpers
```

## Production Setup Steps
1. Supabase credentials are already pre-configured in `assets/js/config.js`.
2. Push the contents of this folder directly to the root of `https://github.com/emyy005/apexvault-live.git`:
   ```bash
   git init
   git add .
   git commit -m "Production build: ApexVault institutional custody & treasury platform"
   git branch -M main
   git remote add origin https://github.com/emyy005/apexvault-live.git
   git push -u origin main --force
   ```
3. Vercel will automatically detect the push, rebuild, and serve `index.html`.
4. Add `apexvaultcapital.site` in Vercel **Settings -> Domains** with:
   - A Record (`@`) -> `76.76.21.21`
   - CNAME Record (`www`) -> `cname.vercel-dns.com`
5. Register on `/auth.html`, then promote your account in Supabase SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'your-admin-email@domain.com';
   ```
