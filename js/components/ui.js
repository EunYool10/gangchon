// 여러 화면이 함께 쓰는 조각
import { $, esc, toast, copy } from '../lib/dom.js';
import { PHOTOS, src } from '../data/photos.js';

export const MENU = [
  ['', 'HOME', '처음 화면'],
  ['story', '강촌 이야기', '물가 마을과 옛 기차역의 지난 시간'],
  ['places', '관광 명소', '아홉 곳의 사진과 이용 안내'],
  ['map', '관광 지도', '위치, 편의시설, 관광지 탐험'],
  ['play', '체험하기', '레일바이크, 취향 테스트, 엽서, 퀴즈, AR'],
  ['trip', '나만의 여행', '코스 만들기와 추천 코스'],
  ['stamp', '스탬프 투어', '다녀온 곳에 도장 찍기'],
  ['info', '여행 정보', '오는 길, 요금과 시간, 계절']
];

/* 역명판 모양 제목. 아래 띠에 앞뒤 메뉴를 적습니다. */
export function sign(title, key, lead = '') {
  const i = MENU.findIndex((m) => m[0] === key);
  const link = (m, side) => m ? `<a${side > 0 ? ' class="next"' : ''} href="#/${m[0]}">${side < 0 ? '<span aria-hidden="true">◀︎</span>' : ''}${m[1]}${side > 0 ? '<span aria-hidden="true">▶︎</span>' : ''}</a>` : '';
  return `<header class="page-top wrap">
    <div class="sign"><h1 tabindex="-1">${esc(title)}</h1>
      <nav class="sign-band" aria-label="앞뒤 메뉴">${i > 0 ? link(MENU[i - 1], -1) : ''}${i >= 0 ? link(MENU[i + 1], 1) : ''}</nav></div>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
  </header>`;
}

/* 사진. group: 크게 볼 때 앞뒤로 넘길 묶음 */
export function photo(id, { small = false, cap = true, ratio = '', group = '', eager = false, sizes = '' } = {}) {
  const p = PHOTOS[id];
  const set = p.asis || small ? '' : ` srcset="${src(id, true)} 640w, ${src(id)} ${p.w}w" sizes="${sizes || '(max-width: 760px) 100vw, 640px'}"`;
  return `<figure><div class="ph${p.asis ? ' asis' : ''}"${ratio ? ` style="aspect-ratio:${ratio}"` : ''}>
    <button type="button" data-photo="${id}" data-group="${group || id}" aria-label="${esc(p.cap)} 크게 보기"><img src="${src(id, small)}"${set} width="${p.w}" height="${p.h}" alt="${esc(p.alt)}"${eager ? '' : ' loading="lazy"'} decoding="async"></button></div>
    ${cap ? `<figcaption>${esc(p.cap)}</figcaption>` : ''}</figure>`;
}
// 눌러서 크게 보지 않는 사진(링크 안에 넣을 때)
export function thumb(id, { small = true, alt = '' } = {}) {
  const p = PHOTOS[id];
  return `<span class="ph${p.asis ? ' asis' : ''}"><img src="${src(id, small)}" width="${p.w}" height="${p.h}" alt="${esc(alt)}" loading="lazy" decoding="async"></span>`;
}

/* 이용 안내 표의 한 칸 */
export function cell(v) {
  if (typeof v === 'string') return esc(v);
  if (v.tel) return `<a href="tel:${v.tel.replace(/-/g, '')}">${v.tel}</a>`;
  return `<a href="${v.url}" target="_blank" rel="noopener">${esc(v.text)}</a>`;
}
export const infoTable = (rows) => `<table class="info"><caption>이용 안내</caption><tbody>${rows.map(([k, v, more]) => `<tr><th scope="row">${k}</th><td>${cell(v)}${more ? `<small>${esc(more)}</small>` : ''}</td></tr>`).join('')}</tbody></table>`;

/* 앞으로 갈 지도 링크 */
export const kakaoTo = (o) => `https://map.kakao.com/link/to/${encodeURIComponent(o.name)},${o.lat},${o.lng}`;
export const kakaoBy = (how, a, b) => `https://map.kakao.com/link/by/${how}/${encodeURIComponent(a.name)},${a.lat},${a.lng}/${encodeURIComponent(b.name)},${b.lat},${b.lng}`;

