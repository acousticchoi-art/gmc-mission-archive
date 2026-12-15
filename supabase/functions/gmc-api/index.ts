import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { syncCalendarEvent } from './event-calendar.ts';

const API_URL = Deno.env.get('SUPABASE_URL') || '';
const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
const API_KEY = secretKeys.default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const RECOVERY_REDIRECT = Deno.env.get('GMC_RECOVERY_REDIRECT') || 'https://gmc-mission-archive-nemk.vercel.app/?password-recovery=1';
const SESSION_TTL = 6 * 60 * 60;
const enc = new TextEncoder();

const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, GET, OPTIONS',
  'access-control-allow-headers': 'content-type, authorization, apikey',
  'cache-control': 'no-store',
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' } });
}
function safe(v: unknown) { return String(v ?? ''); }
function nowText() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Yangon', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date()).replace(', ', ' ');
}
function b64u(bytes: Uint8Array) {
  let s = ''; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}
function fromB64u(s: string) {
  s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), c => c.charCodeAt(0));
}
async function digest(value: string) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(value));
  return Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, '0')).join('');
}
async function hmac(value: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(API_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(value)));
}
function eq(a: string, b: string) { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }

async function db(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers || {});
  headers.set('apikey', API_KEY);
  if (options.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
  const r = await fetch(`${API_URL}/rest/v1/${path}`, { ...options, headers });
  const text = await r.text(); let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!r.ok) throw new Error(data?.message || `Database request failed (${r.status})`);
  return data;
}
async function rows(table: string, query = 'select=*') { return await db(`${table}?${query}`) || []; }
async function one(table: string, query: string) { return (await rows(table, `${query}&limit=1`))[0] || null; }
async function insert(table: string, value: any) { return await db(table, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(value) }); }
async function update(table: string, query: string, value: any) { return await db(`${table}?${query}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(value) }); }
async function remove(table: string, query: string) { return await db(`${table}?${query}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } }); }
async function rpc(name: string, value: any) { return await db(`rpc/${name}`, { method: 'POST', body: JSON.stringify(value) }); }
async function authRequest(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers || {});
  headers.set('apikey', API_KEY);
  if (!headers.has('authorization')) headers.set('authorization', `Bearer ${API_KEY}`);
  if (options.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
  const r = await fetch(`${API_URL}/auth/v1/${path}`, { ...options, headers });
  const text = await r.text(); let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { ok: r.ok, status: r.status, data };
}

