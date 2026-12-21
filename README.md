# CHAPPY — Fresh starter
Founder & Developer: Tarun Banerjee  
Tagline: Connect privately. Chat freely.

## Included in this starter
- Email/password account creation and login; no phone number and no OTP
- Email verification link and password-reset link through Firebase Authentication
- Unique CHAPPY ID; exact email or CHAPPY ID lookup
- Basic one-to-one real-time text chats
- Profile name, About text, profile picture upload/change/delete
- Responsive mobile/desktop layout
- Firestore and Storage security rules

## Not yet included
This is a starter build, not a complete WhatsApp replacement. Contact-request acceptance, groups, typing/online presence, last seen, read receipts, edit/delete/forward/reactions, pin/archive/mute, device management, account deletion, end-to-end encryption and push notifications are not implemented yet. Chat messages are stored as readable text in Firestore. Do not claim this version is end-to-end encrypted.

## Firebase setup
Use the existing Firebase project `chappy-d9811`.
1. Firebase Console → Authentication → Sign-in method → enable Email/Password.
2. Authentication → Settings → Authorized domains → add `anonymousnoone214-cmyk.github.io` (or your actual hosting domain).
3. Create/confirm Firestore Database.
4. Publish the contents of `firestore.rules` in Firestore Rules.
5. Enable Firebase Storage if available to your project, then publish `storage.rules`.
6. Replace the old website's `index.html` with this new `index.html` and publish it to the same hosting repository/site.

GitHub Pages only hosts the website files. The two `.rules` files must be pasted into Firebase Console; placing them in the website folder does not activate them.

## Data and privacy
The `emailDirectory` stores a SHA-256 hash of each normalized email and allows verified users to read a single exact-match record, not list the directory. Anyone who knows an exact email can test whether it is registered. For stronger privacy and abuse protection, use a rate-limited trusted Cloud Function for lookup before public launch.

## Important notes
- The Firebase web config is intended to appear in client-side code. Security comes from Authentication and rules, not hiding this config.
- Storage availability and billing requirements can vary. Do not approve a billing upgrade or payment prompt until you understand the plan and charges.
- Presence/last-seen generally needs Firebase Realtime Database plus supporting logic.
- Browser push notifications need a service worker, VAPID key, permission flow and trusted server-side sender; they are not enabled here.
- Profile pictures are supported, but chat attachments (images, videos, voice notes) are not.
- Never place service-account JSON or private server keys in this website folder.

## Test
Create and verify two accounts (use two different browsers/private windows). Sign into one, choose New chat, search the second account's email or CHAPPY ID, then send a text message.
