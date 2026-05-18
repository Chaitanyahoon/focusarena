<p align="center">
  <img src="https://github.com/Chaitanyahoon/FocusArena/blob/main/frontend/public/icon.png?raw=true" width="80" alt="FocusArena" />
</p>

<h1 align="center">FocusArena</h1>

<p align="center">
  <em>Your focus is the boss fight.</em>
</p>

<p align="center">
  <a href="https://focusarenaa.vercel.app/">
    <img src="https://img.shields.io/badge/Live%20App-Open-00EAFF?style=for-the-badge&logo=vercel&logoColor=white" alt="Live App" />
  </a>
  <img src="https://img.shields.io/github/v/release/Chaitanyahoon/FocusArena?label=Release&color=0A0F1E&style=for-the-badge" alt="Release" />
  <img src="https://img.shields.io/github/actions/workflow/status/Chaitanyahoon/FocusArena/ci.yml?label=CI&logo=github&style=for-the-badge" alt="CI" />
</p>

<p align="center">
  <a href="https://github.com/Chaitanyahoon/FocusArena/releases/latest/download/app-release.apk">Android APK</a>
  ·
  <a href="https://github.com/Chaitanyahoon/FocusArena/releases/latest/download/Focus.Arena.Setup.1.1.0.exe">Windows Installer</a>
  ·
  <a href="https://focusarenaa.vercel.app/">Web App</a>
</p>

---

## What It Is

FocusArena turns sustained focus into a boss fight. Start a timer → enter a Gate. Hold focus → deal damage. Break it → the boss heals. The desktop pill widget is your weapon — always on top, one click to draw.

No fake stats. No inventory management. Just lock in, hold focus, clear the gate.

## Downloads

| Platform | Size | Link |
|:--|:--|:--|
| **Web** | — | [focusarenaa.vercel.app](https://focusarenaa.vercel.app/) |
| **Android** | 68 MB | [app-release.apk](https://github.com/Chaitanyahoon/FocusArena/releases/latest/download/app-release.apk) |
| **Windows** | 101 MB | [Focus.Arena.Setup.exe](https://github.com/Chaitanyahoon/FocusArena/releases/latest/download/Focus.Arena.Setup.1.1.0.exe) |

## Structure

```
FocusArena/
├── backend/          .NET 8 · EF Core · MySQL · SignalR
├── frontend/         React 19 · Vite · Tailwind · Zustand
├── mobile/           Expo 54 · React Native · Zustand
├── desktop/          Electron · Vite · Framer Motion
└── .github/workflows/
    ├── ci.yml        type checks + builds on push/PR
    └── release.yml   APK + EXE on v* tags
```

## Quick Start

```bash
# Backend
cd backend/FocusArena.API
dotnet ef database update
dotnet run

# Frontend
cd frontend && npm install && npm run dev

# Mobile
cd mobile && npm install && npx expo start

# Desktop
cd desktop && npm install && npm run electron:dev
```

## Releases

```bash
git tag -a v1.2.0 -m "Release v1.2.0"
git push origin v1.2.0
```

CI builds APK + EXE and attaches them to the release automatically.

## License

MIT