function userPublic(u: any) { return { id: u.id, name: u.name, username: u.username, email: u.email || '', branch: u.branch || '', role: u.role, firstLogin: !!u.first_login }; }
async function findUserById(id: string) { return await one('gmc_app_users', `id=eq.${encodeURIComponent(id)}&select=*`); }
async function makeSession(u: any) {
  const pv = b64u(await hmac(`session-password:${u.password_hash}`));
  const payload = b64u(enc.encode(JSON.stringify({ uid: u.id, role: u.role, username: u.username, pv, exp: Math.floor(Date.now() / 1000) + SESSION_TTL })));
  return `${payload}.${b64u(await hmac(payload))}`;
}
async function session(token: unknown) {
  const parts = safe(token).split('.'); if (parts.length !== 2) throw new Error('로그인이 필요합니다.');
  const expected = b64u(await hmac(parts[0])); if (!eq(expected, parts[1])) throw new Error('세션이 올바르지 않습니다.');
  let p: any; try { p = JSON.parse(new TextDecoder().decode(fromB64u(parts[0]))); } catch { throw new Error('세션이 올바르지 않습니다.'); }
  if (+p.exp < Math.floor(Date.now() / 1000)) throw new Error('세션이 만료되었습니다. 다시 로그인해주세요.');
  const u = await findUserById(p.uid);
  if (!u || u.status !== '활성' || u.role !== p.role || u.username !== p.username) throw new Error('계정 정보가 변경되었습니다. 다시 로그인해주세요.');
  if (!eq(p.pv || '', b64u(await hmac(`session-password:${u.password_hash}`)))) throw new Error('비밀번호가 변경되었습니다. 다시 로그인해주세요.');
  return { ...p, user: u };
}
async function admin(token: unknown) { const s = await session(token); if (s.role !== '관리자') throw new Error('권한이 없습니다.'); return s; }
function validatePassword(p: unknown) { if (typeof p !== 'string' || p.length < 6) throw new Error('비밀번호는 6자 이상이어야 합니다.'); }
function validEmail(value: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
async function ensureUniqueEmail(email: string, excludeId = '') {
  if (!email) return;
  const existing = await one('gmc_app_users', `email=ilike.${encodeURIComponent(email)}&select=id`);
  if (existing && existing.id !== excludeId) throw new Error('이미 다른 계정에서 사용하는 이메일 주소입니다.');
}
async function nextId(table: string, column: string, prefix: string) {
  const data = await rows(table, `select=${column}&order=${column}.desc&limit=5000`); let n = 0;
  for (const r of data) { const m = safe(r[column]).match(new RegExp(`^${prefix}(\\d+)$`)); if (m) n = Math.max(n, +m[1]); }
  return prefix + String(n + 1).padStart(4, '0');
}
function material(r: any) {
  const link = safe(r.drive_file_id);
  const direct = /^https:\/\//i.test(link) ? link : (link ? `https://drive.google.com/file/d/${encodeURIComponent(link)}/view` : '');
  return { id: r.id, title: r.title, description: r.description || '', category: r.category || '', language: r.language || '', author: r.author || '', year: r.publication_year || '', driveId: link, fileName: r.file_name || '', fileType: r.material_type || '', date: r.registered_at || '', status: r.status, views: Number(r.view_count || 0), commentCount: Number(r.comment_count || 0), favorite: !!r.favorite, favoritedAt: r.favorited_at || '', viewedAt: r.viewed_at || '', viewUrl: direct, downloadUrl: direct };
}

type OpsConfig = { table: string; key: string; headers: string[]; columns: string[]; order?: string };
const OPS: Record<string, OpsConfig> = {
  '회원명단': { table: 'gmc_members', key: 'id', headers: ['No.','소속','유닛','성명','출생연도','선교사역 시작일','GMC 직책','선교사역','학력','주사역','특기','관심분야','전화','안식년','비고'], columns: ['source_number','branch','unit_name','name','birth_year','ministry_start_date','gmc_position','ministry_area','education','primary_ministry','specialties','interests','phone','sabbatical','notes'] },
  'MK 명단': { table: 'gmc_mk_members', key: 'id', headers: ['No.','소속','유닛','부모(선교사)','MK 이름','출생연도','미얀마 거주 여부','비고'], columns: ['source_number','branch','unit_name','missionary_parents','name','birth_year','resides_in_myanmar','notes'] },
  '지부현황': { table: 'gmc_branch_status', key: 'branch', headers: ['지부','인원수','유닛수','지부장','서기','회계'], columns: ['branch','member_count','unit_count','branch_leader','secretary','treasurer'] },
  '지역선교부 코디': { table: 'gmc_mission_coordinators', key: 'id', headers: ['부서','코디네이터','지부','전화','이메일','비고','직책'], columns: ['department','coordinator_name','branch','phone','email','notes','position'] },
  '행사관리': { table: 'gmc_events', key: 'id', headers: ['행사일','행사명','장소','담당','상태','결과·비고','행사시간'], columns: ['event_date','title','location','owner','status','result_notes','event_time'] },
  '사무실 예약': { table: 'gmc_office_reservations', key: 'id', headers: ['예약일','예약시간','회의명','신청자','예상인원','예약 유형','사용 방식'], columns: ['reservation_date','reservation_time','meeting_title','requester','expected_attendees','reservation_type','usage_mode'] },
  '업무관리': { table: 'gmc_tasks', key: 'id', headers: ['등록일','업무','담당','기한','상태','우선순위','메모','회의록'], columns: ['registered_at_text','title','assignee','due_date_text','status','priority','notes','minutes_link'] },
  '운영위원회': { table: 'gmc_committee_members', key: 'id', headers: ['직책','성명','부코디·위원','담당업무'], columns: ['position','name','sub_coordinator_or_member','responsibilities'] },
  '사무실 비품대장': { table: 'gmc_inventory_items', key: 'management_number', headers: ['관리번호','분류','품명','규격','수량','구입일','구입금액','현재상태','보관장소','구입처·기증자','보증기간','비고'], columns: ['management_number','category','item_name','specification','quantity','purchase_date_text','purchase_amount_text','current_status','storage_location','supplier_or_donor','warranty_period','notes'] },
  '결제 요청서': { table: 'gmc_payment_requests', key: 'id', headers: ['요청ID','요청일','요청자','부서','합계','상태','요청내용','저장일'], columns: ['id','request_date_text','requester','department','totals_text','status','request_data','saved_at_text'] },
};
const OPS_NAMES = Object.keys(OPS);
const SOURCE_ROW_KEY_TABLES = new Set(['gmc_members','gmc_mk_members','gmc_mission_coordinators','gmc_events','gmc_office_reservations','gmc_tasks','gmc_committee_members']);
const BACKUP_TABLES = ['gmc_app_users','gmc_materials','gmc_favorites','gmc_comments','gmc_recent_views','gmc_login_history',...Object.values(OPS).map(x=>x.table),'gmc_families','gmc_unit_movements'];
function val(v: any) { return v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); }
async function opsRows(name: string) {
  const c = OPS[name]; if (!c) throw new Error('허용되지 않은 운영 탭입니다.');
  const selection = c.table === 'gmc_members' ? [c.key,...c.columns].join(',') : '*';
  const data = await rows(c.table, `select=${selection}&order=${c.key}.asc`);
  return { config: c, data, headers: c.headers, records: data.map((r: any, i: number) => ({ rowNumber: i + 2, values: c.columns.map(k => val(r[k])), key: r[c.key] })) };
}
function opsSection(name: string, x: any) { return { name, headers: x.headers, records: x.records.map(({ rowNumber, values, key }: any) => ({ rowNumber, values, ...(name === '행사관리' ? { eventId: String(key) } : {}), ...(name === '회원명단' ? { memberId: String(key) } : {}) })), count: x.records.length, needsHeaders: false }; }
function coerce(c: OpsConfig, column: string, value: any) {
  if (column === 'reservation_type' || column === 'usage_mode') { const v=safe(value); const allowed=column==='reservation_type'?['meeting','lodging']:['single','range','multiple']; if(!v)return null; if(!allowed.includes(v))throw new Error('예약 유형 또는 사용 방식이 올바르지 않습니다.'); return v; }
  if (['member_count','unit_count','expected_attendees'].includes(column)) return value === '' ? null : Number(value);
  if (column === 'quantity') return value === '' ? null : Number(value);
  if (column === 'request_data') { try { return typeof value === 'string' ? JSON.parse(value || '{}') : value; } catch { return {}; } }
  return safe(value);
}
async function saveFamilies(records: any[]) {
  if (records.length > 500) throw new Error('가족 구성원이 너무 많습니다.');
  const movements = await rows('gmc_unit_movements', 'select=family_id');
  const protectedIds = new Set(movements.map((x: any) => safe(x.family_id)));
  if (protectedIds.size) {
    const old = await rows('gmc_families', 'select=family_id,member_name');
    for (const id of protectedIds) {
      const a = old.filter((x: any) => x.family_id === id).map((x: any) => x.member_name).sort();
      const b = records.filter(x => safe(x.familyId) === id).map(x => safe(x.name)).sort();
      if (a.length !== b.length || a.some((v: string, i: number) => v !== b[i])) throw new Error(`이력이 연결된 가족(${id})의 구성원 또는 가족ID는 변경할 수 없습니다.`);
    }
  }
  const payload = records.map(x => ({ family_id: safe(x.familyId), member_name: safe(x.name), relationship: safe(x.relationship), is_head: !!x.isHead, source_data: {} }));
  await rpc('gmc_replace_families', { p_records: payload });
}
async function familyRecords() { return (await rows('gmc_families', 'select=*&order=family_id.asc,id.asc')).map((x: any) => ({ familyId: x.family_id, name: x.member_name, relationship: x.relationship || '', isHead: !!x.is_head })); }
async function autoFamilies() {
  const existing = await familyRecords(); if (existing.length) throw new Error('가족 데이터가 이미 있습니다. 기존 자료 보호를 위해 자동 등록을 중단했습니다.');
  const members = await rows('gmc_members', 'select=name,branch,unit_name&order=id.asc');
  const mks = await rows('gmc_mk_members', 'select=missionary_parents,name&order=id.asc');
  const groups = new Map<string, string[]>();
  for (const m of members) { const k = `${m.branch || ''}||${m.unit_name || ''}`; if (!groups.has(k)) groups.set(k, []); groups.get(k)!.push(m.name); }
  const records: any[] = []; let n = 0;
  for (const names of groups.values()) { const id = 'F' + String(++n).padStart(3, '0'); [...new Set(names)].forEach((name, i) => records.push({ familyId: id, name, relationship: i ? '배우자' : '본인', isHead: i === 0 })); }
  const byName = new Map(records.map(x => [x.name, x.familyId]));
  for (const mk of mks) { const parents = safe(mk.missionary_parents).split(/[·ㆍ,/、&＋+및]+/).map(x => x.trim()).filter(Boolean); const id = parents.map(p => byName.get(p)).find(Boolean); if (id && mk.name && !byName.has(mk.name)) { records.push({ familyId: id, name: mk.name, relationship: '자녀', isHead: false }); byName.set(mk.name, id); } }
  await saveFamilies(records);
  return { families: new Set(records.map(x => x.familyId)).size, members: records.length, unassigned: members.filter((m: any) => !byName.has(m.name)).map((m: any) => m.name) };
}

