# NokoNotes — Master Architecture Walkthrough

## 1. Project Overview

**NokoNotes** (`com.cervocraft.nokonotes` · by **CervoCraft**) is a calm, ad-free, 100% offline personal notebook combining four everyday modules in one pocket app: **To-Do List + Mini Pocket Calendar**, **Smart Aisle-Grouped Shopping Lists**, **Pastel Notes**, and **Monthly Budget & Savings Vaults**, plus a **Profile & Appearance** tab.

- **Zero-Bundler, Zero-Framework Frontend:** Pure HTML (`index.html`), modular CSS custom properties (`style.css`), and 13 ordered Vanilla JS scripts — zero React/Vite/Webpack, zero external font requests, zero tracking or ad SDKs.
- **Mobile Packaging (Capacitor 8 — Ephemeral Native Shell):** `android/` and `ios/` are excluded from Git and generated deterministically in CI (or locally) via `scripts/prepare-web.js`, `scripts/setup-android-assets.sh`, `scripts/configure-android-release.js` (Android 16 / `minSdk 24` / `targetSdk 36`, `< 600dp` phone portrait lock / free tablet orientation), and `scripts/configure-ios.js` + `ios-templates/PrivacyInfo.xcprivacy` (turnkey zero-cost macOS Simulator / TestFlight IPA).
- **Studio Standards:** Follows the shared [CervoCraft Architecture Standard](cervocraft-standard.md) and repo-specific [AGENTS.md](../AGENTS.md) (including the zero-jargon communication rule for the product owner).

---

## 2. Repository Structure & Script Load Order

Because the frontend runs without a bundler, [index.html](../index.html) loads all 13 runtime scripts in strict dependency order:

| # | File | Responsibility (SRP) |
|---|---|---|
| 1 | `i18n.js` | `APP_BRAND_NAME`, `LANGUAGES` (8 locales at 100% key parity), `CURRENCIES`, `THEMES`, `TRANSLATIONS`, `t()`, `detectBrowserLanguage()`, `yuzdeFormatla()` |
| 2 | `brand.js` | Zero-dependency frozen **CervoCraft** studio constants (`CERVOCRAFT_BRAND`, `CERVOCRAFT_PALETTE`, `CERVOCRAFT_ASSETS`) |
| 3 | `themes.js` | 42-theme catalog (`THEME_GROUPS`, `EXTRA_THEME_CATALOG`), dynamic pigment/contrast engine (`dinamikTemaUygula`), and `temaKoyuMu()` |
| 4 | `entitlements.js` | Isolated **NokoNotes Plus** feature gate (`PLUS_ENABLED`, `FEATURE_CATALOG`, `FREE_LIMITS`, `BillingAdapter` seam — DIP) |
| 5 | `budget-lock.js` | 4-digit PIN & locale-safe recovery answer `SHA-256` hashing (Web Crypto), 5-attempt 30s cooldown |
| 6 | `dialogs.js` | Re-entrancy-safe Promise dialogs (`pastelConfirm`, `pastelPrompt`, `pastelChoice`) and OCP `MODAL_CLOSERS` registry |
| 7 | `reminders.js` | Calendar repeat horizons (daily/weekly/monthly/yearly with end-of-month clamping), notification candidate builder, signature dedup, and `@capacitor/local-notifications` bridge |
| 8 | `shopping-smart.js` | Multilingual aisle classifier (`detectShoppingCategory`), grocery suggestions, and product name normalization |
| 9 | `budget.js` | Monthly summary math (`hesaplaAyOzeti` without credit-card double counting), exact-cent installment splits, carryover sync, savings vaults, and schema validator (`butceVerisiniDogrula`) |
| 10 | `storage.js` | `STORAGE_KEY = "listele_beni_veriler_v1"`, `verileriYukle`, `verileriKaydet`, hostile-backup per-item sanitizer (`veriyiNormalizeEt`), clipboard & native share/export helpers |
| 11 | `reorder.js` | Pointer/touch drag-and-drop reordering (`dizideTasi`, `surukleSiralaBagla`) |
| 12 | `splash-audio.js` | 4-stage organic stamp startup animation and zero-asset Web Audio synthesizer (`acilisAnimasyonunuOynat`) |
| 13 | `app.js` | Central `state`, 5-tab UI rendering, 15 `.modal-backdrop` controllers, JSON/CSV backup & restore, mobile lifecycle (`visibilitychange`, `pagehide`, `App.appStateChange`), and Android hardware Back handler |