/* ── 대화상자 ── */
const root = document.documentElement;
export function openDialog(d) { d.showModal(); root.classList.add('lock'); }
export function initDialogs() {
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('close', () => root.classList.remove('lock'));
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  });

  /* 사진 크게 보기 */
  const v = $('#viewer'), img = $('#viewer-img');
  let list = [], at = 0;
  const show = () => {
    const p = PHOTOS[list[at]];
    img.src = src(list[at]); img.alt = p.alt;
    $('#viewer-cap').textContent = p.cap;
    $('#viewer-by').innerHTML = `${p.lic.startsWith('공공누리') ? '제공' : '촬영'} ${esc(p.by)} · ${esc(p.lic)} · <a href="${p.url}" target="_blank" rel="noopener">원본 보기</a>`;
    $('#viewer-no').textContent = list.length > 1 ? `${at + 1} / ${list.length}` : '';
    $('.viewer-nav').hidden = list.length < 2;
  };
  const move = (n) => { if (list.length > 1) { at = (at + n + list.length) % list.length; show(); } };
  $('#viewer-prev').addEventListener('click', () => move(-1));
  $('#viewer-next').addEventListener('click', () => move(1));
  v.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); });
  let x0 = null;
  $('.viewer-stage').addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  $('.viewer-stage').addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) move(e.clientX < x0 ? 1 : -1); x0 = null; });
  img.addEventListener('dragstart', (e) => e.preventDefault());
  img.addEventListener('error', () => { $('#viewer-cap').textContent = '사진을 불러오지 못했어요.'; });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]');
    if (!b) return;
    list = [...new Set([...document.querySelectorAll(`[data-group="${b.dataset.group}"]`)].map((x) => x.dataset.photo))];
    at = list.indexOf(b.dataset.photo);
    show(); openDialog(v);
  });

  /* 만든 사람 링크: 이동할지 먼저 묻기 */
  const leave = $('#leave');
  let to = '';
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-leave]');
    if (!a) return;
    e.preventDefault();
    to = a.href;
    $('#leave-url').textContent = to.replace(/^https?:\/\//, '').replace(/\/$/, '');
    openDialog(leave);
  });
  $('#leave-go').addEventListener('click', () => { leave.close(); window.open(to, '_blank', 'noopener'); });

  $('#copy-url').addEventListener('click', async () => {
    toast(await copy(location.href) ? '지금 보는 화면의 주소를 복사했어요.' : '주소를 복사하지 못했어요.');
  });
}

/* ── 레일바이크 출발 안내판 ── */
const DEPS = ['09:00', '10:00', '11:00', '12:00', '13:30', '14:30', '15:30', '16:30', '17:30'];
const toMin = (t) => t.slice(0, 2) * 60 + +t.slice(3);
function seoul() {
  const p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', hourCycle: 'h23', month: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date()).forEach((x) => { p[x.type] = x.value; });
  return { month: +p.month, weekend: p.weekday === 'Sat' || p.weekday === 'Sun', min: (p.hour % 24) * 60 + +p.minute, hm: p.hour + ':' + p.minute };
}
export function board() {
  const now = seoul();
  const list = now.month >= 5 && now.month <= 10 && now.weekend ? [...DEPS, '18:30'] : DEPS;
  let next = list.filter((t) => toMin(t) > now.min).slice(0, 3);
  const over = !next.length;
  if (over) next = DEPS.slice(0, 3);
  const left = (t) => { const d = toMin(t) - now.min, h = Math.floor(d / 60); return (h ? h + '시간 ' : '') + (d % 60 ? d % 60 + '분 ' : '') + '뒤'; };
  return `<div class="board-head"><b>레일바이크 출발</b><span>${over ? '오늘 출발 끝 · 내일 시간표' : '지금 ' + now.hm}</span></div>
    <ol>${next.map((t, i) => `<li${i ? '' : ' class="first"'}><b>${t}</b><span>김유정역 → 옛 강촌역</span><i>${over ? '' : left(t)}</i></li>`).join('')}</ol>`;
}
// el 안의 안내판을 30초마다 새로 씁니다. 멈추는 함수를 돌려줍니다.
export function runBoard(el) {
  if (!el) return () => {};
  const draw = () => { el.innerHTML = board(); };
  draw();
  const t = setInterval(draw, 30000);
  return () => clearInterval(t);
}
export const BOARD_NOTE = '한국 시각과 누리집 시간표로 계산합니다. 공휴일·명절 운행과 그날의 운행 여부는 <a href="https://www.railpark.co.kr/course/gimyujeong/schedule" target="_blank" rel="noopener">강촌레일파크 누리집</a>에 나옵니다.';
