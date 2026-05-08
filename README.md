# HireBot — Deployment Guide

## What's in this folder
```
hirebot-server/
├── server.js       ← Node.js backend (proxies Anthropic API calls)
├── index.html      ← Frontend (WhatsApp-style chat UI)
├── package.json    ← Project config
└── README.md       ← This file
```

---

## Step 1 — Test locally first (2 minutes)

Open your terminal in this folder and run:

```bash
# Set your API key (Mac/Linux)
export ANTHROPIC_API_KEY=sk-ant-your-key-here

# Set your API key (Windows)
set ANTHROPIC_API_KEY=sk-ant-your-key-here

# Start the server
node server.js
```

You should see:
```
✅  HireBot server running on http://localhost:3000
```

Open http://localhost:3000 in your browser — the bot should work with no API key field needed.

---

## Step 2 — Deploy to Railway (free, 5 minutes)

Railway gives you a live public URL for free (low usage).

### 2a — Push to GitHub first

```bash
# In the hirebot-server folder:
git init
git add .
git commit -m "HireBot initial deploy"
```

Then:
1. Go to github.com → New repository → name it `hirebot-server`
2. Follow the "push existing repo" commands GitHub shows you

### 2b — Deploy on Railway

1. Go to railway.app → Sign up (free, use GitHub login)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your `hirebot-server` repo
4. Railway auto-detects Node.js and deploys it

### 2c — Add your API key on Railway

1. In Railway dashboard → your project → "Variables" tab
2. Click "New Variable"
3. Name: `ANTHROPIC_API_KEY`
4. Value: `sk-ant-your-actual-key-here`
5. Click Add → Railway auto-restarts your server

### 2d — Get your public URL

1. In Railway → your project → "Settings" tab → "Domains"
2. Click "Generate Domain"
3. You get a URL like: `https://hirebot-server-production.up.railway.app`

That's your shareable link. Send it to MSME clients — no API key needed on their end.

---

## Cost estimate (Railway free tier)

Railway free tier includes $5 credit/month.
For low-usage demos (~50 sessions/month), this costs approximately $0.

Anthropic API cost per full interview session: ~$0.01–0.03 (very cheap).

---

## Security note

This setup is fine for demos. For a production product with many users,
add rate limiting (e.g. 5 sessions per IP per day) to prevent API abuse.
