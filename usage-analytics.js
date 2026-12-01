import {getApps,getApp,initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {getFirestore,doc,setDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import {firebaseConfig} from './firebase-config.js';
const app=getApps().length?getApp():initializeApp(firebaseConfig);
const auth=getAuth(app), db=getFirestore(app);
let user=null, session=null, lastInput=performance.now(), lastTick=performance.now(), busy=false;
const key=u=>'mypantry-usage-consent-'+u.uid;
function opted(){try{return !!user && localStorage.getItem(key(user))==='yes'}catch{return false}}
function visible(){return !document.hidden && document.hasFocus() && !document.body.classList.contains('account-mode')}
function reset(){session=null;lastTick=performance.now();lastInput=lastTick}
const panel=document.createElement('section');
panel.hidden=true;
const heading=document.createElement('h3');heading.textContent='Usage analytics';
const label=document.createElement('label'), check=document.createElement('input');
check.type='checkbox';label.append(check,document.createTextNode(' Share usage statistics'));
const note=document.createElement('p');note.textContent='Optional: MyPantry administrators can see your visit counts, active time and recent activity linked to your account. No recipe or pantry contents are collected. Turn this off to stop future collection on this device.';
panel.append(heading,label,note);
document.getElementById('accountPanel')?.append(panel);
check.addEventListener('change',()=>{if(!user)return;try{localStorage.setItem(key(user),check.checked?'yes':'no')}catch{check.checked=false}reset()});
onAuthStateChanged(auth,u=>{user=u;reset();panel.hidden=!u;check.checked=opted()});
for(const event of ['pointerdown','keydown','touchstart','scroll']) window.addEventListener(event,()=>{lastInput=performance.now()},{passive:true});
document.addEventListener('visibilitychange',()=>{lastTick=performance.now();if(!document.hidden)lastInput=lastTick});
window.addEventListener('focus',()=>{lastTick=performance.now();lastInput=lastTick});
window.addEventListener('blur',()=>{lastTick=performance.now()});
async function tick(){
 const now=performance.now(), elapsed=Math.min(5,Math.max(0,(now-lastTick)/1000));lastTick=now;
 if(!opted()||!visible()||now-lastInput>300000){if(session&&now-session.lastActive>1800000)session=null;return}
 if(!session||now-session.lastActive>1800000||session.day!==new Date().toISOString().slice(0,10)){session={id:crypto.randomUUID(),day:new Date().toISOString().slice(0,10),seconds:0,sent:-1,lastActive:now}}
 const s=session,u=user;s.lastActive=now;s.seconds+=elapsed;
 const seconds=Math.floor(s.seconds);
 if(busy|| (s.sent>=0&&seconds-s.sent<60))return;
 if((s.sent<0&&seconds>60)||(s.sent>=0&&seconds-s.sent>300)){session=null;return;}
 busy=true;
 try{await setDoc(doc(db,'usageSessions',u.uid+'_'+s.id),{uid:u.uid,day:s.day,activeSeconds:seconds,lastActive:serverTimestamp()});s.sent=seconds}catch(e){console.warn('Usage analytics unavailable',e.code)}finally{busy=false}
}
setInterval(tick,5000);
