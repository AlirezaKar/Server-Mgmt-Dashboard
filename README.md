# NexusOps — Server Management Dashboard

A client-side React, TypeScript and Vite dashboard for tracking SSH hosts and VPS instances. Run with `npm install` and `npm run dev`; production builds use `npm run build`.

On first visit, create a local vault with your own email and passphrase. You can start with demo data or an empty vault. Existing vaults from previous versions remain available with their original credentials. Creating another vault replaces the existing vault on this browser after confirmation; export a backup first. This is not an online account and cannot be accessed from another device without exporting data.

Vault data is encrypted in browser localStorage using PBKDF2-SHA256 and AES-256-GCM. A secure context (HTTPS or localhost) with Web Crypto is required. Plain JSON exports contain server secrets in cleartext but omit the authenticator secret. Encrypted backups include the authenticator secret. Imports restore inventory data while preserving the current local vault's authenticator setting.

### Authenticator unlock check

In Security & Audit, choose **Set up**, add a time-based account manually in an authenticator app using the displayed secret, and enter its six-digit code to verify. Use a current code to disable it. Device clocks must be accurate; one adjacent 30-second interval is accepted. This is only a local UI check, **not robust two-factor authentication**: the authenticator secret is encrypted with the same passphrase as the vault, so someone with the vault file and passphrase can extract it or bypass the check. It does not protect an SSH server or online account. There is no recovery-code service; keep your authenticator's recovery method safe. Losing access to your authenticator prevents ordinary UI unlock; resetting deletes the local vault. A knowledgeable person with the passphrase can recover an encrypted vault outside the UI.

Test the TOTP implementation with Node 22+: `node --experimental-strip-types --test tests/totp.test.mjs`.

This is an offline management inventory, not a remote administration service: per-server monitoring values, terminal commands, ping, VPS power and snapshots are simulations and do not contact servers. Generated Ed25519 private keys are downloaded as PKCS#8 PEM and are not stored in the vault; keep the downloaded file safe. Changing or losing the passphrase without a backup makes the encrypted vault unrecoverable.

## Windows helper

Run `helper.bat` from Windows Command Prompt or double-click it. The menu installs dependencies, starts the development server or production preview, runs build/type checks, displays diagnostic information and supports Git fetch, pull and push. Stop a running server with Ctrl+C (Windows may ask whether to terminate the batch job).

The pull and push options fetch and list remote `origin` branches for numbered selection. For safety, the selected remote branch must match the currently checked-out local branch; the helper does not switch branches or merge another branch into it. Confirm the operation when prompted. Push sends existing commits only—it does not stage or commit changes. New local-only branches must be published separately before they appear in the remote list.