function validateBackup(value: any) {
  if (!value || value.format !== 'GMC-Mission-Archive-Supabase-Backup' || value.version !== 2 || !value.tables || typeof value.tables !== 'object') throw new Error('GMC Supabase 백업 파일이 아니거나 버전이 맞지 않습니다.');
  let total = 0;
  for (const table of [...new Set(BACKUP_TABLES)]) {
    const data = value.tables[table];
    if (!Array.isArray(data) || data.length > 200000 || data.some((row: any) => !row || typeof row !== 'object' || Array.isArray(row))) throw new Error(`백업 테이블 형식이 올바르지 않습니다: ${table}`);
    total += data.length;
  }
  if (total > 500000) throw new Error('백업 데이터 행 수가 너무 많습니다.');
  if (!value.tables.gmc_app_users.some((u: any) => u.role === '관리자' && u.status === '활성' && u.id && u.username && u.password_hash && u.password_salt)) throw new Error('활성 관리자 계정이 없는 백업은 복원할 수 없습니다.');
  return value;
}

async function repairFamilyGroups() {
  const records = await familyRecords();
  if (!records.length) throw new Error('가족관리 데이터가 없습니다. 먼저 가족 자동 등록을 진행하세요.');
  const [members, mks] = await Promise.all([
    rows('gmc_members', 'select=name'),
    rows('gmc_mk_members', 'select=missionary_parents,name'),
  ]);
  const roster = new Set(members.map((x: any) => safe(x.name).trim()).filter(Boolean));
  const splitParent = (v: unknown) => safe(v).split(/[·ㆍ,/、&＋+및]+/).map(x => x.trim()).filter(Boolean);
  const byName = new Map(records.map((x: any) => [x.name, x]));
  const pairs = new Map<string, string[]>();
  for (const mk of mks) {
    const pair = splitParent(mk.missionary_parents).filter(n => roster.has(n));
    if (pair.length === 2) pairs.set([...pair].sort().join('||'), pair);
  }
  const parent = new Map(records.map((x: any) => [x.familyId, x.familyId]));
  const find = (x: string): string => {
    let p = parent.get(x) || x;
    while (p !== parent.get(p)) p = parent.get(p) || p;
    let q = x;
    while (parent.has(q) && parent.get(q) !== p) { const n = parent.get(q)!; parent.set(q, p); q = n; }
    return p;
  };
  let merged = 0, added = 0;
  for (const pair of pairs.values()) {
    const a: any = byName.get(pair[0]), b: any = byName.get(pair[1]);
    if (a && b) {
      const fa = find(a.familyId), fb = find(b.familyId);
      if (fa !== fb) { parent.set(fb, fa); merged++; }
    } else if (a && !b) {
      const item = { familyId: find(a.familyId), name: pair[1], relationship: '배우자', isHead: false };
      records.push(item); byName.set(pair[1], item); added++;
    } else if (b && !a) {
      const item = { familyId: find(b.familyId), name: pair[0], relationship: '배우자', isHead: false };
      records.push(item); byName.set(pair[0], item); added++;
    }
  }
  const buckets = new Map<string, any[]>();
  for (const item of records) { const id = find(item.familyId); if (!buckets.has(id)) buckets.set(id, []); buckets.get(id)!.push(item); }
  const output: any[] = [];
  for (const group of buckets.values()) {
    const id = find(group[0].familyId);
    const unique = new Map<string, any>();
    for (const item of group) {
      const old = unique.get(item.name);
      if (!old) unique.set(item.name, { ...item });
      else { old.isHead = old.isHead || item.isHead; if (item.relationship === '자녀') old.relationship = '자녀'; }
    }
    const family = [...unique.values()];
    const head = family.find(x => x.isHead) || family.find(x => x.relationship === '본인') || family[0];
    for (const item of family) output.push({ ...item, familyId: id, isHead: item.name === head.name, relationship: item.name === head.name ? '본인' : (item.relationship === '자녀' ? '자녀' : '배우자') });
  }
  await saveFamilies(output);
  return { merged, added, families: buckets.size, members: output.length };
}

