import {getApps,getApp,initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth,onIdTokenChanged} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {getFirestore,collection,query,where,orderBy,limit,getDocsFromServer} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import {firebaseConfig} from './firebase-config.js';
const app=getApps().length?getApp():initializeApp(firebaseConfig);
const auth=getAuth(app),db=getFirestore(app),$=id=>document.getElementById(id);
let epoch=0;
const ids=['usage-visits','usage-users','usage-time','usage-average','usage-recent'];
function clear(){epoch++;for(const id of ids) $(id).textContent='—';$('usage-status').textContent='';$('usage-rows').replaceChildren()}
function duration(seconds){return Math.floor(seconds/60)+'m '+Math.floor(seconds%60)+'s'}
async function refresh(){
 clear();const e=epoch,u=auth.currentUser;if(!u){$('usage-status').textContent='Administrator sign-in required.';return}
 $('usage-status').textContent='Loading usage statistics…';
 try{
 const t=await u.getIdTokenResult(true);
 if(e!==epoch||auth.currentUser!==u)return;
 const c=t.claims;
 if(c.email_verified!==true||!(c.admin===true||(c.superAdmin===true&&c.email==='dodothreecoks@gmail.com')))throw Error('Administrator access required.');
 const gate=await fetch('/api/admin/accounts',{cache:'no-store',headers:{Authorization:'Bearer '+t.token}});
 if(!gate.ok)throw Error('Current administrator access could not be verified.');
 if(e!==epoch||auth.currentUser!==u)return;
 const days=Number($('usage-range').value),from=new Date();
 from.setUTCDate(from.getUTCDate()-days+1);
 const q=query(collection(db,'usageSessions'),where('day','>=',from.toISOString().slice(0,10)),orderBy('day','desc'),limit(5001));
 const snap=await getDocsFromServer(q);
 if(e!==epoch||auth.currentUser!==u)return;
 if(snap.size>5000)throw Error('Too many sessions for this range. Select a shorter date range.');
 const users=new Map();let seconds=0;
 for(const d of snap.docs){const v=d.data(),a=users.get(v.uid)||{visits:0,time:0,last:0};a.visits++;a.time+=Number(v.activeSeconds)||0;a.last=Math.max(a.last,v.lastActive?.toMillis?.()||0);users.set(v.uid,a);seconds+=Number(v.activeSeconds)||0}
 $('usage-visits').textContent=snap.size;$('usage-users').textContent=users.size;$('usage-time').textContent=duration(seconds);$('usage-average').textContent=duration(snap.size?seconds/snap.size:0);$('usage-recent').textContent=[...users.values()].filter(a=>Date.now()-a.last<120000).length;
 for(const [uid,a] of [...users].sort((x,y)=>y[1].time-x[1].time)){const li=document.createElement('li');li.textContent='Account '+uid.slice(0,8)+'… · '+a.visits+' visits · '+duration(a.time)+' · Last active '+(a.last?new Date(a.last).toLocaleString():'Unknown');$('usage-rows').append(li)}
 $('usage-status').textContent=snap.empty?'No opted-in activity recorded for this period.':'Opted-in sessions only. Dates use UTC; recent activity is an estimate.';
 }catch(err){if(e===epoch){clear();$('usage-status').textContent=err.message||'Analytics unavailable.'}}
}
$('usage-refresh').addEventListener('click',refresh);
$('usage-range').addEventListener('change',refresh);
$('nav-analytics').addEventListener('click',refresh);
let lastUser=auth.currentUser;
onIdTokenChanged(auth,u=>{if(u!==lastUser){lastUser=u;clear()} if(u)u.getIdTokenResult().then(t=>{if(auth.currentUser===u && !(t.claims.email_verified===true&&(t.claims.admin===true||(t.claims.superAdmin===true&&t.claims.email==='dodothreecoks@gmail.com'))))clear()}).catch(clear)});
window.addEventListener('pagehide',clear);
