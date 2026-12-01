const project = 'mypantry-fa1d0';
const api = 'https://identitytoolkit.googleapis.com/v1';
const publicKey = 'AIzaSyDaZsx1dRehL_xbCdps74nSzqUOoIiUQlY';
const oauth = 'https://oauth2.googleapis.com/token';
const jsonHeaders = {'Content-Type': 'application/json'};

function reply(status, body) {
  return Response.json(body, {status, headers: {'Cache-Control': 'private, no-store', Vary: 'Authorization'}});
}

function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

async function accessToken(secret, mark) {
  mark('credential-missing');
  if (typeof secret !== 'string' || !secret.trim()) throw Error('Secret unavailable');
  mark('credential-json');
  const account = JSON.parse(secret);
  mark('credential-project');
  if (account.project_id !== project) throw Error('Project mismatch');
  mark('credential-key');
  if (typeof account.private_key !== 'string' || typeof account.client_email !== 'string' || !account.client_email) throw Error('Credential fields missing');
  const pem = account.private_key.replace(/-----[^-]+-----|\s/g, '');
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)),
    {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['sign']);
  const now = Math.floor(Date.now() / 1000);
  const claims = {iss: account.client_email, scope: 'https://www.googleapis.com/auth/identitytoolkit',
    aud: oauth, iat: now, exp: now + 300};
  const encoder = new TextEncoder();
  const unsigned = [{alg: 'RS256', typ: 'JWT'}, claims].map(v => base64url(encoder.encode(JSON.stringify(v)))).join('.');
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, encoder.encode(unsigned));
  mark('credential-oauth');
  const response = await fetch(oauth, {method: 'POST', body: new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: unsigned + '.' + base64url(new Uint8Array(signature))
  })});
  if (!response.ok) throw Error('Credential unavailable');
  const {access_token} = await response.json();
  if (!access_token) throw Error('Missing access token');
  return access_token;
}

function hasRole(claims, email) {
  return claims.admin === true || (claims.superAdmin === true && email === 'dodothreecoks@gmail.com');
}

export async function onRequest({request, env}) {
  if (!['GET','POST'].includes(request.method)) return reply(405,{error:'Method not allowed'});
  if (request.method === 'POST' && request.headers.get('Origin') !== new URL(request.url).origin) return reply(403,{error:'Origin denied'});
  const token = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/.exec(request.headers.get('Authorization') || '')?.[1];
  if (!token) return reply(401, {error: 'Sign in to MyPantry.'});
  let stage = 'sign-in verification';
  try {
    const verified = await fetch(api + '/accounts:lookup?key=' + publicKey, {
      method: 'POST', headers: jsonHeaders, body: JSON.stringify({idToken: token})
    });
    if (verified.status === 400 || verified.status === 401) return reply(401, {error: 'Sign in again.'});
    if (!verified.ok) throw Error('Lookup unavailable');
    const user = (await verified.json()).users?.[0];
    const claims = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    if (!user || claims.aud !== project || claims.iss !== 'https://securetoken.google.com/' + project ||
        claims.sub !== user.localId || claims.firebase?.tenant || user.disabled || !user.emailVerified ||
        claims.email_verified !== true || !hasRole(claims, user.email)) return reply(403, {error: 'Administrator access required.'});
    stage = 'server credential configuration';
    const headers = {...jsonHeaders, Authorization: 'Bearer ' + await accessToken(env.FIREBASE_SERVICE_ACCOUNT, value => { stage = value; })};
    const projectApi = api + '/projects/' + project;
    stage = 'administrator lookup';
    const current = await fetch(projectApi + '/accounts:lookup', {method: 'POST', headers, body: JSON.stringify({localId: [user.localId]})});
    if (!current.ok) throw Error('Role lookup unavailable');
    const admin = (await current.json()).users?.[0];
    if (!admin || admin.disabled || !admin.emailVerified || Number(admin.validSince || 0) > claims.auth_time ||
        !hasRole(JSON.parse(admin.customAttributes || '{}'), admin.email)) return reply(403, {error: 'Administrator access required.'});
    const ownerEmail = 'dodothreecoks@gmail.com';
    const canDelete = admin.email === ownerEmail && claims.superAdmin === true && JSON.parse(admin.customAttributes || '{}').superAdmin === true;
    if (request.method === 'POST') {
      if (!canDelete) return reply(403,{error:'Super Admin required'});
      const body = await request.json().catch(() => null);
      if (body?.action !== 'delete' || typeof body.uid !== 'string' || !body.uid || body.uid.length > 128 || body.uid === admin.localId) return reply(400,{error:'Invalid or protected account'});
      const targetResponse = await fetch(projectApi + '/accounts:lookup',{method:'POST',headers,body:JSON.stringify({localId:[body.uid]})});
      if (!targetResponse.ok) return reply(503,{error:'Account lookup failed'});
      const target = (await targetResponse.json()).users?.[0];
      if (!target || target.localId !== body.uid) return reply(404,{error:'Account not found'});
      if (target.email === ownerEmail || JSON.parse(target.customAttributes || '{}').superAdmin === true) return reply(403,{error:'Protected account'});
      const removed = await fetch(projectApi + '/accounts:delete',{method:'POST',headers,body:JSON.stringify({localId:body.uid})});
      if (!removed.ok) return reply(503,{error:'Account deletion failed'});
      return reply(200,{ok:true});
    }
    const url = new URL(projectApi + '/accounts:batchGet');
    url.searchParams.set('maxResults', '500');
    url.searchParams.set('fields', 'users(localId,email,disabled,customAttributes),nextPageToken');
    const cursor = new URL(request.url).searchParams.get('cursor');
    if (cursor) url.searchParams.set('nextPageToken', cursor);
    stage = 'account listing';
    const list = await fetch(url, {headers});
    if (!list.ok) throw Error('Account list unavailable');
    const page = await list.json();
    return reply(200, {users: (page.users || []).map(u => ({name: u.email || u.localId, disabled: u.disabled === true, ...(canDelete && u.localId !== admin.localId && u.email !== ownerEmail && JSON.parse(u.customAttributes || '{}').superAdmin !== true ? {deleteUid:u.localId} : {})})), cursor: page.nextPageToken || null});
  } catch {
    console.warn('Account directory request failed at stage:', stage);
    return reply(503, {error: 'Firebase account information is unavailable.', stage: stage === 'sign-in verification' ? 'verification' : stage.startsWith('credential-') ? stage : stage === 'server credential configuration' ? 'credentials' : stage === 'administrator lookup' ? 'role-check' : 'account-list'});
  }
}
