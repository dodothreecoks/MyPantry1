import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth,onAuthStateChanged,onIdTokenChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,GoogleAuthProvider,signInWithPopup,signOut} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,runTransaction} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import {firebaseConfig} from './firebase-config.js';
const app=initializeApp(firebaseConfig);
const auth=getAuth(app),db=getFirestore(app),$=id=>document.getElementById(id);let uid=null,ready=false,busy=false,timer,rev=0,pending=false,epoch=0;
const key=u=>'mypantry-account-'+u;
function read(u){try{return JSON.parse(localStorage.getItem(key(u))||'null')}catch{return null}}
function persist(){localStorage.setItem(key(uid),JSON.stringify({data:window.pantryState(),rev,pending}))}
function status(t){$('cloudStatus').textContent=t}
let adminUser = null, roleEpoch = 0;
function isReminderAdmin(t){const c=t.claims;return c.email_verified===true && (c.admin===true || (c.superAdmin===true && c.email==='dodothreecoks@gmail.com'));}
window.canTestMealReminders = () => !!adminUser && adminUser === auth.currentUser;
const managementButton = document.createElement('button');
managementButton.type = 'button';
managementButton.id = 'managementMenuButton';
managementButton.textContent = 'Management';
managementButton.onclick = async () => {
  const user = auth.currentUser;
  if (!user || managementButton.disabled) return;
  managementButton.disabled = true;
  try {
    const token = await user.getIdTokenResult(true);
    if (auth.currentUser !== user || !isReminderAdmin(token)) throw Error('Administrator access required.');
    location.assign('./user-management');
  } catch (error) {
    await window.mpAlert('Unable to open Management. ' + (error.message || 'Please sign in again.'));
  } finally { managementButton.disabled = false; }
};
window.refreshAdminTools = () => {
  const allowed = window.canTestMealReminders();
  const tools = $('adminReminderTools');
  if (tools) tools.style.display = allowed ? '' : 'none';
  if (!allowed) managementButton.remove();
  else if (!managementButton.isConnected) $('profileMenu').append(managementButton);
};
async function refreshRole(user, force = false) {
  const epoch = ++roleEpoch;
  adminUser = null;
  window.refreshAdminTools();
  if (!user) return false;
  try {
    const token = await user.getIdTokenResult(force);
    if (epoch !== roleEpoch || auth.currentUser !== user || !isReminderAdmin(token)) return false;
    adminUser = user;
    window.refreshAdminTools();
    return true;
  } catch { return false; }
}
window.verifyReminderAdmin=()=>refreshRole(auth.currentUser,false);
onIdTokenChanged(auth,user=>refreshRole(user));
function show(){ $('accountGuest').hidden=!!uid; $('accountUser').hidden=!uid; $('accountEmail').textContent=auth.currentUser?.email||''; const user=auth.currentUser; if(user) user.getIdTokenResult().then(t=>{if(auth.currentUser===user && t.claims.superAdmin===true && t.claims.email_verified===true && t.claims.email==='dodothreecoks@gmail.com') $('accountEmail').textContent=user.email+' · Super Admin';}).catch(()=>{}); $('accountTitle').textContent=uid?'My account':'Welcome to My Pantry'; $('accountContinue').textContent=uid?'Continue to My Pantry':'Continue as guest'; }
let authInitialized=false;
function activate(data){window.pantryLoad(data,uid?key(uid):'mypantry-v1')}
async function flush(){if(!uid||!ready||busy||!pending)return;const u=uid,e=epoch,base=rev,data=window.pantryState(),snapshot=JSON.stringify(data);busy=true;try{await runTransaction(db,async tx=>{const ref=doc(db,'users',u),d=await tx.get(ref);if((d.data()?.revision||0)!==base)throw Error('Cloud copy changed on another device. Local changes retained; export a backup before resolving.');tx.set(ref,{data,revision:base+1,mealInventory:data.items.map(i=>({name:i.name,key:window.pantryIngredientKey(i.name),date:i.date||"",qty:i.qty}))},{mergeFields:["data","revision","mealInventory"]});});if(e!==epoch)return;rev=base+1;pending=JSON.stringify(window.pantryState())!==snapshot;persist();status(pending?'Changes waiting to sync':'Saved to cloud');}catch(err){if(e===epoch)status('Not synced: '+err.message)}finally{busy=false;if(pending&&ready&&(e!==epoch||rev!==base))timer=setTimeout(flush,300)}}
window.pantryChanged=()=>{if(!uid)return;pending=true;try{persist()}catch{status('Local save failed');}status('Changes waiting to sync');clearTimeout(timer);timer=setTimeout(flush,500)};
async function load(user){const e=++epoch;scheduleMessage="";clearTimeout(timer);ready=false;uid=user?.uid||null;pending=false;rev=0;if(!uid){window.pantryGuest();status('Guest · saved on this device');show();if(authInitialized)window.openAccount();authInitialized=true;return}authInitialized=true;const cached=read(uid);activate(cached?.data||{items:[]});rev=cached?.rev||0;pending=!!cached?.pending;status('Connecting to cloud…');show();try{const d=await getDocFromServer(doc(db,'users',uid));if(e!==epoch)return;const remote=d.data();if(pending){if((remote?.revision||0)!==rev){status('Cloud copy changed. Local changes retained; export a backup from Settings. Sync is paused to avoid overwriting another device.');return}}else if(remote){rev=remote.revision||0;activate(remote.data)}else{const guest=window.pantryGuestData();if((guest.items?.length||Object.keys(guest).some(k=>k!=='items'))&&(await window.mpConfirm('Copy your existing guest pantry and preferences into this new account?',{title:'Copy guest pantry?',ok:'Copy'})))activate(guest);pending=true}ready=true;persist();status(pending?'Changes waiting to sync':'Saved to cloud');window.enterPantry();flush()}catch(err){if(e===epoch){status('Cloud unavailable. Account changes stay on this device until reconnected.');if(cached)window.enterPantry()}}}
onAuthStateChanged(auth,u=>load(u),err=>status(err.message));window.addEventListener('online',()=>{if(uid){if(ready)flush();else load(auth.currentUser)}});
async function act(fn){try{status('Working…');await fn()}catch(err){status(err.message)}}
$('accountSignIn').onclick=()=>act(()=>signInWithEmailAndPassword(auth,$('loginEmail').value.trim(),$('loginPassword').value));$('accountCreate').onclick=()=>act(()=>createUserWithEmailAndPassword(auth,$('loginEmail').value.trim(),$('loginPassword').value));$('accountGoogle').onclick=()=>act(()=>signInWithPopup(auth,new GoogleAuthProvider()));$('accountReset').onclick=()=>act(async()=>{await sendPasswordResetEmail(auth,$('loginEmail').value.trim());status('Password reset email requested.')});$('accountOut').onclick=()=>act(async()=>{if(pending||busy){status('Unsynced changes remain on this device. Sync before signing out.');await flush();if(pending||busy)return}if(!await window.setPantrySchedule(false)) {status('Could not disable personalized reminders. Reconnect before signing out.');return;}await signOut(auth)});$('accountSync').onclick=()=>{if(busy)return;if(ready&&pending)flush();else if(auth.currentUser)load(auth.currentUser)};

