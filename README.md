# ApexVault Capital — Complete Production Bundle (v10 Merged)

This package preserves every file from the previous version (`v9`) and adds the new Binance-inspired onboarding & exchange UX pages/features (`v2.2`):

## Preserved from v9
- `portfolio.html`, `custody.html`, `vercel.json`, `.gitignore`
- `assets/data/sample_accounts_500.json`
- `firewall/ai_firewall.py`, `firewall/ai_output.json`
- `supabase_schema.sql` (original schema)

## Added / Updated from v2.2
- `index.html` (Region bar, Trust/SAFU strip, TVL/Yield/SLA KPIs, allocation donut, 7D/30D/90D bars, activity feed, cookie banner, 24/7 concierge modal)
- `auth.html` (Privacy & Terms gate, Log In/Sign Up, Google/Apple/Passkey/Telegram buttons, Welcome aboard + optional Inviter code)
- `strategies.html`, `tracker.html`, `settings.html`, `admin.html`, `dashboard.html`, `security.html`
- `assets/css/styles.css`, `assets/js/app.js`, `assets/js/supabase-client.js`, `assets/js/config.js`
- `supabase/schema.sql` (adds `inviter_code`, RLS policies, Realtime)
- `serve_preview.sh` (local preview runner)

## Quick Start
1. Run `./serve_preview.sh` or `python3 -m http.server 8080 --directory .`
2. Open `http://127.0.0.1:8080/index.html`
3. Run `supabase/schema.sql` in your Supabase SQL Editor.
