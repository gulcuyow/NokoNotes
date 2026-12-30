# Changelog

All notable changes to **NokoNotes** (`com.cervocraft.nokonotes` · by **CervoCraft**) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses semantic versioning synced from [`package.json`](package.json) (`versionCode = major × 10000 + minor × 100 + patch`).

---

## [Unreleased]

### Added
- **CervoCraft Architecture Standard Alignment:** Added [`docs/walkthrough_master.md`](docs/walkthrough_master.md) and shared [`docs/cervocraft-standard.md`](docs/cervocraft-standard.md), updated [`docs/privacy-policy.html`](docs/privacy-policy.html) with automatic browser language detection and `com.cervocraft.nokonotes` subtitle, aligned `.gitignore` signing patterns, and upgraded Android CI GitHub Actions to Node 24-ready versions (`@v7`/`@v6`/`@v8`).
- **Turnkey Zero-Cost iOS Readiness:** Added `@capacitor/ios@^8.0.0`, mobile-safe `ios` config in `capacitor.config.json`, Apple [`ios-templates/PrivacyInfo.xcprivacy`](ios-templates/PrivacyInfo.xcprivacy) (`NSPrivacyTracking = false`, `UserDefaults CA92.1`), idempotent [`scripts/configure-ios.js`](scripts/configure-ios.js) (8 locales, iPhone portrait / iPad free orientation, single-source SemVer, App-target-only Manual Release signing), manual-dispatch [`.github/workflows/ios-build.yml`](.github/workflows/ios-build.yml), and automated iOS CI tests in `tests/health.test.js`.

---

## [1.0.0] — 2026-12-30 *(Google Play Initial Free Release · `versionCode: 10000`)*

### Added
- **CervoCraft Indie Studio Branding:** Integrated portable zero-dependency [`brand.js`](brand.js) and lightweight `assets/brand/*.webp` (~70 KB), Terracotta studio seal & colophon in Profile, subtle `by CervoCraft` splash signature, and studio header/footer on [`docs/privacy-policy.html`](docs/privacy-policy.html).
- **7-Language Google Play Store Launch Kit (`docs/play-store/`):** Complete `tr`, `en`, `de`, `fr`, `es`, `it`, and `ja` store listings, 50 verified PNG graphics (`512×512` icon, 7 × `1024×500` feature graphics, 42 × `1080×2160` phone screenshots), Play Console form answers, and closed-testing checklist.
- **Zero-Bundler Modular Core (`M-16`):** Extracted [`dialogs.js`](dialogs.js) (re-entrancy-safe Promise dialogs + OCP `MODAL_CLOSERS` registry), [`storage.js`](storage.js) (persistence, hostile-backup per-item sanitizer, clipboard & share helpers), and [`splash-audio.js`](splash-audio.js) from `app.js`.
- **Mobile Lifecycle & Security Hardening:** Added `visibilitychange`, `pagehide`, and Capacitor `App.appStateChange` handlers for automatic save, background budget auto-relock (closing open budget modals), and midnight calendar rollover refresh.
- **Unified CI/CD & Deterministic SemVer (`M-06`, `M-11`, `M-12`, `M-13`):** Added [`scripts/sync-version.js`](scripts/sync-version.js), [`scripts/setup-android-assets.sh`](scripts/setup-android-assets.sh), [`package-lock.json`](package-lock.json), reusable `workflow_call` APK/AAB pipeline with `v*` tag GitHub Releases, `ANDROID_KEYSTORE_*` signing, `apksigner` + `jarsigner` verification, and pre-build `npm test` gate.
- **Automated Health Suite (`tests/health.test.js`):** 12 zero-dependency `node --test` suites covering JS syntax, 8-language `i18n` parity, SemVer sync, shopping aisle classification, PIN/recovery locale safety, reminder horizons, budget math, dialog re-entrancy, hostile backup sanitization, CI security rules, and CervoCraft brand/package integrity.

### Changed
- **Package Identifier:** Standardized Android `applicationId` to `com.cervocraft.nokonotes` (matching `com.cervocraft.linedry`) and updated `scripts/configure-android-release.js` to read `appId` dynamically from `capacitor.config.json`.
- **Free-Only `v1.0.0` Store Launch Mode:** Set `PLUS_ENABLED = false` in [`entitlements.js`](entitlements.js) to hide developer test toggles and future `v1.1.0` Plus features cleanly; added universal `[hidden] { display: none !important; }` guard.
- **Calm Navigation & Privacy Policy (`M-01`):** Replaced noisy `99+` nav badges with theme-colored indicator dots (`.nav-dot`), scoped pending count to current/overdue tasks, and finalized `cervocraft@gmail.com` in [`docs/privacy-policy.html`](docs/privacy-policy.html).

---

## [Pre-Release Milestones (`v2.0.0` – `v2.4.0` Internal Testing)]

### Highlights
- Built offline-first personal notebook across 4 tabs (To-Do + Mini Calendar, Smart Shopping Lists, Pastel Notes, Monthly Budget & Savings Vaults) plus Profile & Settings.
- Expanded localization to 8 languages (`tr`, `en`, `en-GB`, `de`, `fr`, `es`, `it`, `ja`) with 100% key parity.
- Added 42-theme catalog (`themes.js`) including a free high-contrast Colorblind-Friendly theme, plus `[data-dark="true"]` unified dark styling.
- Added `entitlements.js` feature gate (`M-17`), `budget-lock.js` 4-digit PIN & recovery module, `reminders.js` local notification scheduling, and `reorder.js` drag-and-drop sorting.
- Completed `A-01`–`A-06` backend bugfixes (locked budget export guard, notification signature dedup, locale-safe PIN recovery, full reset cleanup, Android Back search reset, carryover edit sync) and `B-01`–`B-06` Clean Code simplifications.
- Configured Android 16 (API 36), `testOnly=false`, `AD_ID` removal, zero unnecessary permissions, custom deer-track notification vector icon, and portrait-phone / free-tablet orientation.
