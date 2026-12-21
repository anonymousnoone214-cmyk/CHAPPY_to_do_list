# CHAPPY — setup guide

CHAPPY is a private messaging website prototype by **Founder & Developer Tarun Banerjee**.

## Included
- Email/password account registration, email verification, login and password reset.
- CHAPPY ID / email lookup and private conversations.
- Text-only messaging (no chat image, video or file attachments).
- Edit and delete your own messages.
- Edit group name and description.
- Block / unblock a private contact.
- Remove a conversation from your own list (this hides it only for you; it does not erase the other person's copy).
- Profile photo upload/change/delete and About description.
- Responsive layout and light/dark theme.

## Important security note
The app is designed with Firebase Authentication, verified-email access and Firestore/Storage rules. This is **not a guarantee of end-to-end encryption** and should not be advertised as WhatsApp/Signal-level encryption. Do not use it for highly sensitive information. For production, commission an independent security review, abuse controls, rate limiting and a properly audited end-to-end encryption protocol.

## Keep your existing Firebase project
The Firebase web configuration in `index.html` is the existing CHAPPY project configuration. Do not replace it with a new project unless you intentionally want to migrate.

## Firebase setup
1. Open Firebase Console → Authentication → Sign-in method.
2. Enable **Email/Password**.
3. In Authentication → Settings → Authorized domains, add your hosting domain (for GitHub Pages, add `anonymousnoone214-cmyk.github.io`).
4. Open Firestore Database and create/keep the database in your project.
5. In Firestore → Rules, paste `firestore.rules` and Publish.
6. In Storage → Rules, paste `storage.rules` and Publish. Profile photo uploads require Firebase Storage to be enabled.
7. Upload `index.html` and `firebase-messaging-sw.js` to the root of your GitHub Pages repository. Keep the service-worker filename unchanged.
8. Commit and push the files. Refresh the site after deployment.

## About push notifications
The push button is included as a setup placeholder. Browser/Android push requires a Firebase Web Push VAPID key and a trusted backend to send messages. The placeholder key must be replaced before push can work. Do not enable paid billing without checking the current Firebase pricing and expected costs.

## Notes
- Conversation deletion is a local hide for the signed-in user. It does not erase the other participant's messages.
- Blocking prevents new private message creation/edits while either participant has the other blocked. A user may still see old messages already in the conversation.
- Email lookup is exact-match. For a public production launch, add server-side rate limiting to prevent directory enumeration.
- Firebase public web config is not a server secret; access control is enforced by Firebase rules. Never place service-account JSON or private admin keys in this website.
