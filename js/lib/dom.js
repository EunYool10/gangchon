// 여러 화면에서 함께 쓰는 작은 도구
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

/* 저장: 저장을 막아 둔 브라우저에서도 멈추지 않게 */
export const store = {
  get(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem('gangchon:' + key)); return v === null ? fallback : v; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('gangchon:' + key, JSON.stringify(value)); return true; } catch { return false; }
  }
};

/* 거리와 시간 */
export function metres(a, b) {
  const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2), y = Math.sin((b.lng - a.lng) * r / 2);
  return 12742000 * Math.asin(Math.sqrt(x * x + Math.cos(a.lat * r) * Math.cos(b.lat * r) * y * y));
}
export const far = (m) => m < 1000 ? Math.round(m / 10) * 10 + 'm' : (m < 10000 ? (m / 1000).toFixed(1) : Math.round(m / 1000)) + 'km';
export const hours = (min) => {
  min = Math.round(min);
  const h = Math.floor(min / 60), m = min % 60;
  return h ? h + '시간' + (m ? ' ' + m + '분' : '') : m + '분';
};
export const today = () => { const d = new Date(); return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate(); };

/* 받침에 맞는 조사: josa('구곡폭포', '을', '를') */
export function josa(word, withEnd, without) {
  const c = word.charCodeAt(word.length - 1);
  return word + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? withEnd : without);
}

/* 화면 아래에 잠깐 나오는 알림 */
let timer = 0;
export function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('on');
  clearTimeout(timer);
  timer = setTimeout(() => t.classList.remove('on'), 2600);
}

export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* 아래 방법으로 한 번 더 */ }
  const ta = document.createElement('textarea');
  ta.value = text; ta.readOnly = true; ta.style.cssText = 'position:fixed;opacity:0';
  document.body.append(ta); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

/* 누른 동안만 확인을 받는 버튼: 두 번 눌러야 실행 */
export function twice(btn, ask, run) {
  const label = btn.textContent;
  let wait = 0;
  btn.addEventListener('click', () => {
    if (!wait) {
      btn.textContent = ask;
      wait = setTimeout(() => { wait = 0; btn.textContent = label; }, 3000);
      return;
    }
    clearTimeout(wait); wait = 0; btn.textContent = label; run();
  });
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 지금 위치 한 번 묻기 */
export function locate(age = 15000) {
  return new Promise((ok, no) => {
    if (!navigator.geolocation) { no(new Error('이 브라우저에서는 위치를 쓸 수 없어요.')); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
      (e) => no(new Error(e.code === 1 ? '위치 사용이 꺼져 있어요. 브라우저 설정에서 위치를 허용하면 쓸 수 있어요.' : '위치를 찾지 못했어요. 잠시 뒤에 다시 눌러 주세요.')),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: age });
  });
}
