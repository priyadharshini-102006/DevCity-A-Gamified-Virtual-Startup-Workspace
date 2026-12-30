# DevCity — Virtual Startup Workspace

A working full-stack app for the DevCity idea: sign up as a Founder, get a
virtual office (2D or full 3D), and click into rooms to reach real,
functional tools. All eight rooms from the original doc are implemented and
wired together with real data — nothing here is a fake screenshot or a
placeholder.

## What's actually working

| Room | What it does |
|---|---|
| 🏢 CEO Room | Company dashboard — live stats, task breakdown chart |
| 💻 Development Room | Projects + drag-and-drop Kanban board |
| 👥 HR Room | Employee CRUD, roles, salary, leave toggling |
| 📅 Meeting Room | Real-time team chat (Socket.io), multiple channels |
| 📈 Finance Room | Income/expense tracker, feeds the company's revenue figure |
| 📚 Knowledge Room | Team docs — create, search, view, delete |
| 🖥️ Server Room | Deployment history/log (simulated outcomes — see note below) |
| 🤖 AI Assistant | Real OpenAI chat, gated behind your own API key |

The last four rooms are **locked until your company reaches a certain level**
— this happens automatically as you use the app (see "How leveling works"
below), not manually.

Not included (would need paid infra or a lot more scope): a Git-style code
repository with diffs/PRs, and real video meetings (would need WebRTC). Notes
on how to extend into those are at the bottom.

## Tech stack

- **Frontend:** plain HTML, CSS, JavaScript — no build step, no npm install needed
- **3D:** Three.js — **bundled directly in the project** (`client/js/vendor/`), not loaded from a CDN, so it works even on networks that block CDN domains
- **Backend:** Node.js + Express
- **Database:** MongoDB (via Mongoose)
- **Real-time:** Socket.io (also self-hosted in `client/js/vendor/`)
- **Auth:** JWT + bcrypt password hashing
- **AI:** OpenAI API, called from the backend (your key never touches the browser)

## Folder structure

```
devcity/
├── client/                    # HTML/CSS/JS frontend (static, no build step)
│   ├── css/style.css
│   ├── js/api.js
│   ├── js/vendor/             # self-hosted three.min.js, OrbitControls.js, socket.io.min.js
│   └── *.html                 # one page per room, plus office.html / office3d.html hubs
├── server/                    # Express + MongoDB backend
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── sockets/
│   └── server.js
└── README.md
```

## 1. Prerequisites

- [Node.js](https://nodejs.org) 18+ installed
- MongoDB running locally **or** a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

## 2. Backend setup (in VS Code's terminal)

```bash
cd server
npm install
copy .env.example .env        # on Windows Command Prompt
# or: Copy-Item .env.example .env   (PowerShell)
```

Open the new `server/.env` file and fill in:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/devcity
JWT_SECRET=any_long_random_string_here
CLIENT_ORIGIN=http://127.0.0.1:5500

# Optional — only needed for the AI Assistant room to give real answers
OPENAI_API_KEY=
```

`JWT_SECRET` can't be left blank — the server will error on every login/signup
if it is. It can be any random string.

Start the server:
```bash
npm run dev
```
You should see:
```
MongoDB connected
DevCity server running on http://localhost:5000
```

## 3. Frontend setup

1. Install the **"Live Server"** VS Code extension.
2. Right-click `client/index.html` → **"Open with Live Server"**.
3. It opens at `http://127.0.0.1:5500` (matches `CLIENT_ORIGIN` above).

If Live Server opens on a different port, update `CLIENT_ORIGIN` in `.env`
to match, and restart the backend.

## 4. Try it out

1. Sign up as a Founder with a company name.
2. You land in the 2D office — click **"🧭 Enter 3D Office"** for the full 3D
   scene, or click straight into any unlocked room.
3. Add a couple of employees and complete a few tasks on the Kanban board —
   refresh the office page and watch more rooms unlock (see below).

## How leveling / room-unlocking works

`server/routes/dashboard.js` computes the company's level every time the
dashboard loads, from real usage:

- Level 2 — 2+ employees, or 3+ completed tasks
- Level 3 — 3+ employees **and** 5+ completed tasks → unlocks **Finance Room**
- Level 4 — 3+ projects created → unlocks **Knowledge Room**
- Level 5 — 15+ completed tasks → unlocks **Server Room** and **AI Assistant**

The level is saved to the `Company` document and both the 2D and 3D office
hubs read it fresh on every load — so rooms unlock automatically as your data
grows, no manual database edits needed. Want different thresholds? Edit the
`computeLevel()` function in `server/routes/dashboard.js`.

## The 3D office (`client/office3d.html`)

Built with Three.js, **bundled locally** in `client/js/vendor/` (not a CDN
link) so it works even behind school/college firewalls that block CDN
domains. Real touches, not decoration:

- Each room is a distinct 3D building, colored and labeled — click one to open its tool
- Locked rooms are dimmed and unclickable in 3D too, matching the 2D logic exactly
- Small amber dots wander the office floor — one per real employee, pulled live from `/api/dashboard`
- Drag to orbit, scroll to zoom, hover a building for a tooltip
- If anything fails to load, you'll see an actual error message on screen instead of an endless spinner

## Where to go next

- **Code Repository** — would need file storage (Cloudinary/S3) and a diff/version model. A solid "part 2" project on its own.
- **Video meetings** — needs a WebRTC provider (e.g. Daily.co, LiveKit). Wiring in a hosted SDK is far more realistic for a student project than building WebRTC signaling from scratch.
- **Real deployments** — `server/routes/deployments.js` currently simulates outcomes; swap it for a real CI/CD webhook (GitHub Actions, Render, Vercel) whenever you have something to actually deploy.

## Troubleshooting

- **"Could not reach the DevCity server"** → `npm run dev` isn't running, or something else is using port 5000 (`netstat -ano | findstr :5000` on Windows, then `taskkill /PID <pid> /F`).
- **`secretOrPrivateKey must have a value`** in the terminal → your `server/.env` is missing or `JWT_SECRET` is blank. Every time you extract this project into a *new* folder, you need to recreate `.env` there — it's intentionally not included in the zip.
- **MongoDB connection error** → check `MONGO_URI` in `.env`, and that MongoDB is actually running/not paused.
- **CORS errors in the browser console** → make sure `CLIENT_ORIGIN` in `.env` exactly matches the URL your frontend is served from.
- **3D Office stuck loading, or shows an error banner** → the error banner will now tell you exactly what failed. If it mentions `client/js/vendor/`, make sure that whole folder (three.min.js, OrbitControls.js) was copied along with the rest of `client/`.
