# How This Project Works

1. **`style.css` & `prefs.js`**
   - Uses a WCAG AAA high-contrast warm Team C amber accent (`#D95F0E` in light mode, `#FFA74D` in dark mode) on soft warm canvas (`#FAF7F2`) / deep charcoal (`#121417`).
   - Supports three scalable elderly-friendly text sizes (`normal`, `large`, `xlarge`) and instant `zh-HK` / `en` switching saved in `localStorage` (and synced optionally via Firebase Firestore).

2. **`hk-transit-api.js`**
   - Connects directly to live Hong Kong Government Open Data APIs:
     - **MTR**: `https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php` (all 10 lines with verified station codes)
     - **KMB / LWB**: `https://data.etabus.gov.hk/v1/transport/kmb/`
     - **Citybus (CTB)**: `https://rt.data.gov.hk/v2/transport/citybus/`
     - **Green Minibus (GMB)**: `https://data.etagmb.gov.hk/`

3. **`service-worker.js`**
   - Uses network-first for page navigations (with offline cache fallback), stale-while-revalidate for static assets, and never caches live external transport API responses.

4. **`android-app/`**
   - Standalone Android APK project wrapping the bundled web assets via `WebViewAssetLoader` and exposing a native `window.AndroidSpeech` JavaScript bridge powered by Android's `SpeechRecognizer` for Cantonese (`yue-Hant-HK`), Mandarin, and English speech-to-text.
   - Run `./android-app/sync-web.sh` whenever web files change before rebuilding the APK.
