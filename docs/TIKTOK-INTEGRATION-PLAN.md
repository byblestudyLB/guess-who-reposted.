# TikTok integration investigation — WHO REPOSTED?

Last checked: 18 December 2026

## Current project state

The game is a static GitHub Pages frontend with Firebase Realtime Database and Firebase Anonymous Authentication. It currently accepts a TikTok video URL from the host and embeds that video. It does not authenticate TikTok accounts or verify repost ownership.

## What official TikTok APIs allow

### Login Kit

TikTok Login Kit uses OAuth 2.0. For a web app:

1. Register an app in the TikTok for Developers portal and add the Login Kit product.
2. Register a fixed HTTPS redirect URI.
3. Send players to TikTok's authorization page with a requested scope and a random anti-forgery `state`.
4. Validate `state` on the callback.
5. Exchange the authorization code on a server, not in the browser.
6. Keep the client secret and access/refresh tokens on the server.

The baseline `user.info.basic` scope can provide basic profile information such as display name and avatar, after app approval and user consent. `video.list` can provide a user's public videos after the required product/scope approval. These are not repost-history permissions.

Official docs:
- https://developers.tiktok.com/docs/en/login-kit-web
- https://developers.tiktok.com/docs/en/login-kit-overview
- https://developers.tiktok.com/docs/en/scopes-overview
- https://developers.tiktok.com/docs/en/login-kit-manage-user-access-tokens

### Repost history

TikTok documents a `/v2/research/user/reposted_videos/` endpoint under its Research API. It is not a normal Login Kit endpoint or a permission that a regular consumer app can simply request.

TikTok's Research Tools are for approved, non-commercial public-interest research. Eligibility requires an eligible region and an eligible academic or not-for-profit organization, relevant research expertise, a defined research proposal, data-protection commitments, and ethical review. TikTok lists academic institutions in the US, EEA, UK, Canada, and Switzerland, plus specific not-for-profit/Brazil pathways. A casual friend-group entertainment game is not an eligible research purpose, and Lebanon is not listed as an eligible applicant region on the current eligibility page.

Official docs:
- https://developers.tiktok.com/docs/en/research-api-specs-query-user-reposted-videos
- https://developers.tiktok.com/products/research-api
- https://developers.tiktok.com/docs/en/research-api-faq/

**Conclusion:** Do not build the game around the Research API or imply that TikTok Login grants repost-history access. We have no approved, ordinary consumer API path to automatically verify a player's reposts.

## Safe implementation plan

### Phase 1 — genuine TikTok sign-in (possible, subject to TikTok approval)
- Register a TikTok developer app with the account owner and, because the project owner is under 18, a parent/guardian involved in the account and provider setup.
- Request only the minimum profile scope needed: `user.info.basic`.
- Host OAuth endpoints on a trusted HTTPS backend. GitHub Pages alone cannot safely exchange the OAuth code because it cannot protect a client secret.
- Store secrets in the backend's secret manager, never in `index.html`, Git history, Firebase public config, or chat.
- Validate OAuth state, use secure HttpOnly cookies, and keep access/refresh tokens server-side.
- Link the verified TikTok `open_id` and approved public profile fields to the existing Firebase player identity. Never use a display name as a unique identity.
- Show a clear disconnect option and only display profile details the player consented to share.

### Phase 2 — gameplay that does not fake verification
Until TikTok offers an approved repost API for ordinary apps, keep the mystery-video flow honest:
- Label a video as player-submitted, not automatically verified.
- Allow the player to confirm that they selected a repost they want included.
- Do not claim the game independently proved who reposted it.
- Keep the existing manual URL flow as a fallback only if the group wants it.

## Current blockers before coding the live OAuth flow

- A TikTok developer app and approved Login Kit product are not yet available to this repository.
- We do not have a registered HTTPS callback URI.
- We do not yet have a backend host and secret store configured.
- We must not place TikTok client secrets or user tokens in the public GitHub Pages code.

Once the app and backend are ready, implement and test OAuth in a separate backend component before connecting it to multiplayer rooms.
