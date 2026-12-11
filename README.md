# Abhi's PW — macOS

This repository packages the same Electron desktop app as the Windows project for macOS.

## Build on a Mac

Requires Node.js 22.

```bash
npm install
npm start
npm run build:mac
```

The build creates a universal macOS **DMG** installer and **ZIP** app package for both Apple Silicon (M-series) and Intel Macs.

## Download the built app

Every push to `main` that changes the app or build configuration starts the macOS GitHub Actions workflow. You can also start it manually from **Actions → Build macOS App → Run workflow**. Download the `.dmg` or `.zip` from that workflow run's **Artifacts** section.

**Signing note:** this workflow creates an unsigned build. For distribution outside your own Mac, macOS Gatekeeper may show a security warning; Developer ID signing and notarization require an Apple Developer account and credentials.

The Windows source repository is kept separate and is not changed by this project.
