```javascript
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getAnalytics
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile,
  deleteUser
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyCwcNeeHOiqPbPmTNLAeZ2M2jS0MKHNGVs",
  authDomain: "chappy-d9811.firebaseapp.com",
  projectId: "chappy-d9811",
  storageBucket: "chappy-d9811.firebasestorage.app",
  messagingSenderId: "71555760040",
  appId: "1:71555760040:web:adaf772c3df14baa0aa79d",
  measurementId: "G-4YC5MV8C1S"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

// COLLECTIONS
const tasksCollection = collection(db, "tasks");
const chatCollection = collection(db, "messages");

// GLOBAL VARIABLES
let currentUser = null;
let allTasks = [];
let selectedFilter = "all";

// HELPERS
const $ = (selector) => document.querySelector(selector);

function showMessage(message) {
  alert(message);
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// REGISTRATION
window.registerUser = async function (name, chappyId, email, password) {
  try {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: name
    });

    await sendEmailVerification(result.user);

    await addDoc(collection(db, "users"), {
      uid: result.user.uid,
      name,
      chappyId,
      email,
      createdAt: serverTimestamp()
    });

    showMessage("Registration successful! Please verify your email.");

    await signOut(auth);

  } catch (error) {
    showMessage(error.message);
  }
};

// LOGIN
window.loginUser = async function (email, password) {
  try {
    const result = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    if (!result.user.emailVerified) {
      await signOut(auth);
      showMessage("Please verify your email before logging in.");
      return;
    }

    showMessage("Welcome to CHAPPY TO DO LIST!");

  } catch (error) {
    showMessage(error.message);
  }
};

// FORGOT PASSWORD
window.resetPassword = async function (email) {
  try {
    await sendPasswordResetEmail(auth, email);
    showMessage("Password reset email sent.");
  } catch (error) {
    showMessage(error.message);
  }
};

// LOGOUT
window.logoutUser = async function () {
  await signOut(auth);
  location.reload();
};

// AUTHENTICATION LISTENER
onAuthStateChanged(auth, user => {
  if (user && user.emailVerified) {
    currentUser = user;

    document.body.classList.add("logged-in");

    loadTasks();
    loadChat();

    if (typeof window.showDashboard === "function") {
      window.showDashboard(user);
    }
  } else {
    currentUser = null;
    document.body.classList.remove("logged-in");

    if (typeof window.showLogin === "function") {
      window.showLogin();
    }
  }
});

// ADD TASK
window.addTask = async function (
  title,
  description = "",
  priority = "medium",
  dueDate = ""
) {
  if (!currentUser) return showMessage("Please log in first.");

  if (!title.trim()) {
    return showMessage("Please enter a task title.");
  }

  try {
    await addDoc(tasksCollection, {
      title: title.trim(),
      description,
      priority,
      dueDate,
      status: "pending",
      createdBy: currentUser.uid,
      createdByName: currentUser.displayName || currentUser.email,
      createdAt: serverTimestamp()
    });

  } catch (error) {
    showMessage(error.message);
  }
};

// LOAD REAL-TIME TASKS
function loadTasks() {
  const q = query(tasksCollection, orderBy("createdAt", "desc"));

  onSnapshot(q, snapshot => {
    allTasks = snapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    renderTasks(allTasks);
    checkDeadlines(allTasks);
  }, error => showMessage(error.message));
}

// RENDER TASKS
function renderTasks(tasks) {
  const container = $("#taskList");

  if (!container) return;

  const filtered = tasks.filter(task => {
    if (selectedFilter === "all") return true;
    if (selectedFilter === "completed") return task.status === "completed";
    if (selectedFilter === "pending") return task.status === "pending";
    return task.priority === selectedFilter;
  });

  if (!filtered.length) {
    container.innerHTML = "<p>No tasks found.</p>";
    return;
  }

  container.innerHTML = filtered.map(task => `
    <div class="task-card">
      <h3>${escapeHTML(task.title)}</h3>

      <p>${escapeHTML(task.description || "")}</p>

      <p>Priority: ${escapeHTML(task.priority)}</p>

      <p>Status: ${escapeHTML(task.status)}</p>

      <p>Due: ${escapeHTML(task.dueDate || "Not set")}</p>

      <p>Created by: ${escapeHTML(task.createdByName || "Member")}</p>

      <button onclick="completeTask('${task.id}')">
        Complete
      </button>

      <button onclick="editTask('${task.id}')">
        Edit
      </button>

      <button onclick="removeTask('${task.id}')">
        Delete
      </button>
    </div>
  `).join("");
}

// COMPLETE TASK
window.completeTask = async function (id) {
  try {
    await updateDoc(doc(db, "tasks", id), {
      status: "completed"
    });
  } catch (error) {
    showMessage(error.message);
  }
};

// EDIT TASK
window.editTask = async function (id) {
  const task = allTasks.find(item => item.id === id);
  if (!task) return;

  const newTitle = prompt("Enter new task title:", task.title);
  if (!newTitle || !newTitle.trim()) return;

  try {
    await updateDoc(doc(db, "tasks", id), {
      title: newTitle.trim()
    });
  } catch (error) {
    showMessage(error.message);
  }
};

// DELETE TASK
window.removeTask = async function (id) {
  if (!confirm("Are you sure you want to delete this task?")) return;

  try {
    await deleteDoc(doc(db, "tasks", id));
  } catch (error) {
    showMessage(error.message);
  }
};

// SEARCH TASKS
window.searchTasks = function (keyword) {
  const result = allTasks.filter(task =>
    task.title.toLowerCase().includes(keyword.toLowerCase())
  );

  renderTasks(result);
};

// FILTER TASKS
window.filterTasks = function (filter) {
  selectedFilter = filter;
  renderTasks(allTasks);
};

// CHAT MESSAGE
window.sendChatMessage = async function (message) {
  if (!currentUser) return;

  if (!message.trim()) return;

  try {
    await addDoc(chatCollection, {
      message: message.trim(),
      uid: currentUser.uid,
      name: currentUser.displayName || currentUser.email,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    showMessage(error.message);
  }
};

// LOAD LIVE CHAT
function loadChat() {
  const q = query(chatCollection, orderBy("createdAt", "asc"));

  onSnapshot(q, snapshot => {
    const container = $("#chatMessages");

    if (!container) return;

    container.innerHTML = snapshot.docs.map(item => {
      const data = item.data();

      return `
        <div class="chat-message">
          <strong>${escapeHTML(data.name || "Member")}</strong>
          <p>${escapeHTML(data.message)}</p>
        </div>
      `;
    }).join("");

    container.scrollTop = container.scrollHeight;
  }, error => showMessage(error.message));
}

// DEADLINE NOTIFICATIONS
function checkDeadlines(tasks) {
  const today = new Date();
  const upcoming = tasks.filter(task => {
    if (!task.dueDate || task.status === "completed") return false;

    const due = new Date(task.dueDate);
    const difference = (due - today) / (1000 * 60 * 60 * 24);

    return difference <= 7;
  });

  if (upcoming.length) {
    const message = upcoming.map(task =>
      `${task.title} - ${task.dueDate}`
    ).join("\n");

    const lastAlert = sessionStorage.getItem("deadlineAlert");

    if (lastAlert !== new Date().toDateString()) {
      alert("Upcoming or overdue tasks:\n\n" + message);
      sessionStorage.setItem("deadlineAlert", new Date().toDateString());
    }
  }
}

// INDIA CLOCK
function updateClock() {
  const clock = $("#indiaClock");
  const date = $("#indiaDate");

  const now = new Date();

  if (clock) {
    clock.textContent = now.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata"
    });
  }

  if (date) {
    date.textContent = now.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }
}

setInterval(updateClock, 1000);
updateClock();

// DARK MODE
window.toggleTheme = function () {
  document.body.classList.toggle("dark-mode");

  localStorage.setItem(
    "chappyTheme",
    document.body.classList.contains("dark-mode") ? "dark" : "light"
  );
};

if (localStorage.getItem("chappyTheme") === "dark") {
  document.body.classList.add("dark-mode");
}

// ACCOUNT DELETION
window.deleteAccount = async function () {
  if (!currentUser) return;

  const confirmed = confirm(
    "Are you sure you want to permanently delete your account?"
  );

  if (!confirmed) return;

  try {
    await deleteUser(currentUser);
    showMessage("Account deleted successfully.");
    location.reload();
  } catch (error) {
    showMessage(
      "Please log in again before deleting your account. " + error.message
    );
  }
};
```
