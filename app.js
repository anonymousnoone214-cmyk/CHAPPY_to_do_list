import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendEmailVerification, sendPasswordResetEmail, signOut, onAuthStateChanged,
  deleteUser
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, setDoc, getDoc, collection, addDoc, updateDoc, deleteDoc,
  onSnapshot, query, orderBy, serverTimestamp, Timestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCwcNeeHOiqPbPmTNLAeZ2M2jS0MKHNGVs",
  authDomain: "chappy-d9811.firebaseapp.com",
  projectId: "chappy-d9811",
  storageBucket: "chappy-d9811.firebasestorage.app",
  messagingSenderId: "71555760040",
  appId: "1:71555760040:web:adaf772c3df14baa0aa79d",
  measurementId: "G-4YC5MV8C1S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = id => document.getElementById(id);
let currentUser = null, profile = null, tasks = [], chats = [], stopTasks = null, stopChats = null, toastTimer;
const show = id => $(id).classList.remove("hidden");
const hide = id => $(id).classList.add("hidden");
const toast = message => { $("toast").textContent = message; $("toast").classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(()=>$("toast").classList.remove("show"),3200); };
const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateText = value => value?.toDate ? value.toDate().toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}) : value ? new Date(value).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}) : "No due date";
const initials = name => (name || "C").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase();
function setAuthMessage(text, good=false){$("authMessage").textContent=text;$("authMessage").style.color=good?"#159568":"";}

document.querySelectorAll("[data-auth-tab]").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll("[data-auth-tab]").forEach(b=>b.classList.toggle("active",b===btn));
  $("loginForm").classList.toggle("hidden",btn.dataset.authTab!=="login");
  $("registerForm").classList.toggle("hidden",btn.dataset.authTab!=="register");setAuthMessage("");
}));
$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();setAuthMessage("Signing in…");
  try{const cred=await signInWithEmailAndPassword(auth,$("loginEmail").value.trim(),$("loginPassword").value);
    await cred.user.reload();
    if(!cred.user.emailVerified){await signOut(auth);setAuthMessage("Please verify your email using the link sent to your inbox, then log in.");return;}
  }catch(err){setAuthMessage(friendlyError(err));}
});
$("registerForm").addEventListener("submit",async e=>{
  e.preventDefault();const name=$("regName").value.trim(), chappyId=$("regChappyId").value.trim().toUpperCase(), email=$("regEmail").value.trim();
  const password=$("regPassword").value;
  if(password!==$("regConfirm").value){setAuthMessage("The passwords do not match.");return;}
  if(!/^[A-Z0-9_-]{3,24}$/.test(chappyId)){setAuthMessage("CHAPPY ID must be 3–24 letters, numbers, _ or -.");return;}
  setAuthMessage("Creating your account…");
  try{
    const cred=await createUserWithEmailAndPassword(auth,email,password);
    await setDoc(doc(db,"users",cred.user.uid),{name,chappyId,email,createdAt:serverTimestamp()});
    await sendEmailVerification(cred.user);
    await signOut(auth);
    setAuthMessage("Account created! Verify your email using the link we sent, then log in.",true);
    $("registerForm").reset();
  }catch(err){setAuthMessage(friendlyError(err));}
});
$("forgotBtn").addEventListener("click",async()=>{
  const email=$("loginEmail").value.trim();if(!email){setAuthMessage("Enter your email address first.");return;}
  try{await sendPasswordResetEmail(auth,email);setAuthMessage("Password reset link sent. Check your inbox.",true);}catch(err){setAuthMessage(friendlyError(err));}
});
function friendlyError(err){
  const map={"auth/email-already-in-use":"That email address already has an account.","auth/invalid-email":"Please enter a valid email address.","auth/weak-password":"Use a password with at least 8 characters.","auth/invalid-credential":"Email or password is incorrect.","auth/user-not-found":"No account was found for that email.","auth/too-many-requests":"Too many attempts. Please try again later.","permission-denied":"Permission denied. Check your Firestore security rules."};
  return map[err.code] || err.message || "Something went wrong. Please try again.";
}

