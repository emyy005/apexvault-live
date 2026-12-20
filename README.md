# ApexVault Capital — Complete Production Bundle (v9)

## Included Features
- **Public Overview (`index.html`):** Dark-emerald & metallic-gold aesthetic, live Chart.js Doughnut Allocation Pie Chart & 7D/30D/90D Performance Line Chart, Public Proof-of-Settlement Ledger, and 500-Account Auto-Scrolling Sample Feed.
- **Admin Ops & CMS (`admin.html`):** Pending Deposit Approval with **automatic invoice generation (`public.invoices`)**, Outbound Withdrawal Settlement, Client Email & Invoice Generator, DEMO badge ON/OFF toggle, AI Firewall Output Editor, Live CMS Wording Editor, Global Announcements, and Custody Wallet Management.
- **Client Portal (`auth.html`, `dashboard.html`, `custody.html`, `portfolio.html`, `security.html`):** Full Supabase auth with password reset, deposit/withdrawal forms, vault strategies, and multi-chain read-only watchlist.
- **Python AI Firewall (`firewall/ai_firewall.py`):** FastAPI bot-detection middleware with configurable static summary output (`/api/firewall/ai-output`, `/api/firewall/status`).
- **Safe Database Schema (`supabase_schema.sql`):** Idempotent PostgreSQL migration with Row-Level Security (RLS) including `public.invoices`.
