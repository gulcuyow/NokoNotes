<div align="center">

<img src="docs/play-store/en/feature-graphic-1024x500.png" alt="NokoNotes — Calm Offline Personal Notebook by CervoCraft" width="100%" />

# NokoNotes

**A calm, ad-free, 100% offline personal notebook by [CervoCraft](mailto:cervocraft@gmail.com) — bringing together daily tasks, a mini calendar, smart aisle-grouped shopping lists, pastel notes, and monthly budget & savings tracking in one zero-clutter pocket app.**

![Version](https://img.shields.io/badge/version-1.0.0-47624f?style=flat-square)
![Platform](https://img.shields.io/badge/platform-Android%20(API%2036)%20%7C%20iOS%20Ready%20%7C%20Web%20PWA-1e352f?style=flat-square)
![Languages](https://img.shields.io/badge/languages-8%20Languages%20(100%25%20Parity)-c86b45?style=flat-square)
![Architecture](https://img.shields.io/badge/frontend-Zero--Bundler%20Vanilla%20JS-566b3f?style=flat-square)
![Privacy](https://img.shields.io/badge/privacy-100%25%20Offline%20%C2%B7%20Zero%20Ads%20%C2%B7%20No%20Accounts-8c6d32?style=flat-square)

[Highlights](#highlights) • [Screenshots](#visual-showcase) • [Architecture](#architecture--repository-layout) • [Quick Start](#quick-start) • [Android & Releases](#android-builds--releases) • [Docs](#documentation--launch-kit)

</div>

---

## Visual Showcase

<p align="center">
  <img src="docs/play-store/en/01-todo.png" alt="To-Do List & Today Drawer" width="16%" />
  <img src="docs/play-store/en/02-calendar.png" alt="Mini Pocket Calendar" width="16%" />
  <img src="docs/play-store/en/03-shopping.png" alt="Smart Aisle-Grouped Shopping Lists" width="16%" />
  <img src="docs/play-store/en/04-notes.png" alt="Pastel Notes Grid" width="16%" />
  <img src="docs/play-store/en/05-budget.png" alt="Monthly Budget & Credit Card Split" width="16%" />
  <img src="docs/play-store/en/06-themes-night.png" alt="Night Mode & Eye-Friendly Themes" width="16%" />
</p>

---

## Highlights

- **To-Do List & Mini Pocket Calendar:** Organize daily tasks with pastel color tags, filter by status or color, reorder via touch/mouse drag-and-drop, and view dated entries in an integrated mini calendar with a collapsible *Today* drawer.
- **Smart Shopping Lists:** Maintain up to 3 customizable lists (*Groceries, Books, Self-Care* or your own names) with a morphing bottom bar, quantities & metric/imperial units, automatic multilingual aisle detection (`shopping-smart.js`), and one-tap copy/share.
- **Pastel Notes:** Capture ideas, recipes, and reading lists on soft pastel cards with pinning, color filters, drag-and-drop ordering, instant search, and one-tap clipboard copy.
- **Monthly Budget & Savings Vaults:** Track income, expenses, and monthly spending limits without double-counting credit card purchases, split card installments across months with exact cent rounding on the final installment, carry balances forward, and monitor multi-currency savings vaults.
- **Eye-Friendly Themes & Accessibility:** Ships with **7 free themes** in `v1.0.0` (*Day, Night, Spring, Summer, Autumn, Winter*, and a high-contrast *Colorblind-Friendly* palette), 3 text sizes (`A / A+ / A++`), customizable bottom tab order, and zero-flash dark mode startup.
- **8 Languages at 100% Parity:** Complete translations across `tr`, `en` (US), `en-GB` (UK), `de`, `fr`, `es`, `it`, and `ja`, including locale-aware week start, currency defaults, measurement units, and CSV delimiters.
- **100% Offline, Private & Lightweight:** Zero accounts, zero ads, zero analytics, zero external font requests, organic Web Audio splash stamp synthesis, and one-tap local JSON backup/restore + CSV budget export.
- **Ready for `v1.1.0` NokoNotes Plus:** Clean, isolated `entitlements.js` feature gate (`PLUS_ENABLED = false` for free-only `v1.0.0`) prepared for future Plus themes, 4-digit PIN Budget Lock with recovery, calendar reminders/notifications, and unlimited shopping lists.

---

## Architecture & Repository Layout

NokoNotes uses a **zero-bundler, zero-framework** Vanilla HTML + CSS + JS frontend packaged for mobile via **Capacitor 8** (`com.cervocraft.nokonotes`, Android `minSdk 24` / `targetSdk 36`):

```text
NokoNotes/
├── index.html                           # Single-page mobile shell & 15 modal dialogs
├── style.css                            # Modular CSS custom properties & [data-dark="true"] rules
├── i18n.js                              # 8-language dictionary (100% key parity) & locale helpers
├── brand.js                             # Zero-dependency CervoCraft studio brand constants
├── themes.js                            # 42-theme catalog & dynamic pigment/contrast engine
├── entitlements.js                      # Central Plus feature gate & BillingAdapter seam (SRP/DIP)
├── budget-lock.js                       # 4-digit PIN SHA-256 hashing, recovery & 5-try cooldown
├── dialogs.js                           # Re-entrancy-safe Promise dialogs & OCP MODAL_CLOSERS registry
├── reminders.js                         # Calendar repeat horizons & Capacitor local notifications
├── shopping-smart.js                    # Multilingual aisle classifier & grocery suggestions
├── budget.js                            # Financial math, installments, vaults & schema sanitizer
├── storage.js                           # localStorage persistence, hostile-backup sanitizer & share/export
├── reorder.js                           # Touch & mouse drag-and-drop list/grid reordering
├── splash-audio.js                      # 4-stage organic stamp animation & Web Audio synthesizer
├── app.js                               # Core state, active-tab rendering, lifecycle & Android Back handler
├── sw.js & manifest.json                # Offline-first Web / iOS Safari PWA support
├── capacitor.config.json                # Capacitor 8 config (com.cervocraft.nokonotes)
├── assets/
│   ├── brand/                           # Lightweight CervoCraft WebP monograms & terracotta seal (~70 KB)
│   └── *.png                            # App icons & adaptive splash artwork
├── ios-templates/
│   └── PrivacyInfo.xcprivacy            # Apple Privacy Manifest (UserDefaults CA92.1, zero tracking)
├── scripts/
│   ├── sync-version.js                  # Single-source SemVer -> versionCode (major*10000+minor*100+patch)
│   ├── prepare-web.js                   # Verifies version sync & copies web/brand files into www/
│   ├── setup-android-assets.sh          # Unified CI Capacitor + icon/splash generator (single cap sync)
│   ├── configure-android-release.js     # API 36, signing, ProGuard, AD_ID removal & <600dp portrait lock
│   └── configure-ios.js                 # Turnkey iOS Info.plist (8 locales), pbxproj & PrivacyInfo patcher
├── tests/
│   └── health.test.js                   # 13 zero-dependency Node tests (< 0.5s)
├── docs/
│   ├── cervocraft-standard.md           # Shared CervoCraft studio architecture, branding, SemVer & CI standard
│   ├── walkthrough_master.md            # Master architecture, script load order & data schema reference
│   ├── privacy-policy.html              # Live bilingual (TR / EN) Privacy Policy (GitHub Pages)
│   ├── play-store/                      # 7-language Google Play Store Launch Kit (50 PNGs + guide)
│   └── mentor-notes/                    # Architecture playbook, monetization guide & QA reports
└── .github/workflows/
    ├── build-android-apk.yml            # Unified CI engine: tests, signed APK/AAB & GitHub Release job
    ├── build-android-release.yml        # Thin caller: v* tag push or manual Google Play AAB release
    └── ios-build.yml                    # Manual CI (macos-15): zero-cost Simulator verify or TestFlight IPA
```

---

## Quick Start

### Prerequisites

- **Node.js** `20+` (used only for tests, version sync, and Capacitor packaging — zero runtime bundler required)

### 1. Preview Locally in Browser

Open [`index.html`](index.html) directly in a browser or serve locally (for PWA / Service Worker testing):

```bash
npx serve .
```

*(Best previewed in mobile portrait `393×851` viewport emulation.)*

### 2. Run Automated Health & Integrity Tests (Zero External Test Deps)

```bash
npm test                 # 13 tests: JS syntax, 8-lang i18n parity, budget math, dialogs, sanitizer, Android/iOS CI & brand
npm run version:check    # Verifies package.json version & SemVer versionCode across all files
npm run prepare:web      # Validates versions and builds www/ for Capacitor
```

### 3. Bumping a Release Version (Single Source of Truth)

Edit **only** `"version"` in [`package.json`](package.json) (e.g. `"1.0.0"` → `"1.0.1"`), then run:

```bash
npm run version:sync
```

This deterministically computes `versionCode = major × 10000 + minor × 100 + patch` (`1.0.0` → `10000`, `1.0.1` → `10001`, `1.1.0` → `10100`) and updates `package.json`, `package-lock.json`, `app.js`, `sw.js`, `index.html`, and `scripts/configure-android-release.js` in one step.

---

## Android Builds & Releases

Android builds run via GitHub Actions using 4 standard Repository Secrets shared in structure with **Line Dry: Nonogram**:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

| Trigger | Workflow | Output |
|---|---|---|
| Push to `main` (ignoring `docs/**`, `*.md`) | [`build-android-apk.yml`](.github/workflows/build-android-apk.yml) | Signed `NokoNotes-v<ver>-release.apk` (or debug fallback if secrets absent) |
| Tag push `v*` (e.g. `git tag v1.0.0 && git push origin v1.0.0`) | [`build-android-release.yml`](.github/workflows/build-android-release.yml) | Signed `.apk` + verified Google Play `NokoNotes-v<ver>-code<code>.aab` + GitHub Release |
| Manual dispatch (`Actions → Run workflow`) | Either workflow | Optional `build_aab` and `publish_release` toggles |

Every CI run enforces `npm ci`, `npm test`, `npm run prepare:web`, `apksigner verify` (v1+v2+v3), `testOnly` rejection, `jarsigner -verify` (for AAB), and `trap` cleanup of temporary keystores.

---

## Documentation & Launch Kit

| Document | Purpose |
|---|---|
| [`docs/cervocraft-standard.md`](docs/cervocraft-standard.md) | Shared CervoCraft studio architecture, branding, SemVer, Android 16, iOS & CI/CD standard |
| [`docs/walkthrough_master.md`](docs/walkthrough_master.md) | Master architecture walkthrough, 13-script load order & data safety contract |
| [`docs/play-store/PLAY-CONSOLE-REHBERI.md`](docs/play-store/PLAY-CONSOLE-REHBERI.md) | 7-language Google Play Store listing copy, form answers, keystore & release steps |
| [`docs/privacy-policy.html`](docs/privacy-policy.html) | Bilingual (TR / EN) Privacy Policy (`https://gulcuyow.github.io/NokoNotes/docs/privacy-policy.html`) |
| [`AGENTS.md`](AGENTS.md) | Architecture rules, script load order, Clean Code & SOLID guidelines |
| [`CHANGELOG.md`](CHANGELOG.md) | Release and milestone history |
| [`SECURITY.md`](SECURITY.md) | Offline-first security posture, data protection & vulnerability reporting |

---

## License & Copyright

All rights reserved — © **CervoCraft** (`cervocraft@gmail.com`). Source code, branding, and visual assets in this repository are proprietary unless explicitly licensed otherwise.
