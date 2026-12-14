# Mine Study web backend

This small Node service is the companion backend for the GitHub Pages preview. It forwards the API key only to the Study API and streams authorized CDN video using the same `s`/`e` byte-range request pattern and ExoPlayer user-agent as the desktop app.

## Deploy on Render

1. Create a new **Web Service** from this repository.
2. Select branch `website-preview`.
3. Set **Root Directory** to `backend`.
4. Set **Build Command** to `npm install` (no dependencies are required; Render may also accept an empty build command).
5. Set **Start Command** to `npm start`.
6. Add environment variable `ALLOWED_ORIGINS` = `https://dark-shadowblade.github.io`.
7. Deploy and confirm `https://YOUR-SERVICE.onrender.com/health` returns JSON with `ok: true`.

Then set `window.MINE_STUDY_BACKEND` in `web/config.js` to the service URL (for example, `https://YOUR-SERVICE.onrender.com`) and commit that change to `website-preview`. The GitHub Pages workflow will redeploy the frontend.

## Routes

- `GET /health` health check.
- `GET /api/v1/*` forwards requests to the Study API, preserving `x-api-key`.
- `GET /video?url=...` accepts only HTTPS URLs on the known numbered video CDN hosts and supports browser byte-range playback.

The service does not store API keys. Keys are forwarded per request and remain in the user's browser storage for the existing 24-hour local expiry. Video access still depends on the upstream provider issuing a valid playable URL and permitting the request; this proxy does not bypass account authorization or DRM.
