
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const cfg = window.UMRAH_FIREBASE_CONFIG || {};
const valid = cfg.apiKey && cfg.databaseURL;

const amountEl = document.getElementById("amount");
const goalEl = document.getElementById("goal");
const percentEl = document.getElementById("percent");
const ring = document.getElementById("ring");
const bar = document.getElementById("bar");

let currentAmount = 248700;
let currentGoal = 400000;
let animationFrame = null;

function animateValue(from, to, duration, update) {
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    update(from + (to - from) * eased);

    if (progress < 1) {
      animationFrame = requestAnimationFrame(step);
    }
  }

  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = requestAnimationFrame(step);
}

function render(amount, goal, animate = true) {
  amount = Math.max(0, Number(amount) || 0);
  goal = Math.max(1, Number(goal) || 400000);

  const oldAmount = currentAmount;
  const oldGoal = currentGoal;
  currentAmount = amount;
  currentGoal = goal;

  const oldPct = Math.min(100, oldAmount / oldGoal * 100);
  const newPct = Math.min(100, amount / goal * 100);

  function paint(value) {
    const pct = Math.min(100, Math.max(0, value / goal * 100));

    if (amountEl) {
      amountEl.textContent = Math.round(value).toLocaleString("en-US");
    }
    if (goalEl) {
      goalEl.textContent = Math.round(goal).toLocaleString("en-US");
    }
    if (percentEl) {
      percentEl.textContent = Math.round(pct) + "%";
    }
    if (ring) {
      ring.style.setProperty("--progress", (pct * 3.6) + "deg");
    }
    if (bar) {
      bar.style.width = pct + "%";
    }
  }

  if (animate) {
    animateValue(oldAmount, amount, 1600, paint);
  } else {
    paint(amount);
  }

  if (ring) {
    ring.classList.remove("goal-updated");
    void ring.offsetWidth;
    ring.classList.add("goal-updated");
  }
}

render(248700, 400000, false);

if (!valid) {
  console.error("Firebase configuration is missing.");
} else {
  try {
    const app = initializeApp(cfg);
    const auth = getAuth(app);
    const db = getDatabase(app);

    await signInAnonymously(auth);
    console.log("Umrah Goal: Firebase connected.");

    onValue(ref(db, "umrahGoal"), snapshot => {
      const data = snapshot.val();
      if (data) {
        render(data.amount, data.goal);
        console.log("Umrah Goal updated:", data);
      }
    }, error => {
      console.error("Firebase error:", error);
    });

  } catch (error) {
    console.error("Umrah Goal Firebase:", error);
  }
}
