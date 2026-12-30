// Gully Cricket notification sender (Google Apps Script).
// Put the Firebase service account JSON in Script Properties as SERVICE_ACCOUNT. Never put it in this file.
const ADMIN_EMAIL = 'shykhhasnain8@gmail.com';
const API_KEY = 'AIzaSyDQtmvIQZEYeE-1pVAYazzSRYqsgmOyy5A'; // public web key
const DB_URL = 'https://gully-cricket-official-default-rtdb.asia-southeast1.firebasedatabase.app';

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    checkAdmin(req.idToken);
    const title = String(req.title || '').slice(0, 100);
    const body = String(req.body || '').slice(0, 500);
    if (!title || !body) throw new Error('Title and message are required');
    return reply(sendToAll(title, body));
  } catch (err) {
    return reply({ error: String(err.message || err) });
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function checkAdmin(idToken) {
  const res = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + API_KEY, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: idToken }), muteHttpExceptions: true
  });
  const user = (JSON.parse(res.getContentText()).users || [])[0];
  if (!user || user.email !== ADMIN_EMAIL || !user.emailVerified) throw new Error('Admin account only');
}

function serviceAccount() {
  const raw = PropertiesService.getScriptProperties().getProperty('SERVICE_ACCOUNT');
  if (!raw) throw new Error('SERVICE_ACCOUNT is not set in Script Properties');
  return JSON.parse(raw);
}

function accessToken(sa) {
  const b64 = function (x) { return Utilities.base64EncodeWebSafe(x).replace(/=+$/, ''); };
  const now = Math.floor(Date.now() / 1000);
  const unsigned = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({
    iss: sa.client_email, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email'
  }));
  const jwt = unsigned + '.' + b64(Utilities.computeRsaSha256Signature(unsigned, sa.private_key));
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method: 'post', payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }
  });
  return JSON.parse(res.getContentText()).access_token;
}

function sendToAll(title, body) {
  const sa = serviceAccount();
  const token = accessToken(sa);
  const list = UrlFetchApp.fetch(DB_URL + '/pushTokens.json?access_token=' + token);
  const devices = Object.keys(JSON.parse(list.getContentText()) || {});
  let sent = 0, failed = 0;
  for (let i = 0; i < devices.length; i += 100) {
    const batch = devices.slice(i, i + 100);
    const results = UrlFetchApp.fetchAll(batch.map(function (device) {
      return {
        url: 'https://fcm.googleapis.com/v1/projects/' + sa.project_id + '/messages:send',
        method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { Authorization: 'Bearer ' + token },
        payload: JSON.stringify({ message: { token: device, notification: { title: title, body: body }, android: { priority: 'high' } } })
      };
    }));
    results.forEach(function (r, n) {
      if (r.getResponseCode() === 200) { sent++; return; }
      failed++;
      if (r.getResponseCode() === 404) { // app was uninstalled
        UrlFetchApp.fetch(DB_URL + '/pushTokens/' + encodeURIComponent(batch[n]) + '.json?access_token=' + token, { method: 'delete', muteHttpExceptions: true });
      }
    });
  }
  return { sent: sent, failed: failed };
}

// Run this once from the editor to grant permission and check the setup.
function testSetup() {
  const sa = serviceAccount();
  accessToken(sa);
  Logger.log('Setup OK for project ' + sa.project_id);
}