Supporting tooling & docs:
- `sw.js` & `manifest.json` — Offline-first Web / iOS Safari PWA precache and manifest.
- `assets/brand/*.webp` — Lightweight (~70 KB) CervoCraft monograms & terracotta studio seal.
- `scripts/sync-version.js` — Single-source SemVer (`major * 10000 + minor * 100 + patch`) sync across `package.json`, `package-lock.json`, `app.js`, `sw.js`, `index.html`, and `scripts/configure-android-release.js`.
- `scripts/prepare-web.js` — Verifies version sync and builds clean `www/` payload for Capacitor.
- `scripts/setup-android-assets.sh` — Single `cap sync android` + adaptive icons/splash generator.
- `scripts/configure-android-release.js` — Android 16 (`minSdk 24` / `compileSdk 36` / `targetSdk 36`), `testOnly=false`, `v1+v2+v3` signing, ProGuard keep rules, `AD_ID` removal (`tools:node="remove"`), forbidden-permission assertion, vector deer-track notification icon, and `< 600dp` dynamic portrait lock in `MainActivity.java`.
- `scripts/configure-ios.js` & `ios-templates/PrivacyInfo.xcprivacy` — Idempotent iOS `Info.plist` (8 locales, iPhone portrait / iPad all orientations, `ITSAppUsesNonExemptEncryption = false`), `project.pbxproj` (`MARKETING_VERSION`, `CURRENT_PROJECT_VERSION`, `PrivacyInfo.xcprivacy` bundle, optional App-target-only Manual Release signing).
- `tests/health.test.js` — Zero-dependency `node --test` health suite (< 0.5s).
- `.github/workflows/` — `build-android-apk.yml` (reusable core engine), `build-android-release.yml` (`v*` tag / manual Google Play release caller), `ios-build.yml` (manual-dispatch macOS Simulator / TestFlight IPA).

---

## 3. Core Invariants & Architectural Rules

1. **Data Compatibility & Hostile Backup Defense:**
   - All user data lives under `STORAGE_KEY = "listele_beni_veriler_v1"`. Never rename or wipe this key; evolve schemas via defensive migrations inside `verileriNormalizeEt()` and `butceVerisiniDogrula()`.
   - Backup restore validates and sanitizes completely in memory before touching `localStorage`.
2. **8-Language i18n Parity (`100%`):**
   - `tr`, `en`, `en-GB`, `de`, `fr`, `es`, `it`, `ja` must maintain 100% key parity (verified by `npm test`). `en-GB` layers only UK spelling/terminology overrides onto `en`.
   - Never hardcode `"tr-TR"` for case folding; use `aktifLocale()` or locale-safe normalization.
3. **Ethical Freemium & Plus Isolation (`entitlements.js`):**
   - `v1.0.0` launches 100% free (`PLUS_ENABLED = false`). Existing user data is never locked or hidden when future Plus limits apply; limits gate only creation of new items above the free tier.
   - Zero ads by default; `AD_ID` permission is explicitly stripped at manifest build time.
4. **Modal & Back-Button Contract:**
   - Every modal uses `.modal-backdrop` + `[hidden]` and registers a closer in `MODAL_CLOSERS` (`dialogs.js`). `Escape`, backdrop clicks, and Android hardware `backButton` share one unified closer path, and Promise dialogs always resolve cleanly even under re-entrant openings.
5. **Single-Source SemVer & Hardened CI/CD:**
   - Edit only `"version"` in `package.json` and run `npm run version:sync`.
   - CI enforces `npm ci`, `npm test`, `npm run prepare:web`, `build-android` (`contents: read`) vs `publish-github-release` (`contents: write`), `timeout-minutes`, 4/4 `ANDROID_KEYSTORE_*` validation, single-step `trap` keystore cleanup, `apksigner verify`, `aapt2` `testOnly` rejection, and `jarsigner -verify` for `.aab`.

---

## 4. Verification Commands

```powershell
# Run full zero-dependency Node test suite (< 0.5s)
npm test

# Verify single-source SemVer synchronization
npm run version:check

# Validate versions and build clean www/ bundle for Capacitor
npm run prepare:web
```
