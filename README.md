# Manoj Tailor — Ladies Tailor & Custom Ethnic Boutique

Full-stack, mobile-responsive boutique web application built with **React (Vite)**, **TypeScript**, **Tailwind CSS**, **Lucide React**, and **Supabase** (PostgreSQL, Row Level Security, Auth, and Storage).

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Supabase (Recommended for Live Backend)**
   - Create a free project at [supabase.com](https://supabase.com).
   - Open **SQL Editor** in your Supabase Dashboard and execute the full contents of [`supabase/schema.sql`](./supabase/schema.sql). This creates:
     - Tables: `services`, `lookbook`, `reviews`, `orders`, `customer_measurements`, `boutique_settings`
     - Row Level Security (RLS) policies and secure RPCs (`create_customer_order`, `track_customer_order`)
     - Storage buckets: `lookbook-images` (public read, admin write/delete) and `reference-uploads` (public upload, admin read/delete)
     - Realistic Indian ladies tailoring seed data (services, lookbook, 8 approved reviews, sample orders, boutique settings)
   - In **Authentication → Users**, create an admin email/password user for `/admin`.
   - Copy `.env.example` to `.env` and fill in your Supabase URL and Anon Key:
     ```env
     VITE_SUPABASE_URL=https://your-project-id.supabase.co
     VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
     ```

3. **Run the Development Server**
   ```bash
   npm run dev
   ```

> **Local Preview Mode:** If `.env` is not yet configured, the application runs cleanly with localStorage-backed seed data so you can preview and test every storefront and admin workflow immediately.