onAuthStateChanged(auth,async user=>{
  if(!user){currentUser=null;cleanupListeners();show("authView");hide("appView");return;}
  await user.reload();
  if(!user.emailVerified){await signOut(auth);show("authView");hide("appView");setAuthMessage("Please verify your email before entering CHAPPY.");return;}
  currentUser=user;
  try{
    const snap=await getDoc(doc(db,"users",user.uid));
    profile=snap.exists()?snap.data():{name:user.email.split("@")[0],chappyId:"CHAPPY"};
    $("sideName").textContent=profile.name;$("sideId").textContent=profile.chappyId;$("sideAvatar").textContent=initials(profile.name);$("topAvatar").textContent=initials(profile.name);
    $("welcomeTitle").textContent=`Welcome back, ${profile.name.split(" ")[0]} 👋`;
    hide("authView");show("appView");startListeners();startClock();setTimeout(showUpcomingPopup,900);
  }catch(err){toast(friendlyError(err));}
});
function cleanupListeners(){if(stopTasks)stopTasks();if(stopChats)stopChats();stopTasks=stopChats=null;}
function startListeners(){
  cleanupListeners();
  stopTasks=onSnapshot(query(collection(db,"tasks"),orderBy("createdAt","desc")),snap=>{tasks=snap.docs.map(d=>({id:d.id,...d.data()}));renderTasks();renderStats();},err=>toast(friendlyError(err)));
  stopChats=onSnapshot(query(collection(db,"messages"),orderBy("createdAt","asc")),snap=>{chats=snap.docs.map(d=>({id:d.id,...d.data()}));renderChats();},err=>toast(friendlyError(err)));
}
function startClock(){
  const tick=()=>{const now=new Date();$("liveTime").textContent=now.toLocaleTimeString("en-IN",{timeZone:"Asia/Kolkata",hour12:true});$("liveDate").textContent=now.toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata",weekday:"long",day:"numeric",month:"long",year:"numeric"});};
  tick();if(window.chappyClock)clearInterval(window.chappyClock);window.chappyClock=setInterval(tick,1000);
}
function renderStats(){
  $("totalCount").textContent=tasks.length;$("progressCount").textContent=tasks.filter(t=>t.status==="In progress").length;$("doneCount").textContent=tasks.filter(t=>t.status==="Completed").length;
  $("overdueCount").textContent=tasks.filter(t=>t.dueAt&&t.status!=="Completed"&&toDate(t.dueAt)<new Date()).length;
}
function toDate(v){return v?.toDate?v.toDate():new Date(v);}
function renderTasks(){
  const term=$("taskSearch").value.toLowerCase(), status=$("statusFilter").value, priority=$("priorityFilter").value;
  const filtered=tasks.filter(t=>(`${t.title} ${t.description||""} ${t.createdByName||""}`.toLowerCase().includes(term))&&(status==="all"||t.status===status)&&(priority==="all"||t.priority===priority));
  $("taskList").innerHTML=filtered.length?filtered.map(t=>`<article class="task-row">
    <input class="task-check" type="checkbox" aria-label="Mark completed" data-complete="${t.id}" ${t.status==="Completed"?"checked":""}>
    <div class="task-main"><strong>${safe(t.title)}</strong><p>${safe(t.description||"No description")}</p><div class="task-meta">By ${safe(t.createdByName||"CHAPPY member")} · Due: ${safe(dateText(t.dueAt))}</div></div>
    <span class="priority ${safe(t.priority)}">${safe(t.priority)} priority</span><div class="task-actions"><span class="status">${safe(t.status)}</span><button class="small-btn" data-edit="${t.id}">Edit</button><button class="small-btn" data-delete="${t.id}">Delete</button></div>
  </article>`).join(""):`<div class="empty-state">${tasks.length?"No tasks match those filters.":"No tasks yet. Add the first task to get started!"}</div>`;
  document.querySelectorAll("[data-complete]").forEach(el=>el.addEventListener("change",()=>changeTask(el.dataset.complete,{status:el.checked?"Completed":"Pending"})));
  document.querySelectorAll("[data-edit]").forEach(el=>el.addEventListener("click",()=>openTask(el.dataset.edit)));
  document.querySelectorAll("[data-delete]").forEach(el=>el.addEventListener("click",()=>removeTask(el.dataset.delete)));
}
$("taskSearch").addEventListener("input",renderTasks);$("statusFilter").addEventListener("change",renderTasks);$("priorityFilter").addEventListener("change",renderTasks);
$("addTaskBtn").addEventListener("click",()=>openTask());
function openTask(id){
  $("taskForm").reset();$("taskId").value=id||"";$("taskModalTitle").textContent=id?"Edit task":"Add a task";
  if(id){const t=tasks.find(x=>x.id===id);if(!t)return;$("taskTitle").value=t.title;$("taskDescription").value=t.description||"";$("taskPriority").value=t.priority||"Medium";$("taskStatus").value=t.status||"Pending";if(t.dueAt){const d=toDate(t.dueAt);$("taskDue").value=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);}}
  show("taskModal");
}
$("taskForm").addEventListener("submit",async e=>{
  e.preventDefault();const id=$("taskId").value,due=$("taskDue").value;
  const data={title:$("taskTitle").value.trim(),description:$("taskDescription").value.trim(),priority:$("taskPriority").value,status:$("taskStatus").value,dueAt:due?Timestamp.fromDate(new Date(due)):null,updatedAt:serverTimestamp()};
  try{if(id)await updateDoc(doc(db,"tasks",id),data);else await addDoc(collection(db,"tasks"),{...data,createdAt:serverTimestamp(),createdBy:currentUser.uid,createdByName:profile.name,createdByChappyId:profile.chappyId});hide("taskModal");toast(id?"Task updated.":"Task added to the shared list.");}catch(err){toast(friendlyError(err));}
});
async function changeTask(id,data){try{await updateDoc(doc(db,"tasks",id),{...data,updatedAt:serverTimestamp()});}catch(err){toast(friendlyError(err));}}
async function removeTask(id){if(!confirm("Delete this shared task for everyone?"))return;try{await deleteDoc(doc(db,"tasks",id));toast("Task deleted.");}catch(err){toast(friendlyError(err));}}

