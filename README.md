# CHAPPY TO DO LIST

A responsive, real-time shared to-do list and public member chat built with HTML, CSS, JavaScript modules and Firebase.

## Files
- `index.html` — login, registration, dashboard and dialogs
- `style.css` — responsive light/dark styling
- `app.js` — Firebase Authentication and Firestore functionality
- `firestore.rules` — Firestore access rules

## Firebase setup
1. Open the Firebase Console for project `chappy-d9811`.
2. In **Authentication → Sign-in method**, enable **Email/Password**.
3. In **Authentication → Settings → Authorized domains**, add your GitHub Pages hostname (for example `yourname.github.io`).
4. Create a **Cloud Firestore** database.
5. Open **Firestore Database → Rules**, paste the contents of `firestore.rules`, and publish.
6. Upload all four files to the root of your GitHub repository.
7. In GitHub, open **Settings → Pages**, choose **Deploy from a branch**, select your publishing branch and `/ (root)`, then save.

The Firebase web config is in `app.js`. Firebase web API keys are identifiers, not database passwords; the Firestore rules are what protect data. Do not add service-account JSON or private keys to this repository.

## How it works
- Members register with name, CHAPPY ID, email and password.
- Firebase sends an email verification link. Members must verify before logging in.
- Password reset uses Firebase's email reset flow.
- All verified members share one task board and can create, edit and delete tasks.
- All verified members can post to public chat; only the sender can edit/delete their own messages.
- The dashboard shows a live India time/date and a reminder popup for overdue or upcoming tasks (next 7 days).
- Theme choice is saved in the browser.

## Important notes
- This is a static GitHub Pages site; no server deployment is needed.
- Account deletion removes the Firebase Auth account and its user profile document. Shared tasks and messages remain as community history. Firebase may require recent sign-in before account deletion.
- The client currently displays all tasks and messages in real time. For a large community, add pagination and App Check / rate limiting.
- Before public launch, test registration, verification, password reset, task permissions and chat permissions using separate test accounts.
- The Firestore rules intentionally allow any verified member to edit/delete shared tasks, as requested. Chat edits/deletes are restricted to the message author.
