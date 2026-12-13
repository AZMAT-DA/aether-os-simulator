# Aether OS Simulator
**Learn. Simulate. Master.**

An interactive Operating Systems learning and simulation platform (React + Vite) for the CSC-301 Operating Systems course. The frontend works completely on its own; the Express/MongoDB API is optional.

## Features
- Theory library organised by topic, with reader view, bookmarks and a concept checklist.
- Ten simulators: CPU scheduling (FCFS, SJF, SRTF, Priority non-preemptive and preemptive, Round Robin), page replacement (FIFO, LRU, Optimal), Banker's algorithm (with request testing), memory allocation (First/Best/Worst Fit), paged address translation, segmentation, producer-consumer IPC, dining philosophers, disk scheduling (FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK) and file allocation (contiguous, linked, indexed).
- Live results: Gantt chart, metrics, frame trace, safety steps, partition bars and a disk map.
- Progress and bookmarks saved in the browser (localStorage).
- Dark and light themes, responsive layout.
- Optional Node/Express/MongoDB progress API.

## Requirements
Node.js 20 LTS or newer. MongoDB is only needed for the optional API.

## Run
```powershell
cd frontend
npm install
npm run dev
```
Open the URL Vite prints (normally http://localhost:5173).

Optional API:
```powershell
cd backend
copy .env.example .env
npm install
npm run dev
```
Health check: http://localhost:5000/api/health

## Production build
```powershell
cd frontend
npm run build
npm run preview
```

## Renaming the product
Edit `frontend/src/config.js`, the `<title>` in `frontend/index.html`, and the `name` fields in the two `package.json` files.

## Conventions
See `docs/ALGORITHMS.md`. Priority: lower number = higher priority. SJF is non-preemptive (use SRTF for the preemptive version). Preemptive algorithms only preempt for a strictly better process. Disk SCAN and C-SCAN travel to the disk edge; LOOK and C-LOOK stop at the last request; the C-SCAN/C-LOOK return jump can be counted or ignored with a checkbox. Matrices use semicolon-separated rows.

## Academic note
These are educational models in JavaScript. They do not run real kernel code. Verify assumptions against your instructor's conventions.
