// 코스 계산: 이동 거리와 시간, 주소로 주고받기
import { place, station, PLACES, STATIONS } from '../data/places.js';
import { CAR, FOOT, WALK_IN } from '../data/routes.js';
import { store } from './dom.js';

// 걷는 시간은 안내 자료에 있으면 그대로 씁니다.
// 구곡폭포 매표소→폭포 15분, 구곡폭포 입구→문배마을 40여 분. 폭포→문배마을은 같은 빠르기로 계산
const INNER = { gugok: 15, munbae: 40, deungseon: 7 };
const FALLS_TO_MUNBAE = 26;
export const FAR_WALK = 4000;

export function decode(s) {
  const out = []; let i = 0, la = 0, lo = 0;
  const num = () => { let b, sh = 0, r = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
  while (i < s.length) { la += num(); lo += num(); out.push([la / 1e5, lo / 1e5]); }
  return out;
}
const spot = (id) => place(id) || station(id);
const gateOf = (o) => o.gate || o.node;
const inner = (id) => WALK_IN[id] ? { m: WALK_IN[id][0], min: INNER[id] || 0, line: decode(WALK_IN[id][1]) } : { m: 0, min: 0, line: [] };

function between(a, b, mode) {
  if (a === b) return { m: 0, min: 0, line: [] };
  const T = mode === 'foot' ? FOOT : CAR, r = T[a + '-' + b], back = T[b + '-' + a];
  const [m, min, g] = r || back, line = decode(g);
  return { m, min, line: r ? line : line.reverse() };
}

/* 한 구간. parts: 화면에 적을 이동 방법들 */
export function leg(fromId, toId, mode) {
  const a = spot(fromId), b = spot(toId);
  // 걸어서 다니면 레일바이크로 옛 강촌역까지 이어집니다.
  if (mode === 'foot' && fromId === 'railpark' && (toId === 'oldstation' || toId === 'yuwonji')) {
    const rest = toId === 'yuwonji' ? between('oldstation', 'yuwonji', 'foot') : { m: 0, min: 0, line: [] };
    return { min: rest.min, m: 8500 + rest.m, rail: true, line: rest.line, parts: ['레일바이크와 낭만열차 8.5km (타는 시간은 강촌레일파크에 머무는 시간에 넣음)', ...(rest.m ? ['걷기 ' + rest.m + 'm'] : [])] };
  }
  if ((fromId === 'gimyuStation' && toId === 'railpark') || (fromId === 'railpark' && toId === 'gimyuStation')) {
    return { min: 3, m: 200, line: [[a.lat, a.lng], [b.lat, b.lng]], parts: ['걷기 200m, 3분'] };
  }
  const pair = [fromId, toId].sort().join();
  if (pair === 'gugok,munbae') {
    const line = decode(WALK_IN.gugokMunbae[1]);
    return { min: FALLS_TO_MUNBAE, m: WALK_IN.gugokMunbae[0], line: fromId === 'gugok' ? line : line.reverse(), parts: ['산길 걷기 1.4km, ' + FALLS_TO_MUNBAE + '분쯤'] };
  }
  if (pair === 'deungseon,samak') {
    const line = decode(WALK_IN.deungseonSamak[1]);
    return { min: 0, m: WALK_IN.deungseonSamak[0], line: fromId === 'deungseon' ? line : line.reverse(), parts: ['산길 1.8km (오르내리는 시간은 삼악산에 머무는 시간에 넣음)'] };
  }
  const out = inner(fromId), come = inner(toId);
  let mid = between(gateOf(a), gateOf(b), mode);
  const near = mode === 'car' && mid.m && mid.m < 600;   // 가까우면 차를 타지 않고 걷습니다
  if (near) mid = between(gateOf(a), gateOf(b), 'foot');
  const walkM = out.m + come.m, walkMin = out.min + come.min, parts = [];
  const km = (m) => m < 1000 ? Math.round(m / 10) * 10 + 'm' : (m / 1000).toFixed(1) + 'km';
  if (mode === 'foot' || near) {
    const climb = fromId === 'samak' || toId === 'samak';
    parts.push('걷기 ' + km(mid.m + walkM) + ', ' + (mid.min + walkMin) + '분쯤' + (climb ? ' (산을 오르내리는 시간은 삼악산에 머무는 시간에 넣음)' : ''));
  } else {
    // 차를 세워 둔 김유정역으로 돌아온 다음 움직입니다.
    if (fromId === 'railpark') parts.push('무료 셔틀버스로 김유정역에 돌아온 뒤 (머무는 시간에 넣음)');
    if (mid.m) parts.push('자동차 ' + km(mid.m) + ', ' + Math.max(1, mid.min) + '분쯤');
    if (toId === 'samak' || fromId === 'samak') parts.push('산길 2.2km (오르내리는 시간은 삼악산에 머무는 시간에 넣음)');
    const w = (out.min ? out.m : 0) + (come.min ? come.m : 0);
    if (w) parts.push('걷기 ' + km(w) + ', ' + walkMin + '분쯤');
  }
  return { min: mid.min + walkMin, m: mid.m + walkM, line: [...[...out.line].reverse(), ...mid.line, ...come.line], parts, tooFar: mode === 'foot' && mid.m > FAR_WALK };
}

/* 코스 전체 */
export function plan(t) {
  const ids = [t.start, ...t.stops.map((s) => s.id), ...(t.end ? [t.end] : [])];
  const legs = [];
  for (let i = 1; i < ids.length; i++) legs.push({ from: ids[i - 1], to: ids[i], ...leg(ids[i - 1], ids[i], t.mode) });
  if (!t.stops.length) return { legs: [], move: 0, stay: 0, min: 0, m: 0 };
  const move = legs.reduce((s, l) => s + l.min, 0), stay = t.stops.reduce((s, x) => s + x.stay, 0);
  return { legs, move, stay, min: move + stay, m: legs.reduce((s, l) => s + l.m, 0) };
}

/* 주소 */
export const toQuery = (t) => {
  const q = new URLSearchParams();
  q.set('s', t.start); if (t.end) q.set('e', t.end); q.set('m', t.mode);
  q.set('c', t.stops.map((s) => s.id + '.' + s.stay).join('-'));
  if (t.name) q.set('n', t.name);
  return q.toString();
};
export const courseQuery = (c) => toQuery({ ...c, stops: c.stops.map((id) => ({ id, stay: place(id).stay })) });
export function fromQuery(q) {
  if (!q.has('c')) return null;
  const ok = (id) => STATIONS.some((s) => s.id === id) ? id : '';
  const seen = new Set();
  const stops = q.get('c').split('-').map((x) => x.split('.')).filter(([id]) => PLACES.some((p) => p.id === id) && !seen.has(id) && seen.add(id))
    .map(([id, n]) => ({ id, stay: Math.min(600, Math.max(10, Math.round(+n / 10) * 10 || place(id).stay)) }));
  return { start: ok(q.get('s')) || 'gangchon', end: q.has('e') ? ok(q.get('e')) : '', mode: q.get('m') === 'foot' ? 'foot' : 'car', name: (q.get('n') || '').slice(0, 20), stops };
}

/* 지금 만들고 있는 코스 */
export const emptyTrip = () => ({ start: 'gangchon', end: 'gangchon', mode: 'car', name: '', stops: [] });
export function myTrip() {
  const t = store.get('trip', null);
  return t && Array.isArray(t.stops) ? { ...emptyTrip(), ...t, stops: t.stops.filter((s) => place(s.id)) } : emptyTrip();
}
export const keepTrip = (t) => store.set('trip', t);
export function addStop(id) {
  const t = myTrip();
  if (t.stops.some((s) => s.id === id)) return false;
  t.stops.push({ id, stay: place(id).stay });
  keepTrip(t);
  return true;
}
