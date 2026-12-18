# WHO REPOSTED? — SETUP GUIDE

A mobile-friendly web game for **2–15 players** in one room. It uses Firebase Realtime Database and anonymous Firebase Authentication for live rooms. The game itself has no subscription or paid feature. Firebase offers a no-cost Spark plan, but usage limits and regional availability are controlled by Google.

## Important privacy note

The game does not automatically read TikTok repost history. Each player submits up to five public TikTok video links that they personally reposted and agree to include. When the host starts, the game randomly selects five submissions and automatically assigns each round's answer to the player who submitted that video.

## Add your reposts

1. Join the room using its five-character code.
2. While the room is in the waiting room, each player pastes a public TikTok video link that they personally reposted and want included.
3. Each player can add up to five different videos.
4. The host starts when at least five submissions are available.
5. The game randomly chooses five submissions, creates the rounds, and uses the submitting player as the answer. No host answer selection is needed.

The game only extracts the numeric video ID from a full TikTok URL containing `/video/VIDEO_ID`. Short links may not work. TikTok controls whether an embedded video can play.

This is automatic random selection from player-submitted links, not automatic detection or verification of TikTok repost history.

## TikTok Login and repost-history research


TikTok Login Kit can authenticate a player and, with the appropriate approved scopes, provide basic profile information or access to the player's public videos. Ordinary Login Kit permissions do **not** expose the player's repost history. TikTok's reposted-videos endpoint belongs to the restricted Research API and is not a general-purpose feature for a friend-group game. Therefore, adding a normal TikTok login would not verify who reposted a video or automatically import reposts.

A real Login Kit integration also requires a registered TikTok developer app, an HTTPS redirect URI, and a secure server-side OAuth code exchange. The TikTok client secret and user tokens must never be placed in this public GitHub Pages frontend. Do not paste secrets into the repository or chat.

## 1. Create a free Firebase project

1. Open https://console.firebase.google.com/ and create a project.
2. In Project settings, add a Web app and copy its Firebase config.
3. In Authentication → Sign-in method, enable **Anonymous**.
4. In Build → Realtime Database, create a database and copy its database URL.

## 2. Set database rules

For a private friend-group prototype, use these rules:

```json
{
  "rules": {
    "rooms": {
      "$room": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    },
    "roomImages": {
      "$room": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    }
  }
}
```



**Security warning:** These rules are intentionally simple for a small private prototype, not production-grade security. Anyone authenticated who knows a room code can potentially read or modify that room. Do not put sensitive or private content in it. Add stricter validation and room access controls before public deployment.

## 3. Connect the game

1. Open `index.html` after hosting it, or run a local web server.
2. Paste `apiKey`, `authDomain`, `databaseURL`, `projectId`, and `appId` into the setup form.
3. Tap **Connect game**.
4. Create a room, choose a limit from 2 to 15, and share the 5-character code.
5. Each player opens the same website on their own phone and joins. A room never goes past its limit, even if several people join at the same moment.
6. The host starts once at least 2 players have joined. After the game starts, no one new can join. A player whose page was refreshed can re-enter the room code to get back in.
7. Every phone must run the same version of the page. Don't mix an old copy and a new copy in the same room.

## 4. Host free with GitHub Pages

1. Open repository **Settings → Pages**.
2. Choose **Deploy from a branch**, select `main` and `/(root)`, then Save.
3. GitHub will provide a public website URL to share.

## Gameplay

- Every player can submit up to five of their own public repost links in the lobby.
- The host needs at least five valid submissions to start.
- The game randomly selects five submissions and stores the submitter as the answer.
- Everyone votes on their own phone.
- Once all players have voted, the answer is revealed.
- Correct guesses earn 1 point. There are five rounds, then a final leaderboard.
- The host's phone runs the reveal and awards points once per round.
- If a player leaves mid-game, their already-selected round remains playable.
- TikTok embeds depend on TikTok availability and embed permissions.
- Players with the same score share a rank on the leaderboard (1, 1, 3, ...).

## Current MVP limitations

- The host's phone runs the reveal. If the host leaves or closes the page, the game pauses until a new room is started.
- A player who closes the page without pressing **Leave room** still counts as a player, so the round waits for them. If that happens, start a new room to keep playing.
- Pictures are deleted only when a game finishes. A game abandoned part-way keeps its pictures until you delete the room in the Firebase console.
- The room limit is enforced by the app, not by the database rules, so a modified app could join an extra player. That's acceptable for a friend group.

This is an early starter/MVP. Review the code and Firebase security before public deployment.
