# Paisa – Expense Tracker (Progressive Web App)

An installable, offline-first personal expense tracker. Add expenses, see the month's total against a budget, view a category breakdown, and export to CSV. Data stays on the device.

## 1. Adaptive vs Dedicated (Native) vs Progressive Web App

| Aspect | Adaptive Web App | Dedicated (Native) App | Progressive Web App |
|---|---|---|---|
| What it is | Website whose layout/content adapts to the device (server- or client-side detection) | App built for one OS (Kotlin/Java for Android, Swift for iOS) and installed from a store | Web app enhanced with manifest + service worker so it installs and works offline |
| Technologies | HTML, CSS, JS, device detection | Kotlin, Swift, Android Studio, Xcode | HTML, CSS, JS, Service Worker, Web App Manifest, HTTPS |
| Codebase | One site, multiple layouts | Separate codebase per platform | Single codebase for all platforms |
| Installation | None (browser only) | App Store / Play Store | "Add to Home Screen" / Install button, no store needed |
| Offline use | No | Yes | Yes (cached via service worker) |
| Device access | Limited | Full (sensors, Bluetooth, contacts, background tasks) | Good and growing (camera, geolocation, push, storage); limited on iOS |
| Performance | Depends on network | Best | Near-native for most apps |
| Updates | Instant (server) | User must update from store | Instant (service worker updates silently) |
| Dev cost and time | Low | High | Low to medium |
| Discoverability | SEO | Store search | SEO and installable |
| Best for | Content sites that must look right on every screen | Games, AR, heavy hardware use | Business and utility apps needing reach, offline use and low cost |

## 2. The application

Domain: Expense Tracker. Files:

- `index.html` – app shell and semantic markup
- `styles.css` – responsive, mobile-first styling with dark mode
- `app.js` – app logic (add/delete, totals, budget, category chart, CSV export, install prompt)
- `sw.js` – service worker (cache-first app shell, offline support)
- `manifest.webmanifest` – name, icons, theme, standalone display
- `icons/` – 192px, 512px PNG and SVG icons

## 3. Technology justification

| Technology | Why it was chosen |
|---|---|
| HTML5 | Semantic, accessible structure; works on every browser. |
| CSS3 (Flexbox/Grid, media queries, custom properties) | Responsive layout with no framework, small payload, automatic dark mode. |
| Vanilla JavaScript (ES6+) | The app is small; no framework means no build step and fast load, which suits offline caching. |
| Service Worker + Cache API | Gives offline access, fast repeat loads and silent updates, the core of a PWA. |
| Web App Manifest | Makes the app installable with its own icon and full-screen standalone window. |
| localStorage | Simple, synchronous and offline by default; enough for a personal list of expenses. For larger data, switch to IndexedDB. |
| HTTPS (GitHub Pages) | Required for service workers; GitHub Pages is free and gives HTTPS automatically. |
| Git/GitHub | Version control and free static hosting. |

A PWA fits this domain because an expense tracker needs to work anywhere without signal, be quick to open from the home screen, and run on both Android and iOS without paying for two native codebases or store fees.

## Run locally

Service workers need `http://localhost` or HTTPS, so do not open the file directly.

    python3 -m http.server 8000
    # open http://localhost:8000

Test: open DevTools > Application to see the manifest and service worker, tick "Offline" and reload; the app still works. Lighthouse > PWA audit should pass the installable checks.

## Deploy to GitHub Pages

    git init
    git add .
    git commit -m "Paisa PWA"
    git branch -M main
    git remote add origin https://github.com/<your-username>/paisa-pwa.git
    git push -u origin main

Then in the repo go to Settings > Pages > Source: `main` branch, `/ (root)`. The live URL will be `https://<your-username>.github.io/paisa-pwa/`.
