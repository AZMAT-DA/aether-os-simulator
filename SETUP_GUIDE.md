# Windows Setup Guide

1. Install Node.js LTS from https://nodejs.org/ and VS Code from https://code.visualstudio.com/.
2. Check in PowerShell: `node -v` and `npm -v`.
3. Extract the zip, open the `Aether-OS-Simulator` folder in VS Code (File → Open Folder), then Terminal → New Terminal.
4. Run:
```powershell
cd frontend
npm install
npm run dev
```
5. Open http://localhost:5173.

## Optional backend
```powershell
cd backend
copy .env.example .env
npm install
npm run dev
```

## Troubleshooting
- **node/npm not recognized:** reinstall Node and restart the terminal.
- **Port 5173 busy:** `npm run dev -- --port 5174`.
- **Blank page:** open the browser console and fix the first error shown.
- **MongoDB errors:** the frontend does not need MongoDB; leave the backend off.
