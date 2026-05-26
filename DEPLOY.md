# AHA Contract-to-Close — Deploy Guide
## From zero to live URL in ~15 minutes

---

## Step 1: Supabase (free database)

1. Go to **https://supabase.com** → Sign up with Google
2. Click **"New project"**
   - Name: `aha-ctc`
   - Database password: pick something strong (save it)
   - Region: **US East (N. Virginia)** — closest to Atlanta
3. Wait ~2 minutes for it to spin up
4. Go to **SQL Editor** (left sidebar) → **New query**
5. Paste the entire contents of `schema.sql` → click **Run**
6. Go to **Project Settings** → **API Keys**
7. Copy two values — you'll need them in Step 3:
   - **Project URL** — found in the Data API page (looks like `https://abcdefgh.supabase.co`)
   - **Publishable key** — starts with `sb_publishable_...` (this is your anon key)

---

## Step 2: GitHub (host the code)

1. Go to **https://github.com** → Sign up or sign in
2. Click **"New repository"**
   - Name: `aha-ctc`
   - Keep it **Private**
   - Click **Create repository**
3. On your computer, open Terminal (Mac) or Command Prompt (Windows)
4. Navigate to this folder and run:

```bash
cd path/to/aha-ctc
git init
git add .
git commit -m "Initial AHA CTC app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/aha-ctc.git
git push -u origin main
```

---

## Step 3: Vercel (free hosting)

1. Go to **https://vercel.com** → Sign up with GitHub
2. Click **"Add New Project"** → Import your `aha-ctc` repo
3. Before clicking Deploy, click **"Environment Variables"** and add:

| Name | Value |
|------|-------|
| `REACT_APP_SUPABASE_URL` | your Project URL from Step 1 |
| `REACT_APP_SUPABASE_ANON_KEY` | your anon key from Step 1 |

4. Click **Deploy**
5. In ~2 minutes, Vercel gives you a URL like: `https://aha-ctc.vercel.app`

---

## Step 4: Share with your team

Send the URL to John, Max, Plamen, and anyone else on the team. No login required — the app is open to anyone with the link.

If you want to add a password layer later, Vercel has a "Password Protection" feature under Project Settings.

---

## Updating the app later

Whenever you want to make changes, just edit the code and run:

```bash
git add .
git commit -m "describe what you changed"
git push
```

Vercel auto-deploys within 60 seconds. No manual steps needed.

---

## If you get stuck

Common issues:
- **"Cannot read properties of undefined"** → Check your env variables are saved correctly in Vercel
- **Data not saving** → Make sure you ran the full `schema.sql` in Supabase SQL editor
- **App won't build** → Run `npm install` first, then `npm run build` to see the error
