
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getDatabase,
  ref,
  onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// Firebase configuration
const cfg = window.UMRAH_FIREBASE_CONFIG || {};

const valid =
  cfg.apiKey &&
  !cfg.apiKey.startsWith("PASTE_") &&
  cfg.databaseURL &&
  !cfg.databaseURL.includes("PASTE_");

// Find overlay elements
const amountEl = document.getElementById("amount");
const goalEl = document.getElementById("goal");
const percentEl = document.getElementById("percent");
const ring = document.getElementById("ring");
const bar = document.getElementById("bar");

// Display and update the goal
function render(amount, goal) {
  amount = Math.max(0, Number(amount) || 0);
  goal = Math.max(1, Number(goal) || 400000);

  const pct = Math.min(
    100,
    Math.max(0, (amount / goal) * 100)
  );

  if (amountEl) {
    amountEl.textContent =
      Math.round(amount).toLocaleString("en-US");
  }

  if (goalEl) {
    goalEl.textContent =
      Math.round(goal).toLocaleString("en-US");
  }

  if (percentEl) {
    percentEl.textContent = Math.round(pct) + "%";
  }

  // Update circular progress
  if (ring) {
    ring.style.setProperty(
      "--progress",
      (pct * 3.6) + "deg"
    );
  }

  // Update horizontal progress bar if available
  if (bar) {
    bar.style.width = pct + "%";
  }
}

// Initial display
render(248700, 400000);

// Connect to Firebase
if (!valid) {
  console.error("Firebase configuration is missing or invalid.");
} else {
  try {
    const app = initializeApp(cfg);
    const auth = getAuth(app);
    const db = getDatabase(app);

    // Anonymous authentication
    await signInAnonymously(auth);

    console.log("Umrah Goal: Firebase connected.");

    // Listen for live updates
    onValue(
      ref(db, "umrahGoal"),

      (snapshot) => {
        const data = snapshot.val();

        if (data) {
          render(data.amount, data.goal);
          console.log("Umrah Goal updated:", data);
        }
      },

      (error) => {
        console.error("Firebase database error:", error);
      }
    );

  } catch (error) {
    console.error("Umrah Goal Firebase error:", error);
  }
}
