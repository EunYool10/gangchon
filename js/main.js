// 화면 바꾸기: 주소의 # 뒤를 보고 알맞은 화면을 불러옵니다.
import { $, $$, calm } from './lib/dom.js';
import { MENU, initDialogs, openDialog } from './components/ui.js';

const TITLE = '강촌, 다시 떠나는 여행';
const PAGES = {
  '': () => import('./pages/home.js'),
  story: () => import('./pages/story.js'),
  places: () => import('./pages/places.js'),
  map: () => import('./pages/map.js'),
  play: () => import('./pages/play.js'),
  trip: () => import('./pages/trip.js'),
  stamp: () => import('./pages/stamp.js'),
  info: () => import('./pages/info.js'),
  credits: () => import('./pages/credits.js')
};
// 예전 주소로 들어와도 알맞은 화면이 열리게
const OLD = { intro: '/', places: '/places', gugok: '/places/gugok', oldstation: '/places/oldstation', railpark: '/places/railpark', deungseon: '/places/deungseon', elysian: '/places/elysian', map: '/map', route: '/info', story: '/story', ideas: '/play/ar', 'idea-ar': '/play/ar' };

const view = $('#view');
const scrolls = new Map();
let current = '', leave = null, clicked = true, turn = 0;

function parse() {
  let h = decodeURI(location.hash).replace(/^#/, '');
  if (h && h[0] !== '/') {
    if (!OLD[h]) { if (current) return null; OLD[h] = '/'; }
    history.replaceState(null, '', '#' + OLD[h]); h = OLD[h];
  }
  const [path, q = ''] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  return { name: parts[0] || '', parts: parts.slice(1), query: new URLSearchParams(q), key: '#' + h };
}

function mark(name) {
  $$('.line-nav a, .tabbar a, .menu-list a').forEach((a) => {
    if (a.getAttribute('href') === '#/' + name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

let watcher = null;
function reveal(el = view) {
  if (!watcher) watcher = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); watcher.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rise:not(.in)', el).forEach((x) => watcher.observe(x));
}

async function show() {
  const to = parse();
  if (!to) return;                       // 본문 건너뛰기 같은 화면 안 링크
  const mine = ++turn, first = !current;
  if (current) scrolls.set(current, scrollY);
  const back = !clicked;
  clicked = false;
  mark(PAGES[to.name] ? to.name : '');
  let page = null;
  const slow = setTimeout(() => { if (mine === turn) view.innerHTML = '<div class="wait"><i></i><p>불러오는 중</p></div>'; }, 350);
  try { page = PAGES[to.name] ? await PAGES[to.name]() : null; }
  catch (e) { page = 'fail'; console.error(e); }
  clearTimeout(slow);
  if (mine !== turn) return;
  if (leave) { try { leave(); } catch { /* 지난 화면 정리 실패는 무시 */ } leave = null; }
  current = to.key;
  let title = '';
  if (page === 'fail') {
    view.innerHTML = '<div class="wrap sec"><div class="state"><h2>화면을 불러오지 못했어요</h2><p>인터넷 연결을 확인한 뒤 다시 눌러 주세요.</p><button type="button" class="btn" id="again">다시 불러오기</button></div></div>';
    $('#again').addEventListener('click', () => location.reload());
  } else {
    const out = page && page.render(view, to);
    if (out === null || !page) missing();
    else { title = out.title; leave = out.leave || null; }
  }
  document.title = title ? title + ' | ' + TITLE : TITLE;
  view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
  scrollTo(0, back && scrolls.has(to.key) ? scrolls.get(to.key) : 0);
  reveal();
  if (!first) { const h = $('h1', view); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}
function missing() {
  view.innerHTML = '<div class="wrap sec"><div class="state"><h1>찾는 화면이 없어요</h1><p>주소가 바뀌었거나 잘못 적힌 것 같아요.</p><div class="btns"><a class="btn" href="#/">처음 화면</a><a class="btn-line" href="#/places">관광 명소</a></div></div></div>';
}

/* 시작 */
history.scrollRestoration = 'manual';
$('#menu-list').innerHTML = MENU.map(([k, n, d]) => `<a href="#/${k}"><b>${n}</b><span>${d}</span></a>`).join('');
initDialogs();
$('#menu-btn').addEventListener('click', () => openDialog($('#menu')));
$('#menu').addEventListener('click', (e) => { if (e.target.closest('a')) $('#menu').close(); });
$('[data-skip]').addEventListener('click', (e) => { e.preventDefault(); view.focus(); });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#/"]');
  if (!a) return;
  clicked = true;
  if (a.getAttribute('href') === (location.hash || '#/')) { e.preventDefault(); clicked = false; scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); }
});
addEventListener('hashchange', show);
show();

/* 인트로 */
const introOff = () => { document.documentElement.classList.remove('intro-on', 'intro-end'); };
async function intro() {
  try { (await import('./intro.js')).play(introOff); } catch { introOff(); }
}
if (document.documentElement.classList.contains('intro-on')) intro();
$('#intro-again').addEventListener('click', () => {
  if (location.hash && location.hash !== '#/') { clicked = true; location.hash = '#/'; }
  scrollTo(0, 0);
  document.documentElement.classList.add('intro-on');
  intro();
});
