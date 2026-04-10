# Daily ✦ — Your Life Dashboard

A punchy, fast MERN todo app with sections (Fitness, Mindfulness, Hobby + custom), 
section-wise progress, streaks, carry-forward, and a full stats view.

---

## Stack

| Layer     | Tech                                      |
|-----------|-------------------------------------------|
| Frontend  | React 18 + Vite + TailwindCSS             |
| State     | TanStack Query (cache) + Zustand (UI)     |
| Animation | Framer Motion                             |
| Charts    | Recharts                                  |
| Backend   | Node.js + Express                         |
| Database  | MongoDB Atlas (free)                      |
| Deploy    | Vercel (frontend) + Render (backend)      |

---

## Project Structure

```
dailytodo/
├── backend/
│   ├── src/
│   │   ├── models/       # Task, Section, DayLog
│   │   ├── routes/       # tasks, sections, logs, stats
│   │   ├── middleware/   # userId extractor
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/          # axios client + API functions
│   │   ├── components/   # TaskItem, AddTask, CarryModal, SectionManager
│   │   ├── pages/        # TodayPage, ProgressPage, DelayedPage
│   │   ├── store/        # Zustand store
│   │   ├── utils/        # date helpers, motivational messages
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── render.yaml
```

---

## Step 1 — MongoDB Atlas (free database)

1. Go to **https://cloud.mongodb.com** → sign up free
2. Create a new project → Build a Database → **Free (M0)**
3. Choose a region close to you → Create
4. Under Security → **Database Access** → Add a user (username + password, save these)
5. Under Security → **Network Access** → Add IP Address → **Allow Access from Anywhere** (0.0.0.0/0)
6. Go to **Database** → Connect → **Drivers** → copy the connection string
   - It looks like: `mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true`
   - Replace `<password>` with your actual password
   - Add `/dailytodo` before the `?`: `mongodb+srv://username:password@cluster.mongodb.net/dailytodo?retryWrites=true`
7. Save this URI — you'll need it in Step 3

---

## Step 2 — Push to GitHub

1. Go to **github.com** → New repository → name it `dailytodo` → Create
2. In VS Code terminal:

```bash
cd dailytodo
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/YOURUSERNAME/dailytodo.git
git push -u origin main
```

---

## Step 3 — Deploy Backend on Render (free)

1. Go to **https://render.com** → sign up with GitHub
2. New → **Web Service** → Connect your `dailytodo` repo
3. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
4. Add Environment Variables:
   - `MONGODB_URI` = your Atlas connection string from Step 1
   - `CLIENT_URL` = `https://your-vercel-app.vercel.app` (fill in after Step 4)
   - `NODE_ENV` = `production`
5. Click **Create Web Service**
6. Wait ~2 minutes → you'll get a URL like `https://dailytodo-backend.onrender.com`
7. Test it: open `https://dailytodo-backend.onrender.com/api/health` — should return `{"status":"ok"}`

---

## Step 4 — Deploy Frontend on Vercel

1. Go to **https://vercel.com** → Import your `dailytodo` GitHub repo
2. Settings:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variable:
   - `VITE_API_URL` = `https://your-render-url.onrender.com/api`
4. Click **Deploy**
5. You'll get a URL like `https://dailytodo-xyz.vercel.app`

---

## Step 5 — Update CORS on Render

1. Go back to Render → your backend service → Environment
2. Update `CLIENT_URL` to your actual Vercel URL
3. Render redeploys automatically

---

## Running Locally

```bash
# Backend
cd backend
npm install
cp .env.example .env
# fill in MONGODB_URI in .env
npm run dev

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env
# set VITE_API_URL=http://localhost:5000/api
npm run dev
```

Open http://localhost:5173

---

## Features

- **Today** — add tasks, assign to sections, check off, save day
- **Sections** — Fitness 🏋️, Mindfulness 🧘, Hobby 🎨 + create your own with custom emoji/color
- **Section progress pills** — see per-section score live on Today screen
- **Motivational messages** — changes based on your completion rate
- **Carry forward** — at day save, pick which unfinished tasks move to tomorrow
- **Progress** — week/month/year bar chart, overall stats, per-section breakdown with individual streaks
- **Delayed** — track never-done tasks, carried tasks, and tasks done late
- **Optimistic updates** — UI updates instantly, no waiting for server
- **Cross-device sync** — same device ID = same data everywhere

---

## How data identity works

No login required. On first load, a unique ID is generated and stored in localStorage.
Every API request sends this ID as `x-user-id` header. Your data is tied to this ID.

**To sync across devices**: open DevTools → Application → Local Storage → copy `daily_uid`
value → paste it into the same key on your other device.

---

## Notes

- Render free tier **spins down after 15 min of inactivity** — first request after sleep takes ~30s. Upgrade to $7/mo paid plan to avoid this.
- MongoDB Atlas free tier gives 512MB storage — plenty for years of personal use.
- All data is yours, stored in your own Atlas cluster.