async function api(action: string, args: any[], context: { clientIp?: string } = {}) {
  switch (action) {
    case 'login': {
      const username = safe(args[0]).trim().toLowerCase();
      const rateKey = await digest(`${username}|${safe(context.clientIp) || 'unknown'}`);
      const result = await rpc('gmc_login', { p_username: username, p_password: safe(args[1]), p_identifier_hash: rateKey });
      if (!result?.ok) {
        const retryAfter = Number(result?.retryAfter || 0);
        return { ok: false, message: retryAfter > 0 ? `로그인 시도가 너무 많습니다. ${Math.ceil(retryAfter / 60)}분 후 다시 시도해주세요.` : '아이디 또는 비밀번호가 올바르지 않습니다.' };
      }
      const u = result.user;
      return { ok: true, token: await makeSession(u), user: userPublic(u) };
    }
    case 'requestPasswordRecovery': {
      const username = safe(args[0]).trim();
      const email = safe(args[1]).trim().toLowerCase();
      const generic = { ok: true, message: '입력한 정보가 계정과 일치하면 비밀번호 재설정 메일을 보냈습니다.' };
      if (!username || !validEmail(email)) return generic;
      const rateKey = await digest(`recovery:${context.clientIp || 'unknown'}:${username.toLowerCase()}`);
      if (Number(await rpc('gmc_login_rate_status', { p_identifier_hash: rateKey }) || 0) > 0) return generic;
      await rpc('gmc_login_rate_failure', { p_identifier_hash: rateKey });
      const u = await one('gmc_app_users', `username=ilike.${encodeURIComponent(username)}&status=eq.%ED%99%9C%EC%84%B1&select=id,email`);
      if (!u || safe(u.email).trim().toLowerCase() !== email) return generic;

      const created = await authRequest('admin/users', {
        method: 'POST',
        body: JSON.stringify({ email, password: `${crypto.randomUUID()}A1!`, email_confirm: true, user_metadata: { gmc_user_id: u.id } })
      });
      if (!created.ok && created.status !== 422) console.error('Recovery auth user creation failed', created.status);
      const sent = await authRequest(`recover?redirect_to=${encodeURIComponent(RECOVERY_REDIRECT)}`, {
        method: 'POST', body: JSON.stringify({ email })
      });
      if (!sent.ok) console.error('Recovery email request failed', sent.status);
      return generic;
    }
    case 'completePasswordRecovery': {
      const accessToken = safe(args[0]); const next = safe(args[1]); validatePassword(next);
      if (!accessToken || accessToken.length > 4096) throw new Error('비밀번호 재설정 링크가 올바르지 않습니다.');
      const verified = await authRequest('user', { headers: { authorization: `Bearer ${accessToken}` } });
      const email = safe(verified.data?.email).trim().toLowerCase();
      if (!verified.ok || !validEmail(email)) throw new Error('비밀번호 재설정 링크가 만료되었거나 올바르지 않습니다.');
      const u = await one('gmc_app_users', `email=ilike.${encodeURIComponent(email)}&status=eq.%ED%99%9C%EC%84%B1&select=id`);
      if (!u) throw new Error('비밀번호를 변경할 계정을 확인할 수 없습니다.');
      const salt = crypto.randomUUID().replace(/-/g, ''); const hash = await digest(salt + next);
      await rpc('gmc_complete_password_recovery', { p_user_id: u.id, p_token_hash: await digest(accessToken), p_password_salt: salt, p_password_hash: hash });
      await authRequest('logout?scope=global', { method: 'POST', headers: { authorization: `Bearer ${accessToken}` } });
      return { ok: true };
    }
    case 'logout': return { ok: true };
    case 'me': { const s = await session(args[0]); return { ok: true, user: userPublic(s.user) }; }
    case 'changePassword': {
      const s = await session(args[0]); const oldPassword = args.length >= 3 ? args[1] : ''; const next = args.length >= 3 ? args[2] : args[1]; validatePassword(next);
      if (!s.user.first_login && !eq(await digest(s.user.password_salt + safe(oldPassword)), s.user.password_hash)) throw new Error('현재 비밀번호가 올바르지 않습니다.');
      const recoveryEmail = safe(args[3]).trim().toLowerCase();
      if (s.user.first_login && !validEmail(recoveryEmail)) throw new Error('비밀번호 찾기에 사용할 올바른 이메일 주소를 입력해 주세요.');
      if (s.user.first_login) await ensureUniqueEmail(recoveryEmail, s.uid);
      const salt = crypto.randomUUID().replace(/-/g, ''); const hash = await digest(salt + safe(next));
      const changes: any = { password_salt: salt, password_hash: hash, first_login: false };
      if (s.user.first_login) changes.email = recoveryEmail;
      await update('gmc_app_users', `id=eq.${encodeURIComponent(s.uid)}`, changes); return { ok: true };
    }
    case 'categories': { await session(args[0]); const c = await rows('gmc_categories', 'enabled=eq.true&select=name&order=name.asc'); return { ok: true, categories: c.map((x: any) => x.name) }; }
    case 'homeData': { const s = await session(args[0]); const data = await rpc('gmc_home_data', { p_user_id: s.uid }); const materials = Array.isArray(data?.materials) ? data.materials.map(material) : []; return { ok: true, categories: data?.categories || [], materials, favoriteIds: materials.filter((x: any) => x.favorite).map((x: any) => x.id) }; }
    case 'listMaterials': {
      const s = await session(args[0]); const f = args[1] || {}; let data = await rows('gmc_materials', 'status=eq.%EA%B3%B5%EA%B0%9C&select=*&order=registered_at.desc');
      const q = safe(f.q).toLowerCase(), cat = safe(f.category); if (q) data = data.filter((r: any) => [r.title,r.description,r.author,r.file_name].some(v => safe(v).toLowerCase().includes(q))); if (cat) data = data.filter((r: any) => safe(r.category).includes(cat));
      const fav = await rows('gmc_favorites', `user_id=eq.${encodeURIComponent(s.uid)}&select=material_id`); const fs = new Set(fav.map((x: any) => x.material_id));
      return { ok: true, materials: data.map((x: any) => ({ ...material(x), favorite: fs.has(x.id) })) };
    }
    case 'getMaterial': {
      const s = await session(args[0]);
      const viewEventId = `R-${Date.now()}-${crypto.randomUUID()}`;
      const r = await rpc('gmc_open_material', { p_user_id: s.uid, p_material_id: safe(args[1]), p_view_id: viewEventId, p_viewed_at: nowText() });
      return { ok: true, material: material(r) };
    }
    case 'listRecentViews': { const s = await session(args[0]); const data = await rpc('gmc_saved_materials', { p_user_id: s.uid, p_kind: 'recent' }); return { ok: true, materials: (Array.isArray(data) ? data : []).map(material) }; }
    case 'listFavorites': { const s = await session(args[0]); const data = await rpc('gmc_saved_materials', { p_user_id: s.uid, p_kind: 'favorite' }); const materials = (Array.isArray(data) ? data : []).map(material); return { ok: true, materials, ids: materials.map((x: any) => x.id) }; }
    case 'addFavorite': { const s = await session(args[0]); const id = safe(args[1]); if (!await one('gmc_favorites', `user_id=eq.${encodeURIComponent(s.uid)}&material_id=eq.${encodeURIComponent(id)}&select=id`)) await insert('gmc_favorites', { id: await nextId('gmc_favorites','id','F'), user_id: s.uid, material_id: id, created_at_text: nowText(), source_data: {} }); return { ok: true }; }
    case 'removeFavorite': { const s = await session(args[0]); await remove('gmc_favorites', `user_id=eq.${encodeURIComponent(s.uid)}&material_id=eq.${encodeURIComponent(args[1])}`); return { ok: true }; }
    case 'listComments': { const s = await session(args[0]); const materialId=safe(args[1]); const m=await one('gmc_materials',`id=eq.${encodeURIComponent(materialId)}&select=id,status`); if(!m||(s.role!=='관리자'&&m.status!=='공개'))throw new Error('자료를 찾을 수 없습니다.'); const data = await rows('gmc_comments', `material_id=eq.${encodeURIComponent(materialId)}&select=*&order=id.desc`); return { ok: true, comments: data.map((x: any) => { const reveal=s.role==='관리자'||String(x.author_id)===String(s.uid); return { id: x.id, materialId: x.material_id, userId: reveal?x.author_id:null, author: reveal?x.author_name:'회원', text: x.body, createdAt: x.created_at_text, updatedAt: x.updated_at_text }; }) }; }
    case 'addComment': { const s = await session(args[0]); const materialId = safe(args[1]), text = safe(args[2]).trim(); if (!materialId || !text) throw new Error('댓글 내용을 입력하세요.'); if (text.length > 2000) throw new Error('댓글은 2,000자 이하로 입력하세요.'); const m = await one('gmc_materials', `id=eq.${encodeURIComponent(materialId)}&status=eq.%EA%B3%B5%EA%B0%9C&select=id`); if (!m) throw new Error('자료를 찾을 수 없습니다.'); const id = await nextId('gmc_comments','id','C'), createdAt = nowText(); await insert('gmc_comments', { id, material_id: materialId, author_id: s.uid, author_name: s.user.name, body: text, created_at_text: createdAt, updated_at_text: '', source_data: {} }); return { ok: true, comment: { id, materialId, userId: s.uid, author: s.user.name, text, createdAt, updatedAt: '' } }; }
    case 'updateComment': { const s = await session(args[0]); const text = safe(args[2]).trim(); if (!text) throw new Error('댓글 내용을 입력하세요.'); if (text.length > 2000) throw new Error('댓글은 2,000자 이하로 입력하세요.'); const c = await one('gmc_comments', `id=eq.${encodeURIComponent(args[1])}&select=*`); if (!c || c.author_id !== s.uid) throw new Error('본인이 작성한 댓글만 수정할 수 있습니다.'); const updatedAt = nowText(); await update('gmc_comments', `id=eq.${encodeURIComponent(c.id)}`, { body: text, updated_at_text: updatedAt }); return { ok: true, comment: { id: c.id, text, updatedAt } }; }
    case 'deleteComment': { const s = await session(args[0]); const c = await one('gmc_comments', `id=eq.${encodeURIComponent(args[1])}&select=*`); if (!c || (c.author_id !== s.uid && s.role !== '관리자')) throw new Error('권한이 없습니다.'); await remove('gmc_comments', `id=eq.${encodeURIComponent(c.id)}`); return { ok: true }; }
    case 'finalizeUpload': { const s = await admin(args[0]); const d = args[1] || {}; if (!d.title || !d.driveId) throw new Error('자료 제목과 링크를 입력하세요.'); const id = await nextId('gmc_materials','id','D'); await insert('gmc_materials', { id, title: safe(d.title), description: safe(d.description), category: safe(d.category), language: safe(d.language), author: safe(d.author), publication_year: safe(d.year), drive_file_id: safe(d.driveId), file_name: safe(d.fileName), material_type: safe(d.fileType), registered_at: nowText(), registered_by: s.uid, status: '공개', updated_at_text: nowText(), view_count: 0, source_data: {} }); return { ok: true, id }; }
    case 'updateMaterial': { await admin(args[0]); const d = args[2] || {}; await update('gmc_materials', `id=eq.${encodeURIComponent(args[1])}`, { title: safe(d.title), description: safe(d.description), category: safe(d.category), language: safe(d.language), author: safe(d.author), publication_year: safe(d.year), material_type: safe(d.fileType), status: d.status === '비공개' ? '비공개' : '공개', updated_at_text: nowText() }); return { ok: true }; }
    case 'deleteMaterial': { await admin(args[0]); await update('gmc_materials', `id=eq.${encodeURIComponent(args[1])}`, { status: '삭제', updated_at_text: nowText() }); return { ok: true }; }
    case 'adminMaterials': { await admin(args[0]); const data = await rows('gmc_materials', 'status=neq.%EC%82%AD%EC%A0%9C&select=*&order=registered_at.desc'); return { ok: true, materials: data.map(material) }; }
    case 'createUser': { await admin(args[0]); const d = args[1] || {}; validatePassword(d.initialPassword); if (!d.name || !d.username || !d.role) throw new Error('필수 정보를 확인하세요.'); if (await one('gmc_app_users', `username=ilike.${encodeURIComponent(d.username)}&select=id`)) throw new Error('이미 존재하는 아이디입니다.'); const email = safe(d.email).trim().toLowerCase(); if (email && !validEmail(email)) throw new Error('올바른 이메일 주소를 입력해 주세요.'); await ensureUniqueEmail(email); const salt = crypto.randomUUID().replace(/-/g,''); const id = await nextId('gmc_app_users','id','M'); await insert('gmc_app_users', { id, name: safe(d.name), username: safe(d.username), email, phone: safe(d.phone), branch: safe(d.branch), role: safe(d.role), password_hash: await digest(salt + d.initialPassword), password_salt: salt, first_login: true, status: '활성', registered_at: nowText(), source_data: {} }); return { ok: true, id }; }
    case 'listUsers': { await admin(args[0]); const data = await rows('gmc_app_users', 'select=*&order=id.asc'); return { ok: true, users: data.map((u: any) => ({ ...userPublic(u), phone: u.phone || '', status: u.status, created: u.registered_at, lastLogin: u.last_login_at })) }; }
    case 'loginHistory': { await admin(args[0]); const data = await rows('gmc_login_history', 'select=*&order=id.desc&limit=200'); return { ok: true, history: data.map((r: any) => ({ id: r.source_id || String(r.id), userId: r.user_id, name: r.name, username: r.username, role: r.role, branch: r.branch, loginAt: r.logged_in_at_text })) }; }
    case 'updateUser': { const s = await admin(args[0]); const d = args[1] || {}; const u = await findUserById(d.id); if (!u) throw new Error('회원이 없습니다.'); if (d.id === s.uid && d.status === '비활성') throw new Error('현재 로그인한 관리자 계정은 비활성화할 수 없습니다.'); const email = safe(d.email ?? u.email).trim().toLowerCase(); if (email && !validEmail(email)) throw new Error('올바른 이메일 주소를 입력해 주세요.'); await ensureUniqueEmail(email, d.id); await update('gmc_app_users', `id=eq.${encodeURIComponent(d.id)}`, { name: d.name ?? u.name, username: d.username ?? u.username, email, phone: d.phone ?? u.phone, branch: d.branch ?? u.branch, role: d.role ?? u.role, status: d.status === '비활성' ? '비활성' : '활성' }); return { ok: true }; }
    case 'resetUserPassword': { await admin(args[0]); validatePassword(args[2]); const salt = crypto.randomUUID().replace(/-/g,''); await update('gmc_app_users', `id=eq.${encodeURIComponent(args[1])}`, { password_salt: salt, password_hash: await digest(salt + args[2]), first_login: true }); return { ok: true }; }
    case 'dashboard': { await admin(args[0]); const us = await rows('gmc_app_users','select=status'); const ms = await rows('gmc_materials','select=status,view_count'); return { ok: true, stats: { users: us.length, activeUsers: us.filter((x:any)=>x.status==='활성').length, materials: ms.filter((x:any)=>x.status==='공개').length, views: ms.reduce((a:number,x:any)=>a+Number(x.view_count||0),0) } }; }
    case 'backupStatus': { await admin(args[0]); const names: any = { '회원':'gmc_app_users','자료':'gmc_materials','즐겨찾기':'gmc_favorites','댓글':'gmc_comments','최근본자료':'gmc_recent_views','로그인이력':'gmc_login_history' }; const counts: any = {}; for (const [k,t] of Object.entries(names)) counts[k] = (await rows(t as string,'select=*&limit=10000')).length; return { ok: true, counts }; }
    case 'exportBackup': { await admin(args[0]); const data: any = {}; for (const t of [...new Set(BACKUP_TABLES)]) data[t] = await rows(t,'select=*&limit=10000'); return { ok: true, backup: { format:'GMC-Mission-Archive-Supabase-Backup', version:2, createdAt:nowText(), tables:data } }; }
    case 'restoreBackup': { await admin(args[0]); const backup = validateBackup(args[1]); await rpc('gmc_restore_backup', { p_backup: backup }); return { ok: true, message: 'Supabase 백업 데이터를 안전하게 복원했습니다.' }; }
    case 'opsListTabs': { await admin(args[0]); return { ok: true, tabs: OPS_NAMES.map(name => ({ name, exists: true, hidden: false })), serviceAccountEmail: '' }; }
    case 'opsDashboardData': { await admin(args[0]); const sections = []; for (const name of OPS_NAMES) sections.push(opsSection(name, await opsRows(name))); return { ok: true, sections }; }
    case 'opsListRows': { await admin(args[0]); const name = safe(args[1]), x = await opsRows(name); return { ok: true, ...opsSection(name,x), matrix: [x.headers,...x.records.map((r:any)=>r.values)], readOnly:false }; }
    case 'opsSetHeaders': { await admin(args[0]); throw new Error('Supabase에서는 열 구조가 고정되어 있습니다.'); }
    case 'opsCreateRow': {
      await admin(args[0]);
      const name = safe(args[1]), x = await opsRows(name), c = x.config;
      const values = Array.isArray(args[2]) ? args[2] : [];
      const payload: Record<string, unknown> = { source_data: {} };
      if (SOURCE_ROW_KEY_TABLES.has(c.table)) payload.source_row_key = `supabase:${name}:${crypto.randomUUID()}`;
      c.columns.forEach((k,i)=>{
        if(i<values.length||!['reservation_type','usage_mode','event_time'].includes(k)) payload[k]=coerce(c,k,values[i]??'');
      });
      if (c.key === 'management_number' && !payload.management_number) payload.management_number = `INV-${Date.now()}`;
      if (c.key === 'branch' && !payload.branch) throw new Error('지부명을 입력하세요.');
      if (c.key === 'id' && c.table === 'gmc_payment_requests' && !payload.id) payload.id = `P${Date.now()}`;
      const rows = await insert(c.table,payload);
      if (c.table === 'gmc_events') {
        const saved = rows?.[0];
        return { ok: true, googleCalendar: saved?.id != null ? await syncCalendarEvent('created', saved) : 'failed' };
      }
      return { ok: true };
    }
    case 'opsUpdateRow': {
      await admin(args[0]);
      const name = safe(args[1]), x = await opsRows(name);
      const rec = name === '행사관리' && args[4] != null
        ? x.records.find((row: any) => String(row.key) === args[4])
        : x.records[Number(args[2]) - 2];
      if (!rec) throw new Error('수정할 행을 찾지 못했습니다.');
      const values = Array.isArray(args[3]) ? args[3] : [], payload: Record<string, unknown> = {};
      x.config.columns.forEach((k,i)=>{
        if (i < values.length || !['reservation_type','usage_mode','event_time'].includes(k)) payload[k] = coerce(x.config,k,values[i]??'');
      });
      const saved = await update(x.config.table,`${x.config.key}=eq.${encodeURIComponent(rec.key)}`,payload);
      if (name === '행사관리') {
        if (!saved?.[0]) throw new Error('수정할 행을 찾지 못했습니다.');
        return { ok: true, googleCalendar: await syncCalendarEvent('updated', saved[0]) };
      }
      return { ok: true };
    }
    case 'opsDeleteRow': { await admin(args[0]); const name=safe(args[1]),x=await opsRows(name),rec=name==='행사관리'&&args[3]!=null?x.records.find((row:any)=>String(row.key)===args[3]):x.records[Number(args[2])-2]; if(!rec)throw new Error('삭제할 행을 찾지 못했습니다.'); if(name==='회원명단'){const family=await rows('gmc_families',`member_name=eq.${encodeURIComponent(rec.values[3])}&select=family_id`);if(family.length){const ids=family.map((f:any)=>f.family_id);const mv=await rows('gmc_unit_movements','select=family_id');if(mv.some((m:any)=>ids.includes(m.family_id)))throw new Error('이 회원의 가족 이력이 연결되어 있어 삭제할 수 없습니다.');}} 
      const googleCalendar = name === '행사관리' ? await syncCalendarEvent('deleted', { id: rec.key }) : undefined;
      if (googleCalendar === 'failed') throw new Error('구글 캘린더에서 삭제를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.');
      await remove(x.config.table,`${x.config.key}=eq.${encodeURIComponent(rec.key)}`); return {ok:true, googleCalendar}; }
    case 'hrGetFamilies': { await admin(args[0]); return {ok:true,records:await familyRecords()}; }
    case 'hrSaveFamilies': { await admin(args[0]); await saveFamilies(Array.isArray(args[1])?args[1]:[]); return {ok:true,count:(args[1]||[]).length}; }
    case 'hrAutoBuildFamilies': { await admin(args[0]); return {ok:true,...await autoFamilies()}; }
    case 'hrRepairFamilyGroups': { await admin(args[0]); return {ok:true,...await repairFamilyGroups()}; }
    case 'hrGetOverview': { await admin(args[0]); const m=await opsRows('회원명단'),mk=await opsRows('MK 명단'),co=await opsRows('운영위원회'); return {ok:true,members:opsSection('회원명단',m),mk:opsSection('MK 명단',mk),committee:opsSection('운영위원회',co),families:await familyRecords()}; }
    case 'memberHistoryGet': {
      await admin(args[0]);
      const id = safe(args[1]);
      if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) throw new Error('올바른 회원 정보가 아닙니다.');
      const member = await one('gmc_members', `id=eq.${encodeURIComponent(id)}&select=id,source_data`);
      if (!member) throw new Error('회원을 찾을 수 없습니다.');
      return { ok: true, history: member.source_data?.mission_history || null };
    }
    case 'unitMovementGet': { await admin(args[0]); const data=await rows('gmc_unit_movements',`family_id=eq.${encodeURIComponent(args[1])}&select=*&order=id.asc`); return {ok:true,records:data.map((x:any)=>({id:x.id,type:x.movement_type,startDate:x.start_date_text,endDate:x.end_date_text,returnDate:x.departure_date_text,backDate:x.return_date_text,purpose:x.purpose,note:x.notes}))}; }
    case 'unitMovementSave': { await admin(args[0]); const id=safe(args[1]),records=Array.isArray(args[2])?args[2]:[]; const old=await rows('gmc_unit_movements',`family_id=eq.${encodeURIComponent(id)}&select=id`); if(old.length&&!records.length)throw new Error('기존 이력 전체를 빈 목록으로 삭제할 수 없습니다.'); await remove('gmc_unit_movements',`family_id=eq.${encodeURIComponent(id)}`); if(records.length)await insert('gmc_unit_movements',records.map((x:any)=>({id:safe(x.id)||`U${crypto.randomUUID().slice(0,8)}`,family_id:id,movement_type:safe(x.type),start_date_text:safe(x.startDate),end_date_text:safe(x.endDate),departure_date_text:safe(x.returnDate),return_date_text:safe(x.backDate),purpose:safe(x.purpose),notes:safe(x.note),updated_at_text:nowText(),source_data:{}}))); return {ok:true}; }
    case 'orgGetOverview': { await admin(args[0]); const sections=[]; for(const n of ['운영위원회','지부현황','회원명단','MK 명단'])sections.push(opsSection(n,await opsRows(n))); const movements=(await rows('gmc_unit_movements','select=*&order=id.asc')).map((x:any)=>({id:x.id,familyId:x.family_id,type:x.movement_type,startDate:x.start_date_text,endDate:x.end_date_text,returnDate:x.departure_date_text,backDate:x.return_date_text,purpose:x.purpose,note:x.notes})); return {ok:true,sections,families:await familyRecords(),movements}; }
    default: throw new Error('지원하지 않는 요청입니다.');
  }
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (!API_URL || !API_KEY) return json({ ok:false, message:'Supabase Edge Function 환경을 초기화하지 못했습니다.' },500);
  const url = new URL(request.url);
  if (request.method === 'GET' && (url.pathname.endsWith('/health') || url.searchParams.get('health') === '1')) return json({ok:true,service:'gmc-supabase-edge',version:'v1'});
  if (request.method === 'GET' && url.pathname.includes('/download/')) {
    const id = decodeURIComponent(url.pathname.split('/download/')[1] || '');
    try { await session(url.searchParams.get('token')); const r=await one('gmc_materials',`id=eq.${encodeURIComponent(id)}&status=eq.%EA%B3%B5%EA%B0%9C&select=drive_file_id`); if(!r)throw new Error('자료를 찾을 수 없습니다.'); return Response.redirect(safe(r.drive_file_id),302); } catch(e) { return new Response(safe((e as Error).message),{status:401,headers:cors}); }
  }
  if (request.method !== 'POST') return json({ok:false,message:'POST only'},405);
  try { const body=await request.json(); return json(await api(safe(body.action),Array.isArray(body.args)?body.args:[],{ clientIp: safe(request.headers.get('x-gmc-client-ip') || request.headers.get('x-forwarded-for')).split(',')[0].trim() })); }
  catch(e){ return json({ok:false,message:safe((e as Error)?.message||e)},400); }
});

