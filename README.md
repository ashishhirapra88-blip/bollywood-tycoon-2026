# Bollywood Tycoon 2026

A deep, menu-driven Bollywood & Global Film Industry Tycoon built with **React, TypeScript, Tailwind CSS, Capacitor (Android), and PWA support**. All game state saves automatically to `localStorage`.

## Included Game Features
- **Starting Setup:** January 2026 (`Wk 1 · Jan 2026`) · **$100,000,000,000 ($100B)** starting treasury.
- **Unified Avatar & Role Switching:** Act, direct, produce, head a studio, and run a distribution/cinema empire with one character. Unlock & upgrade roles from Tier 1 to 5.
- **$1/Point Skill System (0–100):** Acting, Directing, Producing/Business, Scriptwriting, Action/Stunt Choreography, and Social Media Clout ($100 maxes any skill).
- **Studio Ownership & Departments (Lv 1–10):** Found your own studio or acquire an established banner, then upgrade VFX & CGI, Sound Design & Music Label, Marketing & PR Agency, Casting & Talent Academy, and Set Design & Production Lots.
- **Cinema Chains & Distribution:** Expand multiplexes & IMAX screens across 4 India markets (Mumbai, Delhi NCR, South India, Tier-2) and 4 International markets (North America, UK, Middle East, China). Self-distribute your own films (100% net kept) or bid to distribute rival Bollywood & Hollywood releases for fees.
- **Social Media Dashboard:** Track followers across Instagram, X, YouTube & Fanclubs, launch PR campaigns, hijack trending hashtags, and boost opening-weekend box office multipliers.
- **Movie Production & Global Box Office:** Full greenlight wizard (genre, budget, cast/director, Pan-India/Worldwide/IMAX/Festival release), dynamic **Trade Wire** ticker, rival Bollywood (YRF, Dharma, Red Chillies, Maddock, Excel, T-Series) & Hollywood (Warner Bros., Universal, Disney, A24) studios, and Worldwide Box Office Leaderboard.

---

## Option 1: Install as an Android APK (No Android Studio Needed!)

1. Create a new GitHub repository and push this `bollywood-tycoon` folder to `main`.
2. Open your repository on GitHub (works right on your phone browser!) and go to the **Actions** tab.
3. The **Build Android APK** workflow runs automatically on every push to `main` (or tap **Run workflow** manually).
4. Once it turns green, open the workflow run and download **`app-debug.apk`** from the **Artifacts** section.
5. Unzip it on your phone, tap `app-debug.apk`, allow **"Install from unknown sources"** if prompted, and play **Bollywood Tycoon 2026** natively!

- **App Name:** `Bollywood Tycoon 2026`
- **Package ID:** `com.bollywood.tycoon2026`

## Option 2: Instant Install in Mobile Chrome (PWA)

Deploy the built `dist/` folder to any HTTPS host (GitHub Pages, Netlify, Vercel, Cloudflare Pages), open it in **Chrome on Android**, and tap **⋮ → Add to Home Screen / Install app**. The included `manifest.webmanifest` and `sw.js` service worker enable full-screen standalone launch and offline play.

## Local Development

```bash
npm install
npm run dev        # local dev server
npm run build      # production build to dist/
npm run cap:add    # generate android/ folder locally (first time)
npm run cap:sync   # build web app & sync into android/
```
