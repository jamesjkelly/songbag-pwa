/* American & Irish Songbag PWA — Zero-Dependency Application Logic */
'use strict';

(function songbagApp() {
  const STORAGE_KEYS = {
    SONGS: 'songbag_songs_v1',
    PREFS: 'songbag_prefs_v1',
    GA_QUEUE: 'ga_event_queue',
    CONSENT: 'songbag_consent_v1'
  };

  const GTM_CONTAINER_ID = window.GTM_CONTAINER_ID || 'GTM-WQ66LCQ';
  const GA_MEASUREMENT_ID = window.GA_MEASUREMENT_ID || 'G-XXXXXXXXXX';
  const GA_QUEUE_MAX = 100;

  const GA_ALLOWED_EVENTS = new Set([
    'pwa_launch',
    'pwa_installed',
    'song_added',
    'song_opened',
    'iframe_blocked_fallback',
    'song_practiced',
    'songbag_exported',
    'songbag_imported'
  ]);

  // Strict parameter allowlist: guarantees lyrics, chords, notes, titles, full URLs, and PII are never sent.
  const GA_ALLOWED_PARAMS = new Set([
    'launch_mode',
    'is_online',
    'method',
    'source',
    'tradition',
    'tuning',
    'has_url',
    'has_snapshot',
    'view_mode',
    'reason',
    'host',
    'practice_count',
    'song_count',
    'import_mode',
    'queued_offline',
    'debug_mode'
  ]);

  const VALID_TRADITIONS = ['American', 'Irish'];
  const VALID_TUNINGS = ['Open G', 'Double C', 'Sawmill', 'Standard'];

  const FONT_MIN = 12;
  const FONT_MAX = 32;
  const FONT_DEFAULT = 16;

  // ---------- Starter Repertoire (public domain classics, seeded only on first launch) ----------
  function createStarterSongs() {
    const now = new Date().toISOString();
    return [
      {
        id: generateId(),
        title: 'Cripple Creek',
        url: 'https://www.chordie.com/',
        tradition: 'American',
        genre: 'Old-Time',
        key: 'A',
        tuning: 'Open G',
        capo: 2,
        bpm: 120,
        favorite: true,
        practiceCount: 0,
        lastPracticedAt: null,
        notes: 'Capo 2 (spike 5th string at 7th fret) for key of A. Keep right-hand thumb steady on the slide in the A part.',
        snapshot: [
          'Cripple Creek (Traditional — Open G, Capo 2 for A)',
          'Chords (relative to G):  A-part: | G | G | C G | D G |   B-part: | G | G | G D | G |',
          '',
          '[Verse 1]',
          'G',
          'I got a gal at the head of the creek,',
          'C        G          D          G',
          'Goin\' up to see her \'bout the middle of the week.',
          'G',
          'Kiss her on the mouth, just as sweet as any wine,',
          'C          G             D          G',
          'Wraps herself around me like a sweet potato vine.',
          '',
          '[Chorus]',
          'G',
          'Goin\' up Cripple Creek, goin\' in a run,',
          'G                     D        G',
          'Goin\' up Cripple Creek to have some fun.',
          '',
          '[Basic Clawhammer A-Part Sketch (gDGBD)]',
          'd |---0---0---|---2---0---|---0-------|-----------|',
          'B |---0---0---|---1---0---|---0-------|---0-------|',
          'G |-2s4-------|-0---------|-2p0-------|---0-------|',
          'D |-----------|-----------|-----2-0---|-----------|',
          'g |-----0---0-|-----0---0-|---------0-|-----0---0-|'
        ].join('\n'),
        createdAt: now,
        updatedAt: now
      },
      {
        id: generateId(),
        title: 'The Kesh Jig',
        url: 'https://thesession.org/tunes/55',
        tradition: 'Irish',
        genre: 'Irish Jig',
        key: 'G',
        tuning: 'Standard',
        capo: 0,
        bpm: 112,
        favorite: true,
        practiceCount: 0,
        lastPracticedAt: null,
        notes: 'Classic 6/8 session opener. Emphasize the downbeat of each triplet (ONE-two-three FOUR-five-six).',
        snapshot: [
          'X: 1',
          'T: The Kesh Jig',
          'R: jig',
          'M: 6/8',
          'L: 1/8',
          'K: Gmaj',
          '|: G3 GAB | ABA ABd | edd gdd | edB dBA |',
          '   G3 GAB | ABA ABd | edd gdB | AGF G3 :|',
          '|: B3 dBd | ege dBG | B3 dBG | ABA AGA |',
          '   B3 dBd | ege dBd | gfg aga | bgf g3 :|'
        ].join('\n'),
        createdAt: now,
        updatedAt: now
      },
      {
        id: generateId(),
        title: 'Cluck Old Hen',
        url: 'https://thesession.org/tunes/2233',
        tradition: 'American',
        genre: 'Old-Time',
        key: 'A',
        tuning: 'Sawmill',
        capo: 2,
        bpm: 116,
        favorite: false,
        practiceCount: 0,
        lastPracticedAt: null,
        notes: 'Sawmill / Mountain Minor (gDGCD), capo 2 for A modal. Strong accent on the flat 7th (F natural relative to G).',
        snapshot: [
          'Cluck Old Hen (Traditional — Sawmill Tuning gDGCD, Capo 2)',
          'Modal feel: G5 / F / G5',
          '',
          '[Chorus]',
          'Cluck old hen, cluck and sing,',
          'Ain\'t laid an egg since way last spring.',
          'Cluck old hen, cluck and squall,',
          'Ain\'t laid an egg since way last fall.',
          '',
          '[Verse]',
          'My old hen\'s a good old hen,',
          'She lays eggs for the railroad men.',
          'Sometimes one, sometimes two,',
          'Sometimes enough for the whole darn crew.'
        ].join('\n'),
        createdAt: now,
        updatedAt: now
      },
      {
        id: generateId(),
        title: 'Whiskey Before Breakfast',
        url: 'https://thesession.org/tunes/104',
        tradition: 'American',
        genre: 'Bluegrass',
        key: 'D',
        tuning: 'Double C',
        capo: 2,
        bpm: 114,
        favorite: false,
        practiceCount: 0,
        lastPracticedAt: null,
        notes: 'Double C (gCGCD) with capo 2 = Double D. Watch the Em -> A7 turnaround in the B part.',
        snapshot: [
          'Whiskey Before Breakfast — Key of D (Double C, Capo 2)',
          '',
          'A Part: | D | D | G | D |  | D | Bm | A | A |',
          '        | D | D | G | D |  | G | D  | A | D |',
          '',
          'B Part: | D | D | Em | Em |  | A | A | D | D |',
          '        | D | G | D  | Bm |  | G | D | A | D |',
          '',
          'X: 1',
          'T: Whiskey Before Breakfast',
          'R: reel',
          'M: 4/4',
          'L: 1/8',
          'K: Dmaj',
          '|: A,B,DE D2DE | F2BF AFEF | G2BG F2AF | EDEF EDB,D |',
          '   A,B,DE D2DE | F2BF AFEF | G2BG F2AF | EDEF D4 :|'
        ].join('\n'),
        createdAt: now,
        updatedAt: now
      },
      {
        id: generateId(),
        title: 'The Star of the County Down',
        url: 'https://www.bluegrass.com/',
        tradition: 'Irish',
        genre: 'Irish Ballad',
        key: 'Em',
        tuning: 'Standard',
        capo: 0,
        bpm: 96,
        favorite: false,
        practiceCount: 0,
        lastPracticedAt: null,
        notes: 'Steady ballad lilt. Sing verses with light backup strum, swell dynamically on the chorus.',
        snapshot: [
          'The Star of the County Down (Traditional Irish Ballad)',
          'Key: Em',
          '',
          '[Verse 1]',
          '     Em                 G      D',
          'Near Banbridge town in the County Down,',
          '    Em             Bm',
          'One morning last July,',
          '       Em             G      D',
          'From a boreen green came a sweet colleen,',
          '    Em        D      Em',
          'And she smiled as she passed me by.',
          '',
          '[Chorus]',
          '         G             D',
          'From Bantry Bay up to Derry Quay,',
          '     Em              Bm',
          'And from Galway to Dublin town,',
          '   Em                  G        D',
          'No maid I\'ve seen like the brown colleen,',
          '         Em      D      Em',
          'That I met in the County Down.'
        ].join('\n'),
        createdAt: now,
        updatedAt: now
      }
    ];
  }

  // ---------- State ----------
  const state = {
    songs: [],
    selectedSongId: null,
    viewMode: 'snapshot', // 'snapshot' | 'iframe' | 'pdf'
    localSubMode: 'lyrics', // 'sheet' | 'abc' | 'lyrics'
    abcVisualObjs: null,
    abcSynth: null,
    abcAudioContext: null,
    abcIsPlaying: false,
    abcStopTimer: null,
    filters: {
      search: '',
      tradition: 'all',
      tuning: 'all',
      favoritesOnly: false,
      sort: 'updated'
    },
    prefs: {
      fontSize: FONT_DEFAULT,
      monospace: false,
      preferredView: 'snapshot'
    },
    deferredInstallPrompt: null,
    pendingImportSongs: null,
    gaDynamicLoadStarted: false
  };

  // ---------- DOM Cache ----------
  const dom = {
    networkStatus: document.getElementById('network-status'),
    btnInstallPwa: document.getElementById('btn-install-pwa'),
    btnOpenBookmarklet: document.getElementById('btn-open-bookmarklet'),
    btnExportJson: document.getElementById('btn-export-json'),
    btnImportJson: document.getElementById('btn-import-json'),
    importFileInput: document.getElementById('import-file-input'),
    btnNewSong: document.getElementById('btn-new-song'),

    quickAddForm: document.getElementById('quick-add-form'),
    quickUrl: document.getElementById('quick-url'),
    quickTitle: document.getElementById('quick-title'),
    quickTradition: document.getElementById('quick-tradition'),
    quickTuning: document.getElementById('quick-tuning'),

    searchInput: document.getElementById('search-input'),
    filterTradition: document.getElementById('filter-tradition'),
    filterTuning: document.getElementById('filter-tuning'),
    sortSongs: document.getElementById('sort-songs'),
    btnFilterFavorites: document.getElementById('btn-filter-favorites'),
    songCount: document.getElementById('song-count'),
    songList: document.getElementById('song-list'),

    viewerEmpty: document.getElementById('viewer-empty'),
    btnEmptyNew: document.getElementById('btn-empty-new'),
    btnEmptyBookmarklet: document.getElementById('btn-empty-bookmarklet'),

    viewerActive: document.getElementById('viewer-active'),
    btnToggleFavorite: document.getElementById('btn-toggle-favorite'),
    viewTitle: document.getElementById('view-title'),
    viewMetaPills: document.getElementById('view-meta-pills'),
    btnMarkPracticed: document.getElementById('btn-mark-practiced'),
    viewPracticeCount: document.getElementById('view-practice-count'),
    btnOpenPdfTop: document.getElementById('btn-open-pdf-top'),
    btnOpenOriginalTop: document.getElementById('btn-open-original-top'),
    btnEditSong: document.getElementById('btn-edit-song'),
    btnDeleteSong: document.getElementById('btn-delete-song'),
    viewLastPracticed: document.getElementById('view-last-practiced'),

    tabSnapshot: document.getElementById('tab-snapshot'),
    tabIframe: document.getElementById('tab-iframe'),
    tabPdf: document.getElementById('tab-pdf'),
    paneSnapshot: document.getElementById('pane-snapshot'),
    paneIframe: document.getElementById('pane-iframe'),
    panePdf: document.getElementById('pane-pdf'),

    subtabSheet: document.getElementById('subtab-sheet'),
    subtabAbc: document.getElementById('subtab-abc'),
    subtabLyrics: document.getElementById('subtab-lyrics'),
    btnPlayAbc: document.getElementById('btn-play-abc'),
    btnPrintSheet: document.getElementById('btn-print-sheet'),

    readerToolbar: document.getElementById('reader-toolbar'),
    btnFontDec: document.getElementById('btn-font-dec'),
    btnFontInc: document.getElementById('btn-font-inc'),
    btnFontReset: document.getElementById('btn-font-reset'),
    fontSizeLabel: document.getElementById('font-size-label'),
    toggleMonospace: document.getElementById('toggle-monospace'),
    btnQuickEditSnapshot: document.getElementById('btn-quick-edit-snapshot'),
    sheetMusicContainer: document.getElementById('sheet-music-container'),
    abcPaper: document.getElementById('abc-paper'),
    abcFallbackNotice: document.getElementById('abc-fallback-notice'),
    abcFallbackMessage: document.getElementById('abc-fallback-message'),
    btnAbcFallbackText: document.getElementById('btn-abc-fallback-text'),
    viewSnapshot: document.getElementById('view-snapshot'),
    snapshotEmptyHint: document.getElementById('snapshot-empty-hint'),
    btnAddSnapshotNow: document.getElementById('btn-add-snapshot-now'),
    viewNotes: document.getElementById('view-notes'),

    iframeFallbackBanner: document.getElementById('iframe-fallback-banner'),
    iframeHostLabel: document.getElementById('iframe-host-label'),
    btnIframeOpenOriginal: document.getElementById('btn-iframe-open-original'),
    btnSwitchToSnapshot: document.getElementById('btn-switch-to-snapshot'),
    iframeOfflineNotice: document.getElementById('iframe-offline-notice'),
    btnOfflineToSnapshot: document.getElementById('btn-offline-to-snapshot'),
    iframeNoUrlNotice: document.getElementById('iframe-no-url-notice'),
    btnAddUrlNow: document.getElementById('btn-add-url-now'),
    iframeContainer: document.getElementById('iframe-container'),
    songIframe: document.getElementById('song-iframe'),

    pdfBanner: document.getElementById('pdf-banner'),
    pdfHostLabel: document.getElementById('pdf-host-label'),
    btnPdfOpenExternal: document.getElementById('btn-pdf-open-external'),
    btnPdfToSnapshot: document.getElementById('btn-pdf-to-snapshot'),
    pdfOfflineNotice: document.getElementById('pdf-offline-notice'),
    btnPdfOfflineSnapshot: document.getElementById('btn-pdf-offline-snapshot'),
    pdfNoUrlNotice: document.getElementById('pdf-no-url-notice'),
    btnAddPdfNow: document.getElementById('btn-add-pdf-now'),
    pdfContainer: document.getElementById('pdf-container'),
    pdfIframe: document.getElementById('pdf-iframe'),

    songModal: document.getElementById('song-modal'),
    songModalTitle: document.getElementById('song-modal-title'),
    songForm: document.getElementById('song-form'),
    btnCloseSongModal: document.getElementById('btn-close-song-modal'),
    btnCancelSongModal: document.getElementById('btn-cancel-song-modal'),
    editSongId: document.getElementById('edit-song-id'),
    editTitle: document.getElementById('edit-title'),
    editUrl: document.getElementById('edit-url'),
    editPdfUrl: document.getElementById('edit-pdf-url'),
    editTradition: document.getElementById('edit-tradition'),
    editGenre: document.getElementById('edit-genre'),
    editKey: document.getElementById('edit-key'),
    editTuning: document.getElementById('edit-tuning'),
    editCapo: document.getElementById('edit-capo'),
    editBpm: document.getElementById('edit-bpm'),
    editFavorite: document.getElementById('edit-favorite'),
    editSnapshot: document.getElementById('edit-snapshot'),
    editNotes: document.getElementById('edit-notes'),

    bookmarkletModal: document.getElementById('bookmarklet-modal'),
    btnCloseBookmarkletModal: document.getElementById('btn-close-bookmarklet-modal'),
    btnDoneBookmarklet: document.getElementById('btn-done-bookmarklet'),
    bookmarkletDragLink: document.getElementById('bookmarklet-drag-link'),
    bookmarkletBaseUrl: document.getElementById('bookmarklet-base-url'),
    bookmarkletCode: document.getElementById('bookmarklet-code'),
    btnCopyBookmarklet: document.getElementById('btn-copy-bookmarklet'),
    btnTestBookmarklet: document.getElementById('btn-test-bookmarklet'),

    importModal: document.getElementById('import-modal'),
    btnCloseImportModal: document.getElementById('btn-close-import-modal'),
    btnCancelImport: document.getElementById('btn-cancel-import'),
    btnConfirmImport: document.getElementById('btn-confirm-import'),
    importSummaryText: document.getElementById('import-summary-text'),

    consentBanner: document.getElementById('consent-banner'),
    btnConsentAccept: document.getElementById('btn-consent-accept'),
    btnConsentDecline: document.getElementById('btn-consent-decline'),
    linkPrivacySettings: document.getElementById('link-privacy-settings'),

    toastContainer: document.getElementById('toast-container')
  };

  // ---------- Security & Utility Helpers ----------
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeHttpUrl(raw) {
    if (typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
    } catch (_) {
      return '';
    }
    return '';
  }

  function extractFirstHttpUrl(text) {
    if (typeof text !== 'string') return '';
    const match = text.match(/https?:\/\/[^\s"'<>]+/i);
    return match ? sanitizeHttpUrl(match[0]) : '';
  }

  function extractHost(url) {
    const clean = sanitizeHttpUrl(url);
    if (!clean) return '';
    try {
      return new URL(clean).hostname.slice(0, 64);
    } catch (_) {
      return '';
    }
  }

  function deriveTitleFromUrl(url) {
    const clean = sanitizeHttpUrl(url);
    if (!clean) return 'Untitled Song';
    try {
      const parsed = new URL(clean);
      const segments = parsed.pathname.split('/').filter(Boolean);
      const last = segments.length ? decodeURIComponent(segments[segments.length - 1]) : parsed.hostname;
      const cleaned = last.replace(/[-_]+/g, ' ').replace(/\.[a-z0-9]+$/i, '').trim();
      return cleaned || parsed.hostname;
    } catch (_) {
      return 'Untitled Song';
    }
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'song_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  }

  function isLocalhost() {
    const h = window.location.hostname;
    return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
  }

  function isStandalonePwa() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function formatRelativeDate(isoString) {
    if (!isoString) return 'Not practiced yet';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return 'Not practiced yet';
    return 'Last practiced ' + d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }) + ' at ' + d.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  function showToast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = String(message);
    dom.toastContainer.appendChild(el);
    window.setTimeout(function removeToast() {
      el.remove();
    }, 3600);
  }

  // ---------- Google Consent Mode v2 & Privacy-Safe, Offline-Queued Analytics ----------
  function getConsentChoice() {
    try {
      const val = localStorage.getItem(STORAGE_KEYS.CONSENT);
      if (val === 'granted' || val === 'denied') return val;
    } catch (_) {
      // Ignore storage access errors
    }
    return null;
  }

  function saveConsentChoice(choice) {
    try {
      localStorage.setItem(STORAGE_KEYS.CONSENT, choice);
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function clearGaQueue() {
    try {
      localStorage.removeItem(STORAGE_KEYS.GA_QUEUE);
      localStorage.removeItem('songbag_ga_queue_v1');
    } catch (_) {
      // Ignore storage errors
    }
  }

  function showConsentBanner() {
    if (dom.consentBanner) {
      dom.consentBanner.hidden = false;
    }
  }

  function hideConsentBanner() {
    if (dom.consentBanner) {
      dom.consentBanner.hidden = true;
    }
  }

  function acceptAnalyticsConsent() {
    saveConsentChoice('granted');
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: 'granted'
      });
    }
    window.dataLayer.push({
      event: 'consent_updated',
      analytics_storage: 'granted'
    });
    hideConsentBanner();
    flushAnalyticsQueue();
  }

  function declineAnalyticsConsent() {
    saveConsentChoice('denied');
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied'
      });
    }
    clearGaQueue();
    window.dataLayer.push({
      event: 'consent_updated',
      analytics_storage: 'denied'
    });
    hideConsentBanner();
  }

  function initConsentBanner() {
    const choice = getConsentChoice();
    if (choice === null) {
      showConsentBanner();
    } else {
      hideConsentBanner();
      if (choice === 'denied') {
        clearGaQueue();
      }
    }
  }

  function loadGaQueue() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GA_QUEUE);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveGaQueue(queue) {
    if (getConsentChoice() === 'denied') {
      clearGaQueue();
      return;
    }
    try {
      const bounded = queue.slice(-GA_QUEUE_MAX);
      localStorage.setItem(STORAGE_KEYS.GA_QUEUE, JSON.stringify(bounded));
    } catch (_) {
      // Ignore storage quota errors for analytics queue
    }
  }

  function sanitizeGaParams(rawParams) {
    const clean = {};
    if (rawParams && typeof rawParams === 'object') {
      Object.keys(rawParams).forEach(function eachKey(key) {
        if (!GA_ALLOWED_PARAMS.has(key)) return;
        const val = rawParams[key];
        if (typeof val === 'boolean' || typeof val === 'number') {
          if (typeof val === 'number' && !Number.isFinite(val)) return;
          clean[key] = val;
        } else if (typeof val === 'string') {
          clean[key] = val.trim().slice(0, 64);
        }
      });
    }
    if (isLocalhost()) {
      clean.debug_mode = true;
    }
    return clean;
  }

  function ensureGaScriptLoaded() {
    if (!navigator.onLine || window.__gtmScriptLoaded || state.gaDynamicLoadStarted) {
      return;
    }
    state.gaDynamicLoadStarted = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM_CONTAINER_ID);
    script.onload = function onGtmLoad() {
      window.__gtmScriptLoaded = true;
      flushAnalyticsQueue();
    };
    script.onerror = function onGtmErr() {
      state.gaDynamicLoadStarted = false;
    };
    document.head.appendChild(script);
  }

  function trackEvent(eventName, rawParams) {
    if (!GA_ALLOWED_EVENTS.has(eventName)) return;

    const consent = getConsentChoice();
    if (consent === 'denied') {
      return;
    }

    const params = sanitizeGaParams(rawParams);

    if (consent === 'granted' && navigator.onLine && window.__gtmScriptLoaded && typeof window.gtag === 'function') {
      try {
        window.gtag('event', eventName, params);
        return;
      } catch (_) {
        // Fall through to offline queue
      }
    }

    const queue = loadGaQueue();
    queue.push({
      name: eventName,
      params: params,
      queuedAt: Date.now()
    });
    saveGaQueue(queue);

    if (consent === 'granted' && navigator.onLine && !window.__gtmScriptLoaded) {
      ensureGaScriptLoaded();
    }
  }

  function flushAnalyticsQueue() {
    const consent = getConsentChoice();
    if (consent === 'denied') {
      clearGaQueue();
      return;
    }
    if (consent !== 'granted') return;
    if (!navigator.onLine) return;
    if (!window.__gtmScriptLoaded) {
      ensureGaScriptLoaded();
      return;
    }
    if (typeof window.gtag !== 'function') return;

    const queue = loadGaQueue();
    if (!queue.length) return;

    const remaining = [];
    queue.forEach(function sendItem(item) {
      if (!item || !GA_ALLOWED_EVENTS.has(item.name)) return;
      const params = sanitizeGaParams(Object.assign({}, item.params, { queued_offline: true }));
      try {
        window.gtag('event', item.name, params);
      } catch (_) {
        remaining.push(item);
      }
    });
    saveGaQueue(remaining);
  }

  // ---------- Persistence & Normalization ----------
  function normalizeSong(raw) {
    const now = new Date().toISOString();
    const tradition = VALID_TRADITIONS.includes(raw.tradition) ? raw.tradition : 'American';
    const tuning = VALID_TUNINGS.includes(raw.tuning) ? raw.tuning : 'Open G';
    const capoNum = Number.parseInt(raw.capo, 10);
    const capo = Number.isFinite(capoNum) ? Math.min(12, Math.max(0, capoNum)) : 0;
    const bpmNum = Number.parseInt(raw.bpm, 10);
    const bpm = Number.isFinite(bpmNum) && bpmNum >= 30 && bpmNum <= 300 ? bpmNum : null;
    const practiceNum = Number.parseInt(raw.practiceCount, 10);
    const practiceCount = Number.isFinite(practiceNum) && practiceNum > 0 ? practiceNum : 0;
    const url = sanitizeHttpUrl(raw.url || '');
    const pdfUrl = sanitizeHttpUrl(raw.pdfUrl || '');
    const title = String(raw.title || '').trim() || (url ? deriveTitleFromUrl(url) : 'Untitled Song');

    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId(),
      title: title.slice(0, 200),
      url: url,
      pdfUrl: pdfUrl,
      tradition: tradition,
      genre: String(raw.genre || '').trim().slice(0, 80),
      key: String(raw.key || '').trim().slice(0, 40),
      tuning: tuning,
      capo: capo,
      bpm: bpm,
      favorite: Boolean(raw.favorite),
      practiceCount: practiceCount,
      lastPracticedAt: typeof raw.lastPracticedAt === 'string' && raw.lastPracticedAt ? raw.lastPracticedAt : null,
      notes: String(raw.notes || ''),
      snapshot: String(raw.snapshot || ''),
      createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : now,
      updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : now
    };
  }

  function getSavedSongsFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SONGS);
      if (raw === null || !raw.trim()) {
        return null;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      return parsed.map(normalizeSong);
    } catch (_) {
      return null;
    }
  }

  function loadStarterSongsFromFile() {
    if (typeof window.fetch !== 'function') {
      return Promise.resolve({ songs: createStarterSongs().map(normalizeSong), prefs: null });
    }
    return window.fetch('./starter-songs.json')
      .then(function onResp(resp) {
        if (!resp || !resp.ok) {
          throw new Error('Failed to fetch starter-songs.json');
        }
        return resp.json();
      })
      .then(function onJson(parsed) {
        const rawList = Array.isArray(parsed)
          ? parsed
          : (parsed && Array.isArray(parsed.songs) ? parsed.songs : null);
        if (!rawList) {
          throw new Error('Invalid starter-songs.json payload');
        }
        const songs = rawList
          .filter(function isObj(item) {
            return item && typeof item === 'object';
          })
          .map(normalizeSong);
        const prefs = parsed && !Array.isArray(parsed) && parsed.prefs && typeof parsed.prefs === 'object'
          ? parsed.prefs
          : null;
        return { songs: songs, prefs: prefs };
      })
      .catch(function onStarterErr() {
        return { songs: createStarterSongs().map(normalizeSong), prefs: null };
      });
  }

  function applyPrefsObject(parsed) {
    if (!parsed || typeof parsed !== 'object') return;
    const fs = Number.parseInt(parsed.fontSize, 10);
    if (Number.isFinite(fs)) {
      state.prefs.fontSize = Math.min(FONT_MAX, Math.max(FONT_MIN, fs));
    }
    if (typeof parsed.monospace === 'boolean') {
      state.prefs.monospace = parsed.monospace;
    }
    if (parsed.preferredView === 'iframe' || parsed.preferredView === 'snapshot' || parsed.preferredView === 'pdf') {
      state.prefs.preferredView = parsed.preferredView;
    }
  }

  function saveSongs(songs) {
    try {
      localStorage.setItem(STORAGE_KEYS.SONGS, JSON.stringify(songs));
    } catch (_) {
      showToast('Could not save to localStorage (storage may be full).');
    }
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PREFS);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      applyPrefsObject(parsed);
    } catch (_) {
      // Keep default prefs
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(state.prefs));
    } catch (_) {
      // Ignore
    }
  }

  // ---------- Query & Selection Helpers ----------
  function getSelectedSong() {
    return state.songs.find(function byId(s) {
      return s.id === state.selectedSongId;
    }) || null;
  }

  function getFilteredSongs() {
    const q = state.filters.search.trim().toLowerCase();
    const filtered = state.songs.filter(function matchSong(song) {
      if (state.filters.tradition !== 'all' && song.tradition !== state.filters.tradition) {
        return false;
      }
      if (state.filters.tuning !== 'all' && song.tuning !== state.filters.tuning) {
        return false;
      }
      if (state.filters.favoritesOnly && !song.favorite) {
        return false;
      }
      if (q) {
        const haystack = [
          song.title,
          song.tradition,
          song.genre,
          song.key,
          song.tuning,
          song.notes,
          song.snapshot,
          song.url
        ].join(' ').toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    filtered.sort(function compareSongs(a, b) {
      switch (state.filters.sort) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'practiced':
          return (b.lastPracticedAt || '').localeCompare(a.lastPracticedAt || '');
        case 'most_practiced':
          return (b.practiceCount - a.practiceCount) || a.title.localeCompare(b.title);
        case 'updated':
        default:
          return (b.updatedAt || '').localeCompare(a.updatedAt || '');
      }
    });

    return filtered;
  }

  // ---------- ABC Notation Detection, SVG Rendering & Audio Preview ----------
  function parseAbcSnapshot(snapshot) {
    const text = String(snapshot || '');
    if (!text.trim()) {
      return { hasAbc: false, abcText: '', lyricsText: '' };
    }

    const lines = text.split(/\r?\n/);
    const headerRegex = /^\s*([XTMK]):\s*\S/;
    const abcStartRegex = /^\s*([XTMLRKQ]):\s*\S/;
    const seenHeaders = new Set();

    lines.forEach(function scanLine(line) {
      const m = line.match(headerRegex);
      if (m) seenHeaders.add(m[1]);
    });

    const hasAbc = seenHeaders.size >= 2 && (seenHeaders.has('K') || seenHeaders.has('X') || seenHeaders.has('M'));
    if (!hasAbc) {
      return { hasAbc: false, abcText: '', lyricsText: text };
    }

    // Find the first ABC header block start
    let abcStartIdx = -1;
    for (let i = 0; i < lines.length; i += 1) {
      if (abcStartRegex.test(lines[i])) {
        abcStartIdx = i;
        break;
      }
    }

    if (abcStartIdx === -1) {
      return { hasAbc: false, abcText: '', lyricsText: text };
    }

    const lyricsText = lines.slice(0, abcStartIdx).join('\n').trim();
    const abcText = lines.slice(abcStartIdx).join('\n').trim();

    return {
      hasAbc: Boolean(abcText),
      abcText: abcText,
      lyricsText: lyricsText
    };
  }

  function updatePlayButtonUi(labelOverride) {
    if (!dom.btnPlayAbc) return;
    if (labelOverride) {
      dom.btnPlayAbc.textContent = labelOverride;
      dom.btnPlayAbc.setAttribute('aria-pressed', 'false');
      return;
    }
    if (state.abcIsPlaying) {
      dom.btnPlayAbc.textContent = '\u25A0 Stop';
      dom.btnPlayAbc.setAttribute('aria-pressed', 'true');
    } else {
      dom.btnPlayAbc.textContent = '\u25B6 Play Preview';
      dom.btnPlayAbc.setAttribute('aria-pressed', 'false');
    }
  }

  function stopAbcPlayback() {
    if (state.abcStopTimer) {
      window.clearTimeout(state.abcStopTimer);
      state.abcStopTimer = null;
    }
    if (state.abcSynth) {
      try {
        state.abcSynth.stop();
      } catch (_) {
        // Ignore stop errors
      }
      state.abcSynth = null;
    }
    state.abcIsPlaying = false;
    updatePlayButtonUi();
  }

  function toggleAbcPlayback() {
    if (state.abcIsPlaying) {
      stopAbcPlayback();
      return;
    }

    const song = getSelectedSong();
    const visualObj = state.abcVisualObjs && state.abcVisualObjs[0];
    if (!visualObj || !window.ABCJS || !window.ABCJS.synth || !window.ABCJS.synth.supportsAudio()) {
      showToast('Audio preview is not supported in this browser.');
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      showToast('Web Audio is not available in this browser.');
      return;
    }

    if (!state.abcAudioContext) {
      state.abcAudioContext = new AudioCtx();
    }

    const ctx = state.abcAudioContext;
    const synth = new window.ABCJS.synth.CreateSynth();
    const msPerMeasure = (song && song.bpm && typeof visualObj.millisecondsPerMeasure === 'function')
      ? visualObj.millisecondsPerMeasure(song.bpm)
      : undefined;

    dom.btnPlayAbc.disabled = true;
    updatePlayButtonUi('Loading...');

    Promise.resolve(ctx.resume())
      .then(function initSynth() {
        const initOpts = {
          audioContext: ctx,
          visualObj: visualObj
        };
        if (msPerMeasure) {
          initOpts.millisecondsPerMeasure = msPerMeasure;
        }
        return synth.init(initOpts);
      })
      .then(function primeSynth() {
        return synth.prime();
      })
      .then(function startSynth(primeResult) {
        dom.btnPlayAbc.disabled = false;
        state.abcSynth = synth;
        state.abcIsPlaying = true;
        updatePlayButtonUi();
        synth.start();

        const durationSec = primeResult && typeof primeResult.duration === 'number'
          ? primeResult.duration
          : 0;
        if (durationSec > 0) {
          state.abcStopTimer = window.setTimeout(function onPlaybackEnded() {
            stopAbcPlayback();
          }, Math.ceil((durationSec + 0.35) * 1000));
        }
      })
      .catch(function onPlaybackErr() {
        dom.btnPlayAbc.disabled = false;
        stopAbcPlayback();
        showToast('Audio preview unavailable (soundfont requires an online connection or supported browser).');
      });
  }

  function renderLocalCopyPane(song) {
    const parsed = parseAbcSnapshot(song.snapshot);
    const hasSnapshot = Boolean(song.snapshot && song.snapshot.trim());

    // Ensure valid sub-mode for current song
    if (!parsed.hasAbc && (state.localSubMode === 'sheet' || state.localSubMode === 'abc')) {
      state.localSubMode = 'lyrics';
    }

    // Update sub-mode toggle states
    dom.subtabSheet.disabled = !parsed.hasAbc;
    dom.subtabAbc.disabled = !parsed.hasAbc;
    dom.subtabSheet.classList.toggle('active', state.localSubMode === 'sheet');
    dom.subtabSheet.setAttribute('aria-selected', String(state.localSubMode === 'sheet'));
    dom.subtabAbc.classList.toggle('active', state.localSubMode === 'abc');
    dom.subtabAbc.setAttribute('aria-selected', String(state.localSubMode === 'abc'));
    dom.subtabLyrics.classList.toggle('active', state.localSubMode === 'lyrics');
    dom.subtabLyrics.setAttribute('aria-selected', String(state.localSubMode === 'lyrics'));

    if (state.localSubMode === 'sheet' && parsed.hasAbc) {
      dom.readerToolbar.hidden = true;
      dom.viewSnapshot.hidden = true;
      dom.snapshotEmptyHint.hidden = true;
      dom.sheetMusicContainer.hidden = false;

      if (window.ABCJS && typeof window.ABCJS.renderAbc === 'function') {
        dom.abcPaper.innerHTML = '';
        dom.abcFallbackNotice.hidden = true;
        try {
          state.abcVisualObjs = window.ABCJS.renderAbc(dom.abcPaper, parsed.abcText, {
            responsive: 'resize'
          });
          const canPlay = Boolean(
            window.ABCJS.synth &&
            typeof window.ABCJS.synth.supportsAudio === 'function' &&
            window.ABCJS.synth.supportsAudio() &&
            state.abcVisualObjs &&
            state.abcVisualObjs[0]
          );
          dom.btnPlayAbc.hidden = !canPlay;
          updatePlayButtonUi();
        } catch (_) {
          state.abcVisualObjs = null;
          dom.btnPlayAbc.hidden = true;
          dom.abcFallbackMessage.textContent = 'Could not render SVG sheet music from this ABC block. Switch to ABC Text to inspect or edit it.';
          dom.abcFallbackNotice.hidden = false;
        }
      } else {
        state.abcVisualObjs = null;
        dom.abcPaper.innerHTML = '';
        dom.btnPlayAbc.hidden = true;
        dom.abcFallbackMessage.textContent = 'Sheet music renderer (abcjs) is not cached yet while offline. Visit once online to cache it, or view ABC Text.';
        dom.abcFallbackNotice.hidden = false;
      }
      return;
    }

    // Text-based sub-modes: 'abc' or 'lyrics'
    stopAbcPlayback();
    state.abcVisualObjs = null;
    dom.btnPlayAbc.hidden = true;
    dom.sheetMusicContainer.hidden = true;
    dom.readerToolbar.hidden = false;

    if (state.localSubMode === 'abc' && parsed.hasAbc) {
      dom.viewSnapshot.textContent = parsed.abcText;
      dom.viewSnapshot.hidden = false;
      dom.snapshotEmptyHint.hidden = true;
      renderReaderPrefs();
      dom.viewSnapshot.classList.add('monospace');
      return;
    }

    // Chords/Lyrics sub-mode
    const displayText = parsed.hasAbc
      ? (parsed.lyricsText || song.snapshot)
      : song.snapshot;
    const hasDisplayText = Boolean(displayText && displayText.trim());
    dom.viewSnapshot.textContent = hasDisplayText ? displayText : '';
    dom.viewSnapshot.hidden = !hasDisplayText;
    dom.snapshotEmptyHint.hidden = hasSnapshot;
    renderReaderPrefs();
  }

  function setLocalSubMode(subMode) {
    if (subMode !== 'sheet' && subMode !== 'abc' && subMode !== 'lyrics') return;
    const song = getSelectedSong();
    if (!song) return;
    if ((subMode === 'sheet' || subMode === 'abc') && !parseAbcSnapshot(song.snapshot).hasAbc) {
      return;
    }
    state.localSubMode = subMode;
    renderLocalCopyPane(song);
  }

  function renderPdfPane(song) {
    if (!song.pdfUrl) {
      dom.pdfBanner.hidden = true;
      dom.pdfOfflineNotice.hidden = true;
      dom.pdfNoUrlNotice.hidden = false;
      dom.pdfContainer.hidden = true;
      dom.pdfIframe.src = 'about:blank';
      return;
    }

    const host = extractHost(song.pdfUrl);
    dom.pdfHostLabel.textContent = host ? '(' + host + ')' : '';
    dom.btnPdfOpenExternal.href = song.pdfUrl;

    if (!navigator.onLine) {
      dom.pdfBanner.hidden = true;
      dom.pdfNoUrlNotice.hidden = true;
      dom.pdfOfflineNotice.hidden = false;
      dom.pdfContainer.hidden = true;
      dom.pdfIframe.src = 'about:blank';
      return;
    }

    dom.pdfBanner.hidden = false;
    dom.pdfOfflineNotice.hidden = true;
    dom.pdfNoUrlNotice.hidden = true;
    dom.pdfContainer.hidden = false;

    if (dom.pdfIframe.dataset.loadedUrl !== song.pdfUrl || dom.pdfIframe.getAttribute('src') === 'about:blank') {
      dom.pdfIframe.dataset.loadedUrl = song.pdfUrl;
      dom.pdfIframe.src = song.pdfUrl;
    }
  }

  // ---------- Rendering ----------
  function renderNetworkStatus() {
    const online = navigator.onLine;
    dom.networkStatus.textContent = online ? 'Online' : 'Offline';
    dom.networkStatus.className = 'status-pill ' + (online ? 'status-online' : 'status-offline');
  }

  function renderReaderPrefs() {
    dom.viewSnapshot.style.fontSize = state.prefs.fontSize + 'px';
    dom.fontSizeLabel.textContent = state.prefs.fontSize + 'px';
    dom.toggleMonospace.checked = state.prefs.monospace;
    dom.viewSnapshot.classList.toggle('monospace', state.prefs.monospace || state.localSubMode === 'abc');
  }

  function renderSongList() {
    const songs = getFilteredSongs();
    dom.songCount.textContent = songs.length + (songs.length === 1 ? ' song' : ' songs');
    dom.songList.innerHTML = '';

    if (!songs.length) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'song-list-empty';
      emptyLi.textContent = state.songs.length
        ? 'No songs match your current filters.'
        : 'Your songbag is empty. Add a song above!';
      dom.songList.appendChild(emptyLi);
      return;
    }

    const fragment = document.createDocumentFragment();
    songs.forEach(function buildRow(song) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'song-item' + (song.id === state.selectedSongId ? ' active' : '');
      btn.dataset.songId = song.id;

      const hasAbc = parseAbcSnapshot(song.snapshot).hasAbc;
      const pillsHtml = [
        '<span class="pill ' + (song.tradition === 'Irish' ? 'pill-irish' : 'pill-american') + '">' + escapeHtml(song.tradition) + '</span>',
        '<span class="pill pill-tuning">' + escapeHtml(song.tuning) + '</span>',
        song.key ? '<span class="pill">Key ' + escapeHtml(song.key) + '</span>' : '',
        song.capo > 0 ? '<span class="pill">Capo ' + escapeHtml(song.capo) + '</span>' : '',
        hasAbc ? '<span class="pill pill-abc">ABC</span>' : '',
        song.pdfUrl ? '<span class="pill pill-pdf">PDF</span>' : '',
        song.practiceCount > 0 ? '<span class="pill pill-practiced">&#10003; ' + escapeHtml(song.practiceCount) + '</span>' : ''
      ].filter(Boolean).join('');

      btn.innerHTML =
        '<div class="song-item-top">' +
          '<span class="song-item-title">' + escapeHtml(song.title) + '</span>' +
          (song.favorite ? '<span class="song-item-star" aria-label="Favorite">&#9733;</span>' : '') +
        '</div>' +
        '<div class="song-item-meta">' + pillsHtml + '</div>';

      btn.addEventListener('click', function onSelectSong() {
        selectSong(song.id, { trackOpen: true });
      });

      li.appendChild(btn);
      fragment.appendChild(li);
    });

    dom.songList.appendChild(fragment);
  }

  function renderViewer() {
    const song = getSelectedSong();
    if (!song) {
      stopAbcPlayback();
      dom.viewerEmpty.hidden = false;
      dom.viewerActive.hidden = true;
      dom.songIframe.src = 'about:blank';
      dom.pdfIframe.src = 'about:blank';
      return;
    }

    dom.viewerEmpty.hidden = true;
    dom.viewerActive.hidden = false;

    dom.viewTitle.textContent = song.title;
    dom.btnToggleFavorite.textContent = song.favorite ? '\u2605' : '\u2606';
    dom.btnToggleFavorite.classList.toggle('is-favorite', song.favorite);
    dom.btnToggleFavorite.setAttribute('aria-pressed', String(song.favorite));

    // Metadata pills
    const metaPills = [
      { text: song.tradition, cls: song.tradition === 'Irish' ? 'pill pill-irish' : 'pill pill-american' },
      song.genre ? { text: song.genre, cls: 'pill' } : null,
      song.key ? { text: 'Key: ' + song.key, cls: 'pill' } : null,
      { text: 'Tuning: ' + song.tuning, cls: 'pill pill-tuning' },
      { text: song.capo > 0 ? 'Capo ' + song.capo : 'No Capo', cls: 'pill' },
      song.bpm ? { text: song.bpm + ' BPM', cls: 'pill' } : null
    ].filter(Boolean);

    dom.viewMetaPills.innerHTML = '';
    metaPills.forEach(function addPill(p) {
      const span = document.createElement('span');
      span.className = p.cls;
      span.textContent = p.text;
      dom.viewMetaPills.appendChild(span);
    });

    dom.viewPracticeCount.textContent = String(song.practiceCount);
    dom.viewLastPracticed.textContent = formatRelativeDate(song.lastPracticedAt);

    if (song.pdfUrl) {
      dom.btnOpenPdfTop.hidden = false;
      dom.btnOpenPdfTop.href = song.pdfUrl;
    } else {
      dom.btnOpenPdfTop.hidden = true;
      dom.btnOpenPdfTop.removeAttribute('href');
    }

    if (song.url) {
      dom.btnOpenOriginalTop.hidden = false;
      dom.btnOpenOriginalTop.href = song.url;
    } else {
      dom.btnOpenOriginalTop.hidden = true;
      dom.btnOpenOriginalTop.removeAttribute('href');
    }

    dom.viewNotes.textContent = song.notes && song.notes.trim()
      ? song.notes
      : 'No personal practice notes yet. Click "Edit" to jot down capo, bowing/picking, or singing cues.';

    // View mode tabs & panes
    const isSnapshot = state.viewMode === 'snapshot';
    const isIframe = state.viewMode === 'iframe';
    const isPdf = state.viewMode === 'pdf';

    dom.tabSnapshot.classList.toggle('active', isSnapshot);
    dom.tabSnapshot.setAttribute('aria-selected', String(isSnapshot));
    dom.tabIframe.classList.toggle('active', isIframe);
    dom.tabIframe.setAttribute('aria-selected', String(isIframe));
    dom.tabPdf.classList.toggle('active', isPdf);
    dom.tabPdf.setAttribute('aria-selected', String(isPdf));

    dom.paneSnapshot.hidden = !isSnapshot;
    dom.paneIframe.hidden = !isIframe;
    dom.panePdf.hidden = !isPdf;

    if (isSnapshot) {
      renderLocalCopyPane(song);
    } else {
      stopAbcPlayback();
    }

    if (isIframe) {
      renderIframePane(song);
    } else if (dom.songIframe.getAttribute('src') !== 'about:blank') {
      dom.songIframe.src = 'about:blank';
    }

    if (isPdf) {
      renderPdfPane(song);
    } else if (dom.pdfIframe.getAttribute('src') !== 'about:blank') {
      dom.pdfIframe.src = 'about:blank';
    }
  }

  function renderIframePane(song) {
    if (!song.url) {
      dom.iframeFallbackBanner.hidden = true;
      dom.iframeOfflineNotice.hidden = true;
      dom.iframeNoUrlNotice.hidden = false;
      dom.iframeContainer.hidden = true;
      dom.songIframe.src = 'about:blank';
      return;
    }

    const host = extractHost(song.url);
    dom.iframeHostLabel.textContent = host ? '(' + host + ')' : '';

    if (!navigator.onLine) {
      dom.iframeFallbackBanner.hidden = true;
      dom.iframeNoUrlNotice.hidden = true;
      dom.iframeOfflineNotice.hidden = false;
      dom.iframeContainer.hidden = true;
      dom.songIframe.src = 'about:blank';
      trackEvent('iframe_blocked_fallback', {
        reason: 'offline',
        host: host
      });
      return;
    }

    dom.iframeFallbackBanner.hidden = false;
    dom.iframeOfflineNotice.hidden = true;
    dom.iframeNoUrlNotice.hidden = true;
    dom.iframeContainer.hidden = false;

    if (dom.songIframe.dataset.loadedUrl !== song.url || dom.songIframe.getAttribute('src') === 'about:blank') {
      dom.songIframe.dataset.loadedUrl = song.url;
      dom.songIframe.src = song.url;
    }
  }

  // ---------- Core Actions ----------
  function selectSong(songId, options) {
    const opts = options || {};
    const song = state.songs.find(function find(s) {
      return s.id === songId;
    });
    if (!song) return;

    stopAbcPlayback();
    state.selectedSongId = song.id;

    // Automatically default to Sheet Music whenever ABC notation is detected
    const parsedAbc = parseAbcSnapshot(song.snapshot);
    state.localSubMode = parsedAbc.hasAbc ? 'sheet' : 'lyrics';

    if (opts.forceViewMode === 'iframe' || opts.forceViewMode === 'snapshot' || opts.forceViewMode === 'pdf') {
      state.viewMode = opts.forceViewMode;
    } else {
      // Smart default: prefer user's preferred view, falling back cleanly if offline or empty
      if (state.prefs.preferredView === 'iframe' && song.url && navigator.onLine) {
        state.viewMode = 'iframe';
      } else if (state.prefs.preferredView === 'pdf' && song.pdfUrl && navigator.onLine) {
        state.viewMode = 'pdf';
      } else if (song.snapshot && song.snapshot.trim()) {
        state.viewMode = 'snapshot';
      } else if (song.pdfUrl && navigator.onLine) {
        state.viewMode = 'pdf';
      } else if (song.url && navigator.onLine) {
        state.viewMode = 'iframe';
      } else {
        state.viewMode = 'snapshot';
      }
    }

    renderSongList();
    renderViewer();

    if (opts.trackOpen) {
      trackEvent('song_opened', {
        view_mode: state.viewMode,
        tradition: song.tradition,
        tuning: song.tuning,
        has_snapshot: Boolean(song.snapshot && song.snapshot.trim())
      });
    }
  }

  function setViewMode(mode) {
    if (mode !== 'snapshot' && mode !== 'iframe' && mode !== 'pdf') return;
    state.viewMode = mode;
    state.prefs.preferredView = mode;
    savePrefs();
    renderViewer();
  }

  function addSongRecord(songData, source) {
    const song = normalizeSong(songData);
    state.songs.unshift(song);
    saveSongs(state.songs);

    trackEvent('song_added', {
      source: source || 'modal',
      tradition: song.tradition,
      tuning: song.tuning,
      has_url: Boolean(song.url),
      has_snapshot: Boolean(song.snapshot && song.snapshot.trim())
    });

    const preferredMode = song.snapshot && song.snapshot.trim()
      ? 'snapshot'
      : (song.url && navigator.onLine ? 'iframe' : 'snapshot');
    selectSong(song.id, { forceViewMode: preferredMode, trackOpen: false });
    return song;
  }

  function updateSongRecord(songId, patch) {
    const index = state.songs.findIndex(function byId(s) {
      return s.id === songId;
    });
    if (index === -1) return null;

    const existing = state.songs[index];
    const updated = normalizeSong(Object.assign({}, existing, patch, {
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    }));

    state.songs[index] = updated;
    saveSongs(state.songs);
    renderSongList();
    renderViewer();
    return updated;
  }

  function deleteSelectedSong() {
    const song = getSelectedSong();
    if (!song) return;
    const confirmed = window.confirm('Delete "' + song.title + '" from your Songbag? This cannot be undone.');
    if (!confirmed) return;

    state.songs = state.songs.filter(function keep(s) {
      return s.id !== song.id;
    });
    saveSongs(state.songs);
    state.selectedSongId = state.songs.length ? state.songs[0].id : null;
    renderSongList();
    renderViewer();
    showToast('Deleted "' + song.title + '".');
  }

  function markSelectedSongPracticed() {
    const song = getSelectedSong();
    if (!song) return;
    const updated = updateSongRecord(song.id, {
      practiceCount: song.practiceCount + 1,
      lastPracticedAt: new Date().toISOString()
    });
    if (!updated) return;

    trackEvent('song_practiced', {
      tradition: updated.tradition,
      tuning: updated.tuning,
      practice_count: updated.practiceCount
    });
    showToast('Marked "' + updated.title + '" practiced (' + updated.practiceCount + 'x).');
  }

  function toggleSelectedFavorite() {
    const song = getSelectedSong();
    if (!song) return;
    updateSongRecord(song.id, { favorite: !song.favorite });
  }

  // ---------- One-Click Ingestion: Bookmarklet (?add=1&...) & Web Share Target ----------
  function handleIncomingAddParams() {
    const params = new URLSearchParams(window.location.search);
    const isExplicitAdd = params.get('add') === '1';
    const rawUrl = params.get('url') || '';
    const rawTitle = params.get('title') || '';
    const rawText = params.get('text') || '';

    if (!isExplicitAdd && !rawUrl && !rawTitle && !rawText) {
      return false;
    }

    const source = isExplicitAdd ? 'bookmarklet' : 'web_share';
    let cleanUrl = sanitizeHttpUrl(rawUrl);
    let snapshotText = rawText.trim();

    // Mobile Web Share Target often places the shared URL inside `text`
    if (!cleanUrl && snapshotText) {
      const extracted = extractFirstHttpUrl(snapshotText);
      if (extracted) {
        cleanUrl = extracted;
        if (snapshotText === extracted) {
          snapshotText = '';
        }
      }
    }

    const cleanTitle = rawTitle.trim() || (cleanUrl ? deriveTitleFromUrl(cleanUrl) : 'Shared Tune');
    const host = extractHost(cleanUrl).toLowerCase();
    const guessedTradition = host.includes('thesession.org') || host.includes('irish')
      ? 'Irish'
      : 'American';

    // Clean URL query params so reload doesn't duplicate the song
    try {
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (_) {
      // Ignore history API errors
    }

    // Deduplicate if the exact URL already exists in the songbag
    const existing = cleanUrl
      ? state.songs.find(function matchUrl(s) {
          return s.url && s.url === cleanUrl;
        })
      : null;

    if (existing) {
      if (snapshotText) {
        const mergedSnapshot = existing.snapshot
          ? existing.snapshot + '\n\n--- Captured Clip ---\n' + snapshotText
          : snapshotText;
        updateSongRecord(existing.id, { snapshot: mergedSnapshot });
        selectSong(existing.id, { forceViewMode: 'snapshot', trackOpen: false });
        showToast('Updated local snapshot for "' + existing.title + '".');
      } else {
        selectSong(existing.id, { trackOpen: true });
        showToast('Already in your Songbag: "' + existing.title + '".');
      }
      return true;
    }

    const added = addSongRecord({
      title: cleanTitle,
      url: cleanUrl,
      tradition: guessedTradition,
      tuning: guessedTradition === 'Irish' ? 'Standard' : 'Open G',
      snapshot: snapshotText
    }, source);

    showToast('Added "' + added.title + '" to Songbag!');
    return true;
  }

  // ---------- Bookmarklet Generator ----------
  function getDefaultAppBaseUrl() {
    const loc = window.location;
    if (loc.protocol === 'http:' || loc.protocol === 'https:') {
      return loc.origin + loc.pathname;
    }
    return 'http://localhost:8080/index.html';
  }

  function buildBookmarkletCode(baseUrl) {
    const cleanBase = sanitizeHttpUrl(baseUrl) || getDefaultAppBaseUrl();
    const escapedBase = cleanBase.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    return (
      "javascript:(function(){" +
      "var b='" + escapedBase + "';" +
      "var u=encodeURIComponent(location.href);" +
      "var t=encodeURIComponent(document.title||'');" +
      "var s=encodeURIComponent((window.getSelection?String(window.getSelection()):'').trim().slice(0,4000));" +
      "window.open(b+'?add=1&url='+u+'&title='+t+'&text='+s,'_blank','noopener');" +
      "})();"
    );
  }

  function refreshBookmarkletPreview() {
    const code = buildBookmarkletCode(dom.bookmarkletBaseUrl.value);
    dom.bookmarkletDragLink.setAttribute('href', code);
    dom.bookmarkletCode.value = code;
  }

  function openBookmarkletModal() {
    if (!dom.bookmarkletBaseUrl.value.trim()) {
      dom.bookmarkletBaseUrl.value = getDefaultAppBaseUrl();
    }
    refreshBookmarkletPreview();
    dom.bookmarkletModal.showModal();
  }

  // ---------- Song Editor Modal ----------
  function autoResizeSnapshotTextarea() {
    const el = dom.editSnapshot;
    if (!el) return;

    const modalBody = dom.songModal ? dom.songModal.querySelector('.modal-body') : null;
    const prevScrollTop = modalBody ? modalBody.scrollTop : 0;

    el.style.height = 'auto';
    const computed = window.getComputedStyle(el);
    const borderY = (parseFloat(computed.borderTopWidth) || 0) + (parseFloat(computed.borderBottomWidth) || 0);
    const targetHeight = Math.max(220, el.scrollHeight + borderY);
    el.style.height = targetHeight + 'px';

    if (modalBody) {
      modalBody.scrollTop = prevScrollTop;
    }
  }

  function openSongModal(songToEdit) {
    if (songToEdit) {
      dom.songModalTitle.textContent = 'Edit Song';
      dom.editSongId.value = songToEdit.id;
      dom.editTitle.value = songToEdit.title;
      dom.editUrl.value = songToEdit.url;
      dom.editPdfUrl.value = songToEdit.pdfUrl || '';
      dom.editTradition.value = songToEdit.tradition;
      dom.editGenre.value = songToEdit.genre;
      dom.editKey.value = songToEdit.key;
      dom.editTuning.value = songToEdit.tuning;
      dom.editCapo.value = String(songToEdit.capo);
      dom.editBpm.value = songToEdit.bpm != null ? String(songToEdit.bpm) : '';
      dom.editFavorite.checked = Boolean(songToEdit.favorite);
      dom.editSnapshot.value = songToEdit.snapshot;
      dom.editNotes.value = songToEdit.notes;
    } else {
      dom.songModalTitle.textContent = 'Add New Song';
      dom.songForm.reset();
      dom.editSongId.value = '';
      dom.editTradition.value = 'American';
      dom.editTuning.value = 'Open G';
      dom.editCapo.value = '0';
    }
    dom.songModal.showModal();
    autoResizeSnapshotTextarea();
    window.requestAnimationFrame(autoResizeSnapshotTextarea);
    dom.editTitle.focus();
  }

  // ---------- JSON Backup Export / Import ----------
  function exportSongbagJson() {
    const payload = {
      schema: 'songbag-pwa-v1',
      exportedAt: new Date().toISOString(),
      prefs: state.prefs,
      songs: state.songs
    };

    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'songbag-backup-' + dateStamp + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function revoke() {
      URL.revokeObjectURL(url);
    }, 1000);

    trackEvent('songbag_exported', { song_count: state.songs.length });
    showToast('Exported ' + state.songs.length + ' songs to JSON backup.');
  }

  function handleImportFileSelected(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function onRead() {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const rawList = Array.isArray(parsed)
          ? parsed
          : (parsed && Array.isArray(parsed.songs) ? parsed.songs : null);

        if (!rawList) {
          showToast('Invalid backup file: expected a JSON array or { songs: [...] }.');
          return;
        }

        const sanitized = rawList
          .filter(function isObj(item) {
            return item && typeof item === 'object';
          })
          .map(normalizeSong);

        if (!sanitized.length) {
          showToast('Backup file contains no valid songs.');
          return;
        }

        state.pendingImportSongs = sanitized;
        dom.importSummaryText.textContent =
          'Found ' + sanitized.length + (sanitized.length === 1 ? ' song' : ' songs') +
          ' in "' + file.name + '". Choose how to import:';
        dom.importModal.showModal();
      } catch (_) {
        showToast('Could not parse JSON backup file.');
      } finally {
        dom.importFileInput.value = '';
      }
    };
    reader.onerror = function onReadErr() {
      showToast('Failed to read backup file.');
      dom.importFileInput.value = '';
    };
    reader.readAsText(file);
  }

  function confirmImportSongs() {
    const incoming = state.pendingImportSongs;
    if (!incoming || !incoming.length) {
      dom.importModal.close();
      return;
    }

    const modeInput = dom.importModal.querySelector('input[name="import-mode"]:checked');
    const mode = modeInput ? modeInput.value : 'merge';

    if (mode === 'replace') {
      state.songs = incoming;
    } else {
      const byId = new Map();
      state.songs.forEach(function mapExisting(s) {
        byId.set(s.id, s);
      });
      incoming.forEach(function mergeOne(s) {
        byId.set(s.id, s);
      });
      state.songs = Array.from(byId.values());
    }

    saveSongs(state.songs);
    state.pendingImportSongs = null;
    dom.importModal.close();

    if (!getSelectedSong() && state.songs.length) {
      state.selectedSongId = state.songs[0].id;
    }
    renderSongList();
    renderViewer();

    trackEvent('songbag_imported', {
      song_count: incoming.length,
      import_mode: mode
    });
    showToast('Imported ' + incoming.length + ' songs (' + mode + ').');
  }

  // ---------- PWA Service Worker & Install Prompt ----------
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'https:' && !isLocalhost()) return;

    window.addEventListener('load', function onLoadRegisterSw() {
      navigator.serviceWorker.register('./sw.js').catch(function onSwErr() {
        // Silent fail if blocked by browser mode
      });
    });
  }

  function initInstallPrompt() {
    window.addEventListener('beforeinstallprompt', function onBeforeInstall(event) {
      event.preventDefault();
      state.deferredInstallPrompt = event;
      dom.btnInstallPwa.hidden = false;
    });

    dom.btnInstallPwa.addEventListener('click', function onClickInstall() {
      const promptEvent = state.deferredInstallPrompt;
      if (!promptEvent) return;
      promptEvent.prompt();
      promptEvent.userChoice.then(function onChoice(result) {
        if (result && result.outcome === 'accepted') {
          dom.btnInstallPwa.hidden = true;
        }
        state.deferredInstallPrompt = null;
      }).catch(function ignoreChoiceErr() {
        state.deferredInstallPrompt = null;
      });
    });

    window.addEventListener('appinstalled', function onAppInstalled() {
      dom.btnInstallPwa.hidden = true;
      state.deferredInstallPrompt = null;
      trackEvent('pwa_installed', { method: 'beforeinstallprompt' });
      showToast('Songbag installed! You can launch it offline anytime.');
    });
  }

  // ---------- Event Bindings ----------
  function bindEvents() {
    // Network status & GA4 offline queue flush
    window.addEventListener('online', function onOnline() {
      renderNetworkStatus();
      flushAnalyticsQueue();
      if (state.viewMode === 'iframe' || state.viewMode === 'pdf') {
        renderViewer();
      }
      showToast('Back online.');
    });

    window.addEventListener('offline', function onOffline() {
      renderNetworkStatus();
      if (state.viewMode === 'iframe' || state.viewMode === 'pdf') {
        renderViewer();
      }
      showToast('You are offline — Local Copy & Sheet Music remain ready.');
    });

    window.addEventListener('ga-ready', flushAnalyticsQueue);

    // Quick-Add Bar
    dom.quickAddForm.addEventListener('submit', function onQuickAdd(event) {
      event.preventDefault();
      const rawUrl = dom.quickUrl.value.trim();
      const rawTitle = dom.quickTitle.value.trim();
      const cleanUrl = rawUrl ? sanitizeHttpUrl(rawUrl) : '';

      if (rawUrl && !cleanUrl) {
        showToast('Please enter a valid http:// or https:// URL.');
        dom.quickUrl.focus();
        return;
      }
      if (!cleanUrl && !rawTitle) {
        showToast('Enter a song URL or title to Quick Add.');
        dom.quickUrl.focus();
        return;
      }

      const added = addSongRecord({
        title: rawTitle || deriveTitleFromUrl(cleanUrl),
        url: cleanUrl,
        tradition: dom.quickTradition.value,
        tuning: dom.quickTuning.value
      }, 'quick_add');

      dom.quickUrl.value = '';
      dom.quickTitle.value = '';
      showToast('Added "' + added.title + '" to your Songbag.');
    });

    // Library Filters
    dom.searchInput.addEventListener('input', function onSearch() {
      state.filters.search = dom.searchInput.value;
      renderSongList();
    });

    dom.filterTradition.addEventListener('change', function onTraditionFilter() {
      state.filters.tradition = dom.filterTradition.value;
      renderSongList();
    });

    dom.filterTuning.addEventListener('change', function onTuningFilter() {
      state.filters.tuning = dom.filterTuning.value;
      renderSongList();
    });

    dom.sortSongs.addEventListener('change', function onSort() {
      state.filters.sort = dom.sortSongs.value;
      renderSongList();
    });

    dom.btnFilterFavorites.addEventListener('click', function onFavFilter() {
      state.filters.favoritesOnly = !state.filters.favoritesOnly;
      dom.btnFilterFavorites.setAttribute('aria-pressed', String(state.filters.favoritesOnly));
      renderSongList();
    });

    // Viewer Header Actions
    dom.btnToggleFavorite.addEventListener('click', toggleSelectedFavorite);
    dom.btnMarkPracticed.addEventListener('click', markSelectedSongPracticed);
    dom.btnEditSong.addEventListener('click', function onEdit() {
      const song = getSelectedSong();
      if (song) openSongModal(song);
    });
    dom.btnDeleteSong.addEventListener('click', deleteSelectedSong);

    // Tabs
    dom.tabSnapshot.addEventListener('click', function onTabSnap() {
      setViewMode('snapshot');
    });
    dom.tabIframe.addEventListener('click', function onTabIframe() {
      setViewMode('iframe');
    });
    dom.tabPdf.addEventListener('click', function onTabPdf() {
      setViewMode('pdf');
    });

    // Local Copy Sub-Mode Toggle (Sheet Music | ABC Text | Chords/Lyrics) + Play/Stop & Print
    dom.subtabSheet.addEventListener('click', function onSubSheet() {
      setLocalSubMode('sheet');
    });
    dom.subtabAbc.addEventListener('click', function onSubAbc() {
      setLocalSubMode('abc');
    });
    dom.subtabLyrics.addEventListener('click', function onSubLyrics() {
      setLocalSubMode('lyrics');
    });
    dom.btnAbcFallbackText.addEventListener('click', function onAbcFallbackText() {
      setLocalSubMode('abc');
    });
    dom.btnPlayAbc.addEventListener('click', toggleAbcPlayback);
    dom.btnPrintSheet.addEventListener('click', function onPrintSheet() {
      window.print();
    });

    // PDF Viewer Controls
    dom.btnPdfToSnapshot.addEventListener('click', function onPdfToSnap() {
      setViewMode('snapshot');
    });
    dom.btnPdfOfflineSnapshot.addEventListener('click', function onPdfOfflineSnap() {
      setViewMode('snapshot');
    });
    dom.btnAddPdfNow.addEventListener('click', function onAddPdfNow() {
      const song = getSelectedSong();
      if (!song) return;
      openSongModal(song);
      dom.editPdfUrl.focus();
    });

    // Reader controls
    dom.btnFontDec.addEventListener('click', function onFontDec() {
      state.prefs.fontSize = Math.max(FONT_MIN, state.prefs.fontSize - 2);
      savePrefs();
      renderReaderPrefs();
    });
    dom.btnFontInc.addEventListener('click', function onFontInc() {
      state.prefs.fontSize = Math.min(FONT_MAX, state.prefs.fontSize + 2);
      savePrefs();
      renderReaderPrefs();
    });
    dom.btnFontReset.addEventListener('click', function onFontReset() {
      state.prefs.fontSize = FONT_DEFAULT;
      savePrefs();
      renderReaderPrefs();
    });
    dom.toggleMonospace.addEventListener('change', function onMonospaceToggle() {
      state.prefs.monospace = dom.toggleMonospace.checked;
      savePrefs();
      renderReaderPrefs();
    });
    dom.btnQuickEditSnapshot.addEventListener('click', function onQuickEditSnap() {
      const song = getSelectedSong();
      if (!song) return;
      openSongModal(song);
      dom.editSnapshot.focus();
    });
    dom.btnAddSnapshotNow.addEventListener('click', function onAddSnapNow() {
      const song = getSelectedSong();
      if (!song) return;
      openSongModal(song);
      dom.editSnapshot.focus();
    });

    // Iframe fallback controls
    dom.btnIframeOpenOriginal.addEventListener('click', function onIframeFallback() {
      const song = getSelectedSong();
      if (!song || !song.url) return;
      trackEvent('iframe_blocked_fallback', {
        reason: 'user_fallback',
        host: extractHost(song.url)
      });
      window.open(song.url, '_blank', 'noopener,noreferrer');
    });

    dom.songIframe.addEventListener('error', function onIframeError() {
      const song = getSelectedSong();
      if (!song || !song.url) return;
      trackEvent('iframe_blocked_fallback', {
        reason: 'iframe_error',
        host: extractHost(song.url)
      });
      showToast('Embedded site failed to load. Use "Open Original" or Local Snapshot Copy.');
    });

    dom.btnSwitchToSnapshot.addEventListener('click', function onSwitchSnap() {
      setViewMode('snapshot');
    });
    dom.btnOfflineToSnapshot.addEventListener('click', function onOfflineSnap() {
      setViewMode('snapshot');
    });
    dom.btnAddUrlNow.addEventListener('click', function onAddUrlNow() {
      const song = getSelectedSong();
      if (!song) return;
      openSongModal(song);
      dom.editUrl.focus();
    });

    // New Song & Empty State buttons
    dom.btnNewSong.addEventListener('click', function onNewSong() {
      openSongModal(null);
    });
    dom.btnEmptyNew.addEventListener('click', function onEmptyNew() {
      openSongModal(null);
    });
    dom.btnEmptyBookmarklet.addEventListener('click', openBookmarkletModal);

    // Song Modal
    dom.editSnapshot.addEventListener('input', autoResizeSnapshotTextarea);
    dom.editSnapshot.addEventListener('paste', function onSnapshotPaste() {
      window.requestAnimationFrame(autoResizeSnapshotTextarea);
    });
    dom.btnCloseSongModal.addEventListener('click', function onCloseSong() {
      dom.songModal.close();
    });
    dom.btnCancelSongModal.addEventListener('click', function onCancelSong() {
      dom.songModal.close();
    });
    dom.songForm.addEventListener('submit', function onSaveSong(event) {
      event.preventDefault();
      const rawUrl = dom.editUrl.value.trim();
      const cleanUrl = rawUrl ? sanitizeHttpUrl(rawUrl) : '';
      if (rawUrl && !cleanUrl) {
        showToast('External URL must start with http:// or https://');
        dom.editUrl.focus();
        return;
      }

      const rawPdfUrl = dom.editPdfUrl.value.trim();
      const cleanPdfUrl = rawPdfUrl ? sanitizeHttpUrl(rawPdfUrl) : '';
      if (rawPdfUrl && !cleanPdfUrl) {
        showToast('Sheet Music PDF URL must start with http:// or https://');
        dom.editPdfUrl.focus();
        return;
      }

      const payload = {
        title: dom.editTitle.value.trim(),
        url: cleanUrl,
        pdfUrl: cleanPdfUrl,
        tradition: dom.editTradition.value,
        genre: dom.editGenre.value.trim(),
        key: dom.editKey.value.trim(),
        tuning: dom.editTuning.value,
        capo: dom.editCapo.value,
        bpm: dom.editBpm.value,
        favorite: dom.editFavorite.checked,
        snapshot: dom.editSnapshot.value,
        notes: dom.editNotes.value
      };

      const editId = dom.editSongId.value.trim();
      if (editId) {
        const updated = updateSongRecord(editId, payload);
        if (updated) {
          const hasAbc = parseAbcSnapshot(updated.snapshot).hasAbc;
          if (hasAbc && state.localSubMode !== 'abc') {
            state.localSubMode = 'sheet';
            renderViewer();
          }
          showToast('Saved changes to "' + updated.title + '".');
        }
      } else {
        const added = addSongRecord(payload, 'modal');
        showToast('Added "' + added.title + '" to your Songbag.');
      }

      dom.songModal.close();
    });

    // Bookmarklet Modal
    dom.btnOpenBookmarklet.addEventListener('click', openBookmarkletModal);
    dom.btnCloseBookmarkletModal.addEventListener('click', function onCloseBm() {
      dom.bookmarkletModal.close();
    });
    dom.btnDoneBookmarklet.addEventListener('click', function onDoneBm() {
      dom.bookmarkletModal.close();
    });
    dom.bookmarkletBaseUrl.addEventListener('input', refreshBookmarkletPreview);
    dom.bookmarkletDragLink.addEventListener('click', function onClickDragLink(event) {
      event.preventDefault();
      showToast('Drag "+ Add to Songbag" onto your Chrome Bookmarks Bar!');
    });
    dom.btnCopyBookmarklet.addEventListener('click', function onCopyBm() {
      const code = dom.bookmarkletCode.value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function copied() {
          showToast('Bookmarklet code copied to clipboard.');
        }).catch(function fallbackCopy() {
          dom.bookmarkletCode.select();
          document.execCommand('copy');
          showToast('Bookmarklet code copied.');
        });
      } else {
        dom.bookmarkletCode.select();
        document.execCommand('copy');
        showToast('Bookmarklet code copied.');
      }
    });
    dom.btnTestBookmarklet.addEventListener('click', function onTestBm() {
      dom.bookmarkletModal.close();
      const added = addSongRecord({
        title: 'Drowsy Maggie (Bookmarklet Test)',
        url: 'https://thesession.org/tunes/27',
        tradition: 'Irish',
        genre: 'Irish Reel',
        key: 'Edor',
        tuning: 'Standard',
        snapshot: 'X: 1\nT: Drowsy Maggie\nR: reel\nM: 4/4\nK: Edor\n|: E2BE dEBE | E2BE AFDF | E2BE dEBE | BABc dAFD :|'
      }, 'bookmarklet');
      showToast('Simulated bookmarklet add: "' + added.title + '".');
    });

    // Backup Export & Import
    dom.btnExportJson.addEventListener('click', exportSongbagJson);
    dom.btnImportJson.addEventListener('click', function onClickImport() {
      dom.importFileInput.click();
    });
    dom.importFileInput.addEventListener('change', function onImportChange() {
      if (dom.importFileInput.files && dom.importFileInput.files[0]) {
        handleImportFileSelected(dom.importFileInput.files[0]);
      }
    });
    dom.btnCloseImportModal.addEventListener('click', function onCloseImp() {
      state.pendingImportSongs = null;
      dom.importModal.close();
    });
    dom.btnCancelImport.addEventListener('click', function onCancelImp() {
      state.pendingImportSongs = null;
      dom.importModal.close();
    });
    dom.btnConfirmImport.addEventListener('click', confirmImportSongs);

    // Consent Mode v2 Banner & Footer Privacy Settings
    dom.btnConsentAccept.addEventListener('click', acceptAnalyticsConsent);
    dom.btnConsentDecline.addEventListener('click', declineAnalyticsConsent);
    dom.linkPrivacySettings.addEventListener('click', function onOpenPrivacy(event) {
      event.preventDefault();
      showConsentBanner();
    });
  }

  // ---------- Bootstrap ----------
  function finishStartupSelection() {
    // Handle ?add=1&url=...&title=...&text=... or Web Share Target params
    const handledIncoming = handleIncomingAddParams();

    if (!handledIncoming) {
      if (state.songs.length) {
        selectSong(state.songs[0].id, { trackOpen: false });
      } else {
        renderSongList();
        renderViewer();
      }
    }
  }

  function init() {
    loadPrefs();
    state.viewMode = state.prefs.preferredView;

    renderNetworkStatus();
    renderReaderPrefs();
    bindEvents();
    initConsentBanner();
    initInstallPrompt();
    registerServiceWorker();

    // Flush any events queued while offline in a previous session
    flushAnalyticsQueue();

    // Track PWA launch
    trackEvent('pwa_launch', {
      launch_mode: isStandalonePwa() ? 'standalone' : 'browser',
      is_online: navigator.onLine
    });

    const savedSongs = getSavedSongsFromStorage();
    if (savedSongs !== null) {
      state.songs = savedSongs;
      finishStartupSelection();
      return;
    }

    // First visit / empty storage: seed from ./starter-songs.json without overwriting later edits
    loadStarterSongsFromFile().then(function onStarterLoaded(result) {
      const latestSaved = getSavedSongsFromStorage();
      if (latestSaved !== null) {
        state.songs = latestSaved;
        finishStartupSelection();
        return;
      }

      if (result.prefs) {
        let hasSavedPrefs = false;
        try {
          hasSavedPrefs = localStorage.getItem(STORAGE_KEYS.PREFS) !== null;
        } catch (_) {
          hasSavedPrefs = true;
        }
        if (!hasSavedPrefs) {
          applyPrefsObject(result.prefs);
          savePrefs();
          state.viewMode = state.prefs.preferredView;
          renderReaderPrefs();
        }
      }

      state.songs = result.songs;
      saveSongs(state.songs);
      finishStartupSelection();
    });
  }

  init();
})();
