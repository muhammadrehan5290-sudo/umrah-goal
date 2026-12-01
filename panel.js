import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, onValue, set } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
const cfg = window.UMRAH_FIREBASE_CONFIG || {};
const valid = cfg.apiKey && !cfg.apiKey.startsWith("PASTE_") && cfg.databaseURL && !cfg.databaseURL.includes("PASTE_");

const statusEl=document.getElementById("status"), amountEl=document.getElementById("amount"), goalEl=document.getElementById("goal");
const saveBtn=document.getElementById("save"), resetBtn=document.getElementById("reset");
if(!valid){statusEl.textContent="Setup required: add your Firebase web config in config.js (see README).";saveBtn.disabled=true;resetBtn.disabled=true;}
else{
  try{
    const app=initializeApp(cfg), auth=getAuth(app), db=getDatabase(app), dataRef=ref(db,"umrahGoal");
    await signInAnonymously(auth);
    onValue(dataRef,snap=>{const v=snap.val();if(v){amountEl.value=Number(v.amount??248700);goalEl.value=Number(v.goal??400000);}statusEl.textContent="Connected — live updates enabled.";});
    async function write(amount,goal){
      if(!Number.isFinite(amount)||amount<0||!Number.isFinite(goal)||goal<=0){statusEl.textContent="Enter a valid amount and a goal greater than zero.";return;}
      await set(dataRef,{amount:Math.floor(amount),goal:Math.floor(goal),updatedAt:Date.now()});
      statusEl.textContent="Updated. OBS overlay is syncing now.";
    }
    saveBtn.addEventListener("click",()=>write(Number(amountEl.value),Number(goalEl.value)));
    resetBtn.addEventListener("click",()=>{amountEl.value=0;write(0,Number(goalEl.value));});
  }catch(e){statusEl.textContent="Firebase connection failed: "+e.message;}
}
