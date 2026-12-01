
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getDatabase,
  ref,
  onValue,
  set
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const cfg = window.UMRAH_FIREBASE_CONFIG || {};

const statusEl = document.getElementById("status");
const amountEl = document.getElementById("amount");
const goalEl = document.getElementById("goal");
const saveBtn = document.getElementById("save");
const resetBtn = document.getElementById("reset");

const valid =
  cfg.apiKey &&
  !cfg.apiKey.startsWith("PASTE_") &&
  cfg.databaseURL &&
  !cfg.databaseURL.includes("PASTE_");

if (!valid) {
  statusEl.textContent = "Firebase configuration missing.";
  saveBtn.disabled = true;
  resetBtn.disabled = true;
} else {
  try {
    const app = initializeApp(cfg);
    const auth = getAuth(app);
    const db = getDatabase(app);
    const dataRef = ref(db, "umrahGoal");

    statusEl.textContent = "Connecting to Firebase...";

    await signInAnonymously(auth);

    onValue(
      dataRef,
      (snap) => {
        const v = snap.val();

        if (v) {
          amountEl.value = Number(v.amount ?? 248700);
          goalEl.value = Number(v.goal ?? 400000);
        }

        statusEl.textContent = "Connected — live updates enabled.";
      },
      (error) => {
        statusEl.textContent = "READ ERROR: " + error.code;
        console.error("Firebase read error:", error);
      }
    );

    async function write(amount, goal) {
      if (
        !Number.isFinite(amount) ||
        amount < 0 ||
        !Number.isFinite(goal) ||
        goal <= 0
      ) {
        statusEl.textContent = "Enter a valid amount and goal.";
        return;
      }

      saveBtn.disabled = true;
      resetBtn.disabled = true;
      statusEl.textContent = "Updating Firebase...";

      try {
        await set(dataRef, {
          amount: Math.floor(amount),
          goal: Math.floor(goal),
          updatedAt: Date.now()
        });

        statusEl.textContent = "Updated successfully!";
      } catch (error) {
        console.error("Firebase WRITE ERROR:", error);
        statusEl.textContent =
          "WRITE FAILED: " + error.code + " — " + error.message;
      } finally {
        saveBtn.disabled = false;
        resetBtn.disabled = false;
      }
    }

    saveBtn.addEventListener("click", () => {
      write(Number(amountEl.value), Number(goalEl.value));
    });

    resetBtn.addEventListener("click", () => {
      amountEl.value = 0;
      write(0, Number(goalEl.value));
    });

  } catch (error) {
    console.error("Firebase initialization error:", error);
    statusEl.textContent =
      "Firebase connection failed: " + error.message;
  }
}
