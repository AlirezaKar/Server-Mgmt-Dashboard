# NexusOps — Server Management Dashboard

A client-side React, TypeScript and Vite dashboard for tracking SSH hosts and VPS instances. Run with `npm install` and `npm run dev`; production builds use `npm run build`.

On first visit the demo vault uses passphrase **nexus2026**. Change it before entering real data. Vault data is encrypted in browser localStorage using PBKDF2-SHA256 and AES-256-GCM. A secure context (HTTPS or localhost) with Web Crypto is required. Data remains on this browser/device; export a backup to move it. Plain JSON exports contain secrets in cleartext. Encrypted exports use the current passphrase.

This is an offline management inventory, not a remote administration service: telemetry, terminal commands, ping, VPS power and snapshots are simulations and do not contact servers. Two-factor authentication is not implemented. Generated Ed25519 private keys are downloaded as PKCS#8 PEM and are not stored in the vault; keep the downloaded file safe. Changing or losing the passphrase without a backup makes the encrypted vault unrecoverable.
