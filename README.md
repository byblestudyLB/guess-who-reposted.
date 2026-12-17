# GUESS WHO REPOSTED THAT? — SETUP GUIDE

A mobile-friendly web game for **2–15 players** in one room. It uses Firebase Realtime Database and anonymous Firebase Authentication for live rooms. The game itself has no subscription or paid feature. Firebase offers a no-cost Spark plan, but usage limits and regional availability are controlled by Google.

## Important privacy note

The app does **not** connect to TikTok, read anyone's account, or fetch reposts. The host manually uploads a screenshot that the group has permission to use. Keep the game private and only use screenshots friends agree to share.

## TikTok tutorial: add a repost to a round

1. Ask the friend who reposted the video for permission to use it.
2. Have them send the host a screenshot of the repost from their phone. Crop out their username, profile photo, notifications, and anything private so the answer stays a mystery.
3. When the host starts a round, choose the screenshot under **Upload the mystery repost**. Add an optional clue and tap **Show this repost**. Images must be under 1.5 MB.

There is no TikTok account linking, login, profile-link import, or automatic repost access. Keep the room private and use only screenshots everyone involved is comfortable sharing.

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

The `roomImages` block is required. Round screenshots are stored there, separate from the room, so phones don't re-download every screenshot on each update.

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

- The host uploads a repost screenshot each round (maximum 1.5 MB).
- The app randomly chooses a player as the answer for that round.
- Everyone votes on their own phone.
- Once all players have voted, the answer is revealed.
- Correct guesses earn 1 point. There are five rounds, then a final leaderboard.
- Once every player has voted, the host's phone reveals the answer and awards points, so each round is scored exactly once.
- If a player leaves mid-round, the round continues without them.
- When the game ends, the round pictures are deleted automatically, so storage stays small. Each finished room keeps only its scores.
- Players with the same score share a rank on the leaderboard (1, 1, 3, ...).

## Current MVP limitations

- The host's phone runs the reveal. If the host leaves or closes the page, the game pauses until a new room is started.
- A player who closes the page without pressing **Leave room** still counts as a player, so the round waits for them. If that happens, start a new room to keep playing.
- Pictures are deleted only when a game finishes. A game abandoned part-way keeps its pictures until you delete the room in the Firebase console.
- The room limit is enforced by the app, not by the database rules, so a modified app could join an extra player. That's acceptable for a friend group.

This is an early starter/MVP. Review the code and Firebase security before public deployment.