function renderChats(){
  $("chatMessages").innerHTML=chats.length?chats.map(m=>{const own=m.uid===currentUser?.uid;return `<article class="chat-message ${own?"own":""}"><p class="chat-head">${safe(m.name)} · ${safe(dateText(m.createdAt))}</p><div class="chat-bubble">${safe(m.text).replace(/\n/g,"<br>")}</div>${own?`<div class="chat-controls"><button data-chat-edit="${m.id}">Edit</button> · <button data-chat-delete="${m.id}">Delete</button></div>`:""}</article>`;}).join(""):`<div class="empty-state">No messages yet. Say hello to the community!</div>`;
  $("chatMessages").scrollTop=$("chatMessages").scrollHeight;
  document.querySelectorAll("[data-chat-edit]").forEach(b=>b.addEventListener("click",()=>editChat(b.dataset.chatEdit)));
  document.querySelectorAll("[data-chat-delete]").forEach(b=>b.addEventListener("click",()=>deleteChat(b.dataset.chatDelete)));
}
$("chatForm").addEventListener("submit",async e=>{e.preventDefault();const text=$("chatInput").value.trim();if(!text)return;try{await addDoc(collection(db,"messages"),{text,uid:currentUser.uid,name:profile.name,chappyId:profile.chappyId,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});$("chatInput").value="";}catch(err){toast(friendlyError(err));}});
async function editChat(id){const m=chats.find(x=>x.id===id);if(!m||m.uid!==currentUser.uid)return;const text=prompt("Edit your message:",m.text);if(text===null||!text.trim())return;try{await updateDoc(doc(db,"messages",id),{text:text.trim(),updatedAt:serverTimestamp()});}catch(err){toast(friendlyError(err));}}
async function deleteChat(id){const m=chats.find(x=>x.id===id);if(!m||m.uid!==currentUser.uid)return;if(!confirm("Delete this message?"))return;try{await deleteDoc(doc(db,"messages",id));}catch(err){toast(friendlyError(err));}}

function showUpcomingPopup(){
  const now=new Date(),end=new Date(now.getTime()+7*86400000);
  const upcoming=tasks.filter(t=>t.dueAt&&t.status!=="Completed"&&toDate(t.dueAt)<=end).sort((a,b)=>toDate(a.dueAt)-toDate(b.dueAt));
  $("upcomingList").innerHTML=upcoming.length?upcoming.slice(0,8).map(t=>`<div class="upcoming-item"><strong>${safe(t.title)}</strong><small>${toDate(t.dueAt)<now?"Overdue · ":"Due · "}${safe(dateText(t.dueAt))} · ${safe(t.priority)} priority</small></div>`).join(""):`<div class="empty-state">No deadlines in the next 7 days. You're all caught up!</div>`;
  if(upcoming.length)show("eventModal");
}
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>hide(b.dataset.close)));
$("settingsFab").addEventListener("click",()=>show("settingsModal"));
function toggleTheme(){document.body.classList.toggle("dark");localStorage.setItem("chappyTheme",document.body.classList.contains("dark")?"dark":"light");}
if(localStorage.getItem("chappyTheme")==="dark")document.body.classList.add("dark");
$("themeBtn").addEventListener("click",toggleTheme);$("settingsThemeBtn").addEventListener("click",toggleTheme);
$("logoutBtn").addEventListener("click",()=>signOut(auth));
$("deleteAccountBtn").addEventListener("click",async()=>{
  if(!confirm("Permanently delete your CHAPPY account? Your shared tasks and chat history will remain visible to the community."))return;
  try{await deleteDoc(doc(db,"users",currentUser.uid));await deleteUser(currentUser);hide("settingsModal");toast("Account deleted.");}
  catch(err){if(err.code==="auth/requires-recent-login")toast("For security, log out and log in again, then retry account deletion.");else toast(friendlyError(err));}
});