let scheduleMessage='';
window.refreshSchedule=()=>{const el=$('scheduleStatus');if(el)el.textContent=scheduleMessage|| (uid?'Enable personalized reminders after enabling push.':'Sign in to use personalized reminders.');};
window.setPantrySchedule=async enabled=>{try{if(!uid||!ready)throw Error('Sign in and wait for cloud connection.');const u=uid;const token=window.pantryPushToken?.();if(enabled&&!token)throw Error('Enable push notifications first.');if(enabled&&pending){await flush();if(pending||busy)throw Error('Sync your pantry before enabling reminders.');}const timezone=Intl.DateTimeFormat().resolvedOptions().timeZone;if(enabled&&!timezone)throw Error('Device timezone unavailable.');await runTransaction(db,async tx=>{const ref=doc(db,'users',u);const snap=await tx.get(ref);if(uid!==u)throw Error('Account changed.');if(!snap.exists())throw Error('Save your pantry to the cloud first.');const fields={reminders:{enabled,token:enabled?token:'',timezone},mealInventory:window.pantryState().items.map(i=>({name:i.name,key:window.pantryIngredientKey(i.name),date:i.date||'',qty:i.qty}))};tx.set(ref,fields,{mergeFields:['reminders','mealInventory']});});scheduleMessage=enabled?'Personalized reminders enabled for this device. Delivery requires the scheduler.':'Personalized reminders disabled.';return true;}catch(e){scheduleMessage=e.message;return false;}finally{window.refreshSchedule();}};
