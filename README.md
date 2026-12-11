# Abhi's PW for macOS

A macOS desktop build of the Abhi's PW study application.

## Download

Open the repository's **Actions** tab, select the latest successful **Build macOS App** run, and download **Abhis-PW-macOS-1.0.0** from its Artifacts section.

- **DMG** — drag the app into Applications.
- **ZIP** — extract the app and move it into Applications.
- The universal build is intended for both Apple Silicon and Intel Macs.

## First launch

This build is not yet signed or notarized with an Apple Developer ID. macOS may block the first launch with an unidentified developer warning. Only install it if you trust the source. To open it, use Finder → Applications → right-click **Abhi's PW** → **Open**, then confirm. A signed and notarized release requires the maintainer's Apple Developer credentials and GitHub Actions secrets.

## Run from source

Requires Node.js 24.

```bash
npm install
npm start
```

## Build locally on macOS

```bash
npm install
npm run check
npm test
npm run build:mac
```

The installers are written to `dist/`.

## Features and data

- Uses the same desktop interface and study workflow as the Windows desktop repository.
- Downloads are stored in the user's Desktop folder under `Mine Study`.
- API keys and study preferences remain in the app's local browser storage on that Mac.
- The local helper server binds only to the loopback interface and selects an available port automatically.

## Troubleshooting

- If the app does not open, confirm that your Mac is running a supported macOS release and download the latest successful build.
- If the installer is blocked, follow the first-launch instructions above.
- For download or API issues, open an issue in this repository and include the macOS version and the error text. Never post your API key.

## Source

The Windows source repository is maintained separately: https://github.com/dark-shadowblade/Abhis-PW-Desktop
