# NexusOps — Server Management Dashboard

A client-side React, TypeScript and Vite dashboard for tracking SSH hosts and VPS instances. Run with `npm install` and `npm run dev`; production builds use `npm run build`.

On first visit the demo vault uses email **admin@nexusops.local** and passphrase **nexus2026**. Enter them manually, or use **Create local vault** to register a local operator and choose a passphrase. Registration replaces the existing vault on this browser after confirmation; export a backup first if needed. You can start with demo data or an empty vault. This is not an online account and cannot be accessed from another device without exporting a backup. Change the demo passphrase before entering real data. Vault data is encrypted in browser localStorage using PBKDF2-SHA256 and AES-256-GCM. A secure context (HTTPS or localhost) with Web Crypto is required. Data remains on this browser/device; export a backup to move it. Plain JSON exports contain secrets in cleartext. Encrypted exports use the current passphrase.

This is an offline management inventory, not a remote administration service: per-server monitoring values, terminal commands, ping, VPS power and snapshots are simulations and do not contact servers. Two-factor authentication is not implemented. Generated Ed25519 private keys are downloaded as PKCS#8 PEM and are not stored in the vault; keep the downloaded file safe. Changing or losing the passphrase without a backup makes the encrypted vault unrecoverable.

## Windows helper

Run `helper.bat` from Windows Command Prompt or double-click it. The menu installs dependencies, starts the development server or production preview, runs build/type checks, displays diagnostic information and supports Git fetch, pull and push. Stop a running server with Ctrl+C (Windows may ask whether to terminate the batch job).

The pull and push options fetch and list remote `origin` branches for numbered selection. For safety, the selected remote branch must match the currently checked-out local branch; the helper does not switch branches or merge another branch into it. Confirm the operation when prompted. Push sends existing commits only—it does not stage or commit changes. New local-only branches must be published separately before they appear in the remote list.
