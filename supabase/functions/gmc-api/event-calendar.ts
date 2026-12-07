const calendarId = '32239bdf1c9e1ef07e68de72cdac3ee02d8ec73ed90eaa3538c6e35108703ea4@group.calendar.google.com';
const tokenUrl = 'https://oauth2.googleapis.com/token';
const timeZone = 'Asia/Yangon';

export function calendarEvent(row: Record<string, unknown>) {
  const range = String(row.event_date ?? '').trim();
  const match = range.match(/^(\d{4}-\d{2}-\d{2})(?:\s*~\s*(\d{4}-\d{2}-\d{2}))?$/);
  const title = String(row.title ?? '').trim();
  if (!match || !title) return null;
  const [, first, last = first] = match;
  const startDate = new Date(first + 'T00:00:00Z');
  const endDate = new Date(last + 'T00:00:00Z');
  const isoDay = (d: Date) => Number.isFinite(d.valueOf()) ? d.toISOString().slice(0, 10) : '';
  if (isoDay(startDate) !== first || isoDay(endDate) !== last || last < first) return null;

  const time = String(row.event_time ?? '').trim();
  const clocks = time.match(/^([01]?\d|2[0-3]):([0-5]\d)(?:\s*[-~–]\s*([01]?\d|2[0-3]):([0-5]\d))?$/);
  const event = {
    summary: title,
    location: String(row.location ?? '').trim(),
    id: 'gmc' + String(row.id),
  };
  if (clocks) {
    const clock = (h: string, m: string) => h.padStart(2, '0') + ':' + m + ':00';
    const start = first + 'T' + clock(clocks[1], clocks[2]);
    const end = clocks[3] ? last + 'T' + clock(clocks[3], clocks[4]) : '';
    if (end > start) {
      return { ...event, start: { dateTime: start, timeZone }, end: { dateTime: end, timeZone } };
    }
    if (!end && first === last) {
      const startInstant = new Date(start + '+06:30');
      const endInstant = new Date(startInstant.valueOf() + 3600000);
      return { ...event, start: { dateTime: start, timeZone }, end: { dateTime: endInstant.toISOString(), timeZone } };
    }
  }
  endDate.setUTCDate(endDate.getUTCDate() + 1);
  return {
    ...event,
    start: { date: first },
    end: { date: isoDay(endDate) },
    ...(time ? { description: '행사 시간: ' + time } : {}),
  };
}

function base64url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function syncCalendarEvent(
  action: 'created' | 'updated' | 'deleted',
  row: Record<string, unknown>,
) {
  const credentials = Deno.env.get('GMC_GOOGLE_CALENDAR_SERVICE_ACCOUNT');
  if (!credentials) return 'not_configured';
  const event = action === 'deleted' ? null : calendarEvent(row);
  if (action !== 'deleted' && !event) return 'invalid_event';
  try {
    const { client_email, private_key } = JSON.parse(credentials);
    const pem = private_key.replace(/-----[^-]+-----|\s/g, '');
    const key = await crypto.subtle.importKey(
      'pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)),
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'],
    );
    const encode = (value: object) => base64url(new TextEncoder().encode(JSON.stringify(value)));
    const now = Math.floor(Date.now() / 1000);
    const assertion = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + encode({
      iss: client_email, aud: tokenUrl, iat: now, exp: now + 600,
      scope: 'https://www.googleapis.com/auth/calendar.events',
    });
    const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(assertion));
    const token = await fetch(tokenUrl, {
      method: 'POST', signal: AbortSignal.timeout(5000),
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: assertion + '.' + base64url(new Uint8Array(signature)),
      }),
    });
    if (!token.ok) {
      console.warn('Google Calendar token request failed', token.status);
      return 'failed';
    }
    const { access_token } = await token.json();
    const eventsUrl = 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(calendarId) + '/events';
    const url = action === 'created' ? eventsUrl : eventsUrl + '/gmc' + String(row.id);
    const method = { created: 'POST', updated: 'PATCH', deleted: 'DELETE' }[action];
    const payload = event ? { description: '', ...event } : null;
    const response = await fetch(url + '?sendUpdates=none', {
      method, signal: AbortSignal.timeout(6500),
      headers: { Authorization: 'Bearer ' + access_token, 'Content-Type': 'application/json' },
      body: payload ? JSON.stringify(payload) : undefined,
    });
    if (response.ok || (action === 'created' && response.status === 409)) return action;
    if (action !== 'created' && [404, 410].includes(response.status)) return 'not_linked';
    console.warn('Google Calendar event sync failed', action, response.status);
  } catch {
    console.warn('Google Calendar event request did not complete');
  }
  return 'failed';
}
