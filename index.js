const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");
initializeApp();
exports.notifyNewMessage = onDocumentCreated("chats/{chatId}/messages/{messageId}", async (event) => {
  const msg = event.data?.data();
  if (!msg || !msg.senderId || !msg.text) return;
  const db = getFirestore();
  const chatSnap = await db.doc(`chats/${event.params.chatId}`).get();
  if (!chatSnap.exists) return;
  const chat = chatSnap.data();
  const recipientIds = (chat.members || []).filter(uid => uid !== msg.senderId);
  if (!recipientIds.length) return;
  const senderSnap = await db.doc(`users/${msg.senderId}`).get();
  const senderName = senderSnap.exists ? (senderSnap.data().displayName || "Someone") : "Someone";
  const tokens = [];
  for (const uid of recipientIds) {
    const tokenSnap = await db.collection(`users/${uid}/fcmTokens`).get();
    tokenSnap.forEach(d => { if (d.data().token) tokens.push({token:d.data().token, ref:d.ref}); });
  }
  if (!tokens.length) return;
  const title = chat.type === "group" ? (chat.title || "CHAPPY group") : senderName;
  const body = msg.text.length > 100 ? msg.text.slice(0, 97) + "..." : msg.text;
  const response = await getMessaging().sendEachForMulticast({
    tokens: tokens.map(x => x.token),
    notification: { title, body },
    data: { url: "/", chatId: event.params.chatId },
    webpush: { fcmOptions: { link: "/" } }
  });
  const batch = db.batch();
  response.responses.forEach((r, i) => {
    if (!r.success && ["messaging/registration-token-not-registered","messaging/invalid-registration-token"].includes(r.error?.code)) batch.delete(tokens[i].ref);
  });
  await batch.commit();
});