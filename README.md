# CHAPPY — Complete upgraded starter package
Founder & Developer: Tarun Banerjee  
Tagline: Connect privately. Chat freely.

This package upgrades the previous starter with a more professional responsive layout, light/dark themes, profile editing and photo controls, one-to-one text chats, group creation/member management, and edit/delete controls for messages you sent.

## Included
- `index.html` — website
- `firebase-messaging-sw.js` — background web push handler
- `firestore.rules` — Firestore access rules
- `storage.rules` — profile image rules
- `functions/index.js` — server-side new-message push notification sender
- `functions/package.json` — Cloud Functions dependencies
- `firebase.json` — Firebase CLI deployment configuration

## Keep the existing Firebase project
The web configuration in `index.html` and the service worker uses your existing CHAPPY project `chappy-d9811`. Do not create a new Firebase project.

## A. Firebase console setup
1. Authentication → Sign-in method → enable Email/Password.
2. Authentication → Settings → Authorized domains → add your actual website hostname. For the previous GitHub Pages address, add `anonymousnoone214-cmyk.github.io`.
3. Ensure Firestore Database exists.
4. Publish `firestore.rules` in Firestore → Rules.
5. Enable Storage if available for your Firebase plan, then publish `storage.rules`.
6. Project settings → Cloud Messaging → Web Push certificates → generate a key pair. Copy the public VAPID key.
7. In `index.html`, replace `REPLACE_WITH_YOUR_FIREBASE_WEB_PUSH_CERTIFICATE_KEY` with that public key.
8. In Firebase Cloud Messaging settings, confirm web push is enabled for the project.

## B. Deploying push notifications
Push notifications are not activated by uploading the website alone. The server-side Cloud Function must be deployed.

Requirements:
- Firebase CLI installed and signed in
- A Firebase project plan that supports deploying Cloud Functions (often requires Blaze billing)
- Billing enabled only after you review Google's current pricing and are comfortable with it

From this folder, run:
1. `firebase use chappy-d9811`
2. `firebase deploy --only firestore:rules,storage`
3. `cd functions`
4. `npm install`
5. `cd ..`
6. `firebase deploy --only functions`

Do not approve a billing upgrade or payment prompt without checking the exact plan and likely charges. If you do not want to enable billing, the app can still be used without server push notifications.

## C. Hosting
Replace the old website's `index.html` with this `index.html`. Upload `firebase-messaging-sw.js` to the website root beside it. Keep the same hosting address/repository. GitHub Pages is static hosting; it does not deploy Firebase rules or Cloud Functions.

## D. Enable notifications on a device
1. Deploy the website over HTTPS.
2. Set the VAPID key in `index.html`.
3. Log into CHAPPY on the phone's browser.
4. Open Settings → Notifications → Enable and allow browser notifications.
5. On Android, add the site to the home screen if you want an app-like experience. Browser/device settings must also allow notifications.

The Cloud Function sends notifications to users who have registered a push token on that device. Foreground notification display can vary by browser; the service worker handles background messages.

## E. Feature scope and limitations
Implemented in this starter:
- Email/password sign-up, verification link and password reset
- Unique CHAPPY ID and exact email / CHAPPY ID lookup
- Private one-to-one text chats
- Group creation, adding/removing members (group creator/admin controls)
- Edit and delete your own sent messages
- Profile name/About and profile photo upload/change/delete
- Light/dark theme saved on the device
- Push notification scaffolding (requires the setup above)

Not implemented yet:
- End-to-end encryption
- Voice/video calls or voice notes
- Sending images/videos in chats (profile photos only)
- Contact request accept/reject workflow
- Typing indicator, reliable online/last-seen presence, read receipts
- Forward/reactions, pin/archive/mute, advanced search, group role/permissions UI
- Account deletion and device/session management

Messages are stored as readable text in Firestore. This version is not end-to-end encrypted. Do not describe it as WhatsApp-level private encryption.

## F. Privacy and safety notes
- The email directory stores SHA-256 hashes of normalized emails, but a verified user who knows an exact email can test whether it is registered. For a public launch, replace this with a rate-limited trusted lookup function.
- The Firebase web config is intended for browser use; security comes from Authentication and database rules.
- Never put service-account JSON or private server credentials in website files.
- Storage and Cloud Functions availability/cost depend on your Firebase project plan and usage.
