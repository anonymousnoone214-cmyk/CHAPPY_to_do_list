CHAPPY — Complete website files

FILES
- index.html: complete responsive CHAPPY messaging app with email/password registration, login, email verification link (no OTP), forgot-password reset link, profile photo and bio, private chats, photo messages, tasks and voluntary live-location sharing.
- firestore.rules: Firestore access rules.
- storage.rules: Firebase Storage access rules.

SETUP
1. In Firebase Console > Authentication > Sign-in method, enable Email/Password.
2. In Authentication > Settings > Authorized domains, add the domain where you host CHAPPY (for example, your GitHub Pages host).
3. Create/enable Firestore Database.
4. Open Firestore > Rules, replace the rules with firestore.rules, and Publish.
5. Enable Firebase Storage. Open Storage > Rules, replace with storage.rules, and Publish.
6. Upload index.html to your website's root folder. The login page is built into index.html.
7. Test registration with an email inbox you can access. Open the verification link, then log in.
8. Test Forgot Password using the same registered email. Firebase emails a reset link; it does not change the password directly on the page.

IMPORTANT SECURITY NOTES
- This uses Firebase Authentication with email/password. There are no OTP codes, but email verification links are required.
- Do not replace these rules with allow read, write: if true.
- This is a starter implementation, not a security audit or end-to-end encrypted messenger. Firebase can still process account and chat metadata.
- Live location is shared only after the user grants browser location permission and confirms sharing. Users can stop sharing.
- Firebase may request a billing-plan change for some services or usage. Do not approve a billing prompt unless you understand its terms and costs.
- The current profile search is based on a generated CHAPPY handle derived from the email prefix plus a random suffix.
