import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, onValue, set } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
const cfg = window.UMRAH_FIREBASE_CONFIG || {};
const valid = cfg.apiKey && !cfg.apiKey.startsWith("PASTE_") && cfg.databaseURL && !cfg.databaseURL.includes("PASTE_");

const amountEl=document.getElementById("amount"),goalEl=document.getElementById("goal"),percentEl=document.getElementById("percent"),ring=document.getElementById("ring"),bar=document.getElementById("bar");
function render(amount,goal){
  amount=Math.max(0,Number(amount)||0);goal=Math.max(1,Number(goal)||400000);
  const pct=Math.min(100,Math.max(0,amount/goal*100));
  amountEl.textContent=Math.round(amount).toLocaleString("en-US");
  goalEl.textContent=Math.round(goal).toLocaleString("en-US");
  percentEl.textContent=Math.round(pct)+"%";
  ring.style.setProperty("--progress",(pct*3.6)+"deg");
  if(bar) bar.style.width=pct+"%"; 
}
render(248700,400000);
if(!valid){document.body.title="Add Firebase config in config.js";}
else{
  try{
    const app=initializeApp(cfg),auth=getAuth(app),db=getDatabase(app);
    await signInAnonymously(auth);
    onValue(ref(db,"umrahGoal"),snap=>{const v=snap.val();if(v)render(v.amount,v.goal);});
  }catch(e){console.error("Umrah goal Firebase:",e);}
}
