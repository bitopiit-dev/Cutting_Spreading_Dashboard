# Setup — Entry Page + Live Sync

## Pages

- Dashboard (TV display): `index.html`
- Data entry (supervisor phone/PC): `entry.html`

## How sync works

- **Local mode (default):** entry and dashboard sync live between tabs/windows of the same
  browser (localStorage + BroadcastChannel). Good for testing on one PC.
- **Firebase mode (factory use):** entry on any device updates the TV dashboard instantly
  through Firestore document `spreading/current`.

## Enable Firebase mode (one time, ~5 minutes)

1. Open the Firebase console and select your project (or create one).
2. Project settings → Your apps → Add app → Web. Copy the `firebaseConfig` object.
3. Paste it into `firebase-config.js` as `window.FIREBASE_CONFIG = { ... }`.
4. Firestore Database → Rules: allow the dashboard document, for example:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /spreading/{doc} {
         allow read, write: if true;
       }
     }
   }
   ```

   For production, restrict writes to signed-in users later.
5. Commit/push the updated `firebase-config.js`. Entry and dashboard then sync across devices.

## Daily use

1. Supervisor opens `entry.html`, selects table and hour, enters yard/loss, taps Save entry.
2. The TV dashboard updates immediately.
3. Use Reset day on the dashboard at shift start.
