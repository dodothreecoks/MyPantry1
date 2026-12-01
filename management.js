import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth, onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {firebaseConfig} from './firebase-config.js';

const auth = getAuth(initializeApp(firebaseConfig));
const field = id => document.getElementById(id);
let generation = 0;
function clearAccounts() {
  generation++;
  field('accounts').replaceChildren();
  for (const id of ['total', 'active', 'disabled']) field(id).textContent = '—';
}
window.addEventListener('pagehide', clearAccounts);
window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
onAuthStateChanged(auth, async user => {
  clearAccounts();
  const version = generation;
  field('status').textContent = user ? 'Loading accounts…' : 'Sign in to MyPantry with an administrator account.';
  if (!user) return;
  try {
    const token = await user.getIdToken(true);
    const users = [];
    let cursor;
    do {
      if (version !== generation) return;
      const url = new URL('/api/admin/accounts', location.origin);
      if (cursor) url.searchParams.set('cursor', cursor);
      const response = await fetch(url, {cache: 'no-store', headers: {Authorization: 'Bearer ' + token}});
      if (!response.ok) {
        const messages = {401:'Your sign-in could not be verified. Sign in again.',403:'Administrator access required.',404:'Account management endpoint not found.',503:'Firebase account service unavailable. Check server configuration.'};
        let detail = '';
        if (response.status === 503) {
          const body = await response.json().catch(() => null);
          const stages = {'verification':'Sign-in verification failed','credentials':'Server credential configuration failed','credential-missing':'Production secret is missing or empty (C01)','credential-json':'Secret is not valid JSON (C02)','credential-project':'Service account project does not match (C03)','credential-key':'Private key or service account fields could not be processed (C04)','credential-oauth':'Google OAuth credential exchange failed (C05)','role-check':'Administrator lookup failed','account-list':'Account listing failed'};
          detail = stages[body?.stage] ? ' — ' + stages[body.stage] : ' — Diagnostic stage unavailable';
        }
        throw Error((messages[response.status] || 'Could not load accounts.') + ' (HTTP ' + response.status + ')' + detail);
      }
      const page = await response.json();
      users.push(...page.users);
      cursor = page.cursor;
    } while (cursor);
    if (version !== generation) return;
    const disabled = users.filter(user => user.disabled).length;
    field('total').textContent = users.length;
    field('disabled').textContent = disabled;
    field('active').textContent = users.length - disabled;
    for (const user of users) {
      const row = document.createElement('li');
      const name = String(user.name || 'Unnamed account');
      const avatar = document.createElement('span');
      avatar.className = 'account-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = name.charAt(0).toUpperCase();
      const email = document.createElement('span');
      email.className = 'account-email';
      email.textContent = name;
      const state = document.createElement('span');
      state.className = 'account-status' + (user.disabled ? ' is-disabled' : '');
      state.textContent = user.disabled ? 'Disabled' : 'Active';
      row.append(avatar, email, state);
      field('accounts').append(row);
    }
    field('status').textContent = users.length ? '' : 'No registered accounts.';
  } catch (error) {
    if (version === generation) field('status').textContent = error.message;
  }
});
