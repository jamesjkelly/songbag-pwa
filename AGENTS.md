# AGENTS.md — American & Irish Songbag PWA

## Project Overview

A zero-dependency Progressive Web App (PWA) for organizing and practicing American and Irish banjo & singing repertoire. Runs as pure static HTML, CSS, and vanilla JavaScript with offline support via `localStorage` and a cache-first Service Worker.

## Architecture & File Map

- `index.html` — Single-page app shell, GA4 `gtag.js` loader, Quick-Add bar, Library sidebar, Hybrid Viewer (iframe + Local Snapshot Copy), Song Editor modal, and Chrome Bookmarklet modal.
- `styles.css` — Responsive, zero-dependency styling (mobile-first + desktop two-column layout, print/reading controls, high-contrast warm acoustic palette).
- `app.js` — All client-side state, `localStorage` persistence, URL/Web Share Target ingestion, draggable Bookmarklet generator, Hybrid Viewer logic, practice tracking, JSON export/import, PWA install prompt handling, and offline-safe GA4 event queue.
- `manifest.json` — Web App Manifest with standalone display, 192x192 & 512x512 icons, and `share_target` configuration.
- `sw.js` — Cache-first Service Worker strictly scoped to local app shell files.
- `icons/icon-192.png` & `icons/icon-512.png` — PWA launcher icons.

## Hard Constraints

1. **Zero Build Step**: Do not add npm packages, bundlers, or external CSS frameworks. The only pinned external library is `abcjs@6.4.4` loaded via CDN in `index.html` and cached by `sw.js` for offline SVG sheet music rendering and tempo audio preview. Keep all local asset references relative (`./...`) for GitHub Pages compatibility.
2. **XSS Prevention & URL Validation**:
   - Escape all user-supplied and external strings before inserting into HTML (`escapeHtml`), or prefer DOM `textContent`.
   - Validate all external song URLs to allow only `http:` and `https:` protocols before assigning to `href` or `iframe.src`. Never allow `javascript:`, `data:`, or `vbscript:` URLs.
   - Always render external song sites inside a sandboxed `<iframe>` with `referrerpolicy="no-referrer"`.
3. **Service Worker Caching Policy (`sw.js`)**:
   - Use a **cache-first** strategy exclusively for the explicit `APP_SHELL_FILES` allowlist on the same origin plus the single pinned `abcjs@6.4.4` CDN URL (`https://cdn.jsdelivr.net/npm/abcjs@6.4.4/dist/abcjs-basic-min.js`).
   - **Never** cache third-party song sites (e.g., `thesession.org`, `chordie.com`, `bluegrass.com`, external PDFs) or analytics endpoints (`googletagmanager.com`, `google-analytics.com`).
   - Increment `CACHE_NAME` whenever app shell assets change.
4. **Google Tag Manager, Consent Mode v2 & Offline Queue**:
   - Container ID: `GTM-WQ66LCQ`.
   - `index.html` `<head>` initializes `window.dataLayer`, `gtag()`, and Google Consent Mode v2 defaults (`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage` all `'denied'`, `wait_for_update: 500`) BEFORE loading `GTM-WQ66LCQ`.
   - Consent preference is persisted in `localStorage` under `songbag_consent_v1` (`'granted'` | `'denied'`). Returning users with `'granted'` trigger an immediate `gtag('consent', 'update', { analytics_storage: 'granted' })` before GTM loads.
   - Users can accept, decline, or revisit their choice anytime via the footer "Privacy Settings" link without blocking browsing, local edits, or offline practice.
   - Automatically enable `debug_mode: true` when running on `localhost`, `127.0.0.1`, or `[::1]`.
   - Queue events in `localStorage` (`ga_event_queue`) when offline or before consent/GTM is ready, flush on accept or `'online'` when granted, and clear `ga_event_queue` immediately on decline so no declined events are stored or sent.
   - Allowed events: `pwa_launch`, `pwa_installed`, `song_added`, `song_opened`, `iframe_blocked_fallback`, `song_practiced`, `songbag_exported`, `songbag_imported`.
   - **Never** transmit lyrics, chords, tabs, ABC notation, personal notes, song titles, full URLs with query strings, or any PII in analytics payloads. Keep the payload allowlist enforcement in `trackEvent()`.

## Data Storage (`localStorage`)

- `songbag_songs_v1` — JSON array of song objects:
  - `id`, `title`, `url`, `pdfUrl` (optional `http:`/`https:` sheet music PDF link), `tradition` (`"American"` | `"Irish"`), `genre`, `key`, `tuning` (`"Open G"` | `"Double C"` | `"Sawmill"` | `"Standard"`), `capo` (number), `bpm` (number | null), `notes`, `snapshot` (lyrics/chords/tabs/ABC), `favorite` (boolean), `practiceCount` (number), `lastPracticedAt` (ISO string | null), `createdAt` (ISO string), `updatedAt` (ISO string).
- `songbag_prefs_v1` — Reader preferences (`fontSize`, `monospace`, `preferredView`).
- `songbag_consent_v1` — Analytics consent preference (`"granted"` | `"denied"`).
- `ga_event_queue` — Offline GA4 event queue (capped at 100 events; cleared on decline).

## Local Development & Verification

Serve locally with any static HTTP server (required for Service Worker & Web Share / PWA APIs):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

### Quick Test Checklist
- Test `?add=1&url=https://thesession.org/tunes/55&title=The%20Kesh&text=G2G%20BAB` to verify bookmarklet/share ingestion and URL cleanup.
- Test Hybrid Viewer switching between Live Web (sandboxed iframe) and Local Snapshot Copy, and verify the "Open Original" fallback triggers `iframe_blocked_fallback`.
- Test offline mode in DevTools (Network -> Offline): app shell loads from cache, Local Snapshot Copy remains readable, and GA4 events queue in `localStorage` and flush when returning online.
- Test JSON Export and JSON Import round-trip.
- Verify zero console errors and `node --check app.js sw.js`.
