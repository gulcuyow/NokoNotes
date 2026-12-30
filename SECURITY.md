# Security & Privacy Policy

## Offline-First Architecture

**NokoNotes** by **CervoCraft** (`com.cervocraft.nokonotes`) is designed as a **100% offline, zero-telemetry** personal notebook with a minimal attack surface:

- **No accounts, no cloud servers, no ads:** No login, tracking SDKs, analytics, external font requests, or ad libraries exist in the application.
- **Local-only user data:** Tasks, calendar notes, shopping lists, pastel notes, budget entries, and settings are stored strictly on the user's device in `localStorage` (`listele_beni_veriler_v1`).
- **Explicit permission minimization:** `scripts/configure-android-release.js` strips `com.google.android.gms.permission.AD_ID` (`tools:node="remove"`) and fails the build if sensitive permissions (camera, location, contacts, microphone, external storage) are ever introduced.
- **Safe local backup & export:** JSON backups and CSV exports are generated locally on explicit user action. Imported backups are validated and sanitized in memory (`veriyiNormalizeEt` & `butceVerisiniDogrula`) before touching stored data.
- **Local PIN privacy (`v1.1.0+`):** Optional Budget Lock hashes PINs and recovery answers locally via Web Crypto `SHA-256` with a 5-attempt 30-second cooldown and automatic background re-lock (never stored in plaintext).
- **No hardcoded secrets:** Release keystores and signing passwords are never committed to Git (`.gitignore` excludes `*.jks`, `*.keystore`, `*.p12`, `keystore.properties`); CI reads them strictly through `env:` from GitHub Actions Secrets and deletes temporary keystores via `trap ... EXIT`.

For end-user privacy details (Turkish & English), see [`docs/privacy-policy.html`](docs/privacy-policy.html) (live: `https://gulcuyow.github.io/NokoNotes/docs/privacy-policy.html`).

---

## Supported Versions

Security fixes are applied to the latest commit on `main` and shipped in the next release build.

| Version | Supported |
|---|---|
| `1.0.x` / `main` | Yes |
| Pre-release builds (`< 1.0.0` store launch) | No |

---

## Reporting a Vulnerability

If you discover a security issue (such as unsafe WebView handling, backup parsing bugs, accidental secret exposure, or a dependency vulnerability), please **do not** open a public issue with exploit details.

Instead, report it privately via email at **[cervocraft@gmail.com](mailto:cervocraft@gmail.com)** or via **GitHub Security Advisories** (`Security → Advisories → Report a vulnerability`) on [`gulcuyow/NokoNotes`](https://github.com/gulcuyow/NokoNotes/security/advisories). Please include steps to reproduce and affected files so we can investigate and fix promptly.
