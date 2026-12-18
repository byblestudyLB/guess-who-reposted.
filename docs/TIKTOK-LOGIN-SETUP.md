# TikTok Login Kit backend setup

This repository now contains a Cloudflare Worker OAuth backend in `worker/index.js` and a frontend connection point in `index.html`.

## Important
The Worker is not deployed yet. Do not submit a TikTok demo or claim login works until the Worker is deployed, the app is configured, and the full flow has been tested. Never put the TikTok client secret in GitHub or in `index.html`.

## 1. Deploy the Worker
Create a Cloudflare account with the account owner/parent or guardian involved, create a Worker, and deploy the contents of `worker/index.js`.

Set these Worker secrets/variables in Cloudflare:
- `TIKTOK_CLIENT_KEY`: the Client key shown in TikTok for Developers.
- `TIKTOK_CLIENT_SECRET`: the secret from TikTok Credentials (set as a secret; never paste it into chat or GitHub).
- `SESSION_SECRET`: a newly generated random secret, at least 32 characters.
- `TIKTOK_REDIRECT_URI`: after deployment, set this to the exact Worker URL plus `/auth/tiktok/callback`.

## 2. Register the callback in TikTok
In Login Kit → Configure for Web, set the Redirect URI to the exact value of `TIKTOK_REDIRECT_URI`. The redirect URI must match exactly.

## 3. Connect the frontend
In `index.html`, replace `https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev` in `TIKTOK_BACKEND_URL` with the deployed Worker origin (no trailing slash).

## 4. Test
Open the GitHub Pages game, tap Connect TikTok, approve the requested `user.info.basic` scope, and confirm the profile appears on the game page. Check `/health` on the Worker if troubleshooting.

## What this integration does
It uses TikTok Login Kit to authenticate the player and read the basic profile fields `open_id`, `display_name`, and `avatar_url`. It does not read repost history and does not verify who reposted a video. The backend exchanges the authorization code and keeps the client secret server-side. It validates OAuth state and returns a short-lived, signed one-hour session token to the frontend.

## Review readiness
The app review demo must show the real deployed website and the complete authorization flow. The registered website domain, redirect URI, requested scope, and demo must match the actual deployment. TikTok approval may be required before production use.
