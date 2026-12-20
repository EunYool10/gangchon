// 관광 명소: 목록과 한 곳 보기
import { $, $$, toast, metres, far, store, josa } from '../lib/dom.js';
import { PLACES, TAGS, place, FACILITIES, FACILITY_KINDS, PHOTO_SPOTS, GUGOK_SIGNS, SEASONS, STATIONS } from '../data/places.js';
import { sign, photo, thumb, infoTable, kakaoTo, runBoard, BOARD_NOTE } from '../components/ui.js';
import { addStop, myTrip } from '../lib/trip.js';

export function render(view, to) {
  if (to.parts.length) { const p = place(to.parts[0]); return p ? one(view, p) : null; }
  return list(view, to);
}

function list(view, to) {
  const first = TAGS[to.query.get('t')] ? to.query.get('t') : 'all';
  view.innerHTML = `${sign('관광 명소', 'places')}
  <div class="wrap">
    <div class="filter" role="group" aria-label="종류로 고르기">${[['all', '전체'], ...Object.entries(TAGS)].map(([k, n]) => `<button type="button" data-tag="${k}" aria-pressed="${k === first}">${n} <span>${k === 'all' ? PLACES.length : PLACES.filter((p) => p.tags.includes(k)).length}</span></button>`).join('')}</div>
    <ul class="place-list">${PLACES.map((p) => `<li data-id="${p.id}">
      <a class="place-ph" href="#/places/${p.id}" tabindex="-1" aria-hidden="true">${thumb(p.photos[0], { small: false })}</a>
      <div class="place-tx">
        <p class="kinds">${p.tags.map((t) => TAGS[t]).join(' · ')}</p>
        <h2><a href="#/places/${p.id}">${p.name}</a></h2>
        <p>${p.lead}</p>
        <dl class="brief"><div><dt>시간</dt><dd>${p.brief.time}</dd></div><div><dt>요금</dt><dd>${p.brief.fee}</dd></div></dl>
        <div class="btns"><a class="btn-line" href="#/map?p=${p.id}">지도에서 보기</a><button type="button" class="btn-line" data-add="${p.id}">코스에 담기</button></div>
      </div></li>`).join('')}</ul>
  </div>`;
  const rows = $$('.place-list > li', view), tags = $$('[data-tag]', view);
  const apply = (t) => {
    tags.forEach((b) => b.setAttribute('aria-pressed', b.dataset.tag === t));
    rows.forEach((li) => { li.hidden = t !== 'all' && !place(li.dataset.id).tags.includes(t); });
  };
  tags.forEach((b) => b.addEventListener('click', () => { apply(b.dataset.tag); history.replaceState(null, '', b.dataset.tag === 'all' ? '#/places' : '#/places?t=' + b.dataset.tag); }));
  apply(first);
  addButtons(view);
  return { title: '관광 명소' };
}

export function addButtons(view) {
  const has = (id) => myTrip().stops.some((s) => s.id === id);
  $$('[data-add]', view).forEach((b) => {
    const mark = () => { const on = has(b.dataset.add); b.textContent = on ? '내 코스에서 보기' : '코스에 담기'; };
    mark();
    b.addEventListener('click', () => {
      if (has(b.dataset.add)) { location.hash = '#/trip'; return; }
      addStop(b.dataset.add); mark();
      toast(josa(place(b.dataset.add).name, '을', '를') + ' 내 코스에 담았어요.');
    });
  });
}

function one(view, p) {
  const i = PLACES.indexOf(p), prev = PLACES[(i + PLACES.length - 1) % PLACES.length], next = PLACES[(i + 1) % PLACES.length];
  const near = FACILITIES.map((f) => ({ ...f, d: Math.min(metres(p, f), p.gate === 'gugok' ? metres({ lat: 37.79773, lng: 127.61693 }, f) : Infinity) })).filter((f) => f.d < 900).sort((a, b) => a.d - b.d);
  const spots = PHOTO_SPOTS.filter((s) => s.place === p.id);
  const seasons = SEASONS.filter((s) => p.seasons[s.id]);
  const st = STATIONS.map((s) => ({ ...s, d: metres(p, s) })).sort((a, b) => a.d - b.d)[0];
  const stamp = store.get('stamps', {})[p.id];
  view.innerHTML = `
  <header class="page-top wrap">
    <div class="sign"><p class="sign-kind"><a href="#/places">관광 명소</a> · ${p.tags.map((t) => TAGS[t]).join(' · ')}</p><h1>${p.name}</h1>
      <nav class="sign-band" aria-label="앞뒤 장소"><a href="#/places/${prev.id}"><span aria-hidden="true">◀︎</span>${prev.name}</a><a href="#/places/${next.id}">${next.name}<span aria-hidden="true">▶︎</span></a></nav></div>
    <p class="lead">${p.lead}</p>
  </header>
  <div class="wrap">
    <div class="shots">${p.photos.map((id, n) => photo(id, { group: 'place', cap: !n, eager: !n, sizes: n ? '(max-width: 760px) 34vw, 260px' : '(max-width: 760px) 100vw, 860px' })).join('')}</div>
    <div class="btns place-do"><button type="button" class="btn" data-add="${p.id}">코스에 담기</button><a class="btn-line" href="#/map?p=${p.id}">지도에서 보기</a><a class="btn-line" href="${kakaoTo(p)}" target="_blank" rel="noopener">카카오맵 길찾기</a><a class="text-btn" href="#/stamp">${stamp ? (stamp.how === 'gps' ? '도장 찍음 ' : '직접 기록함 ') + stamp.d : '스탬프 투어'}</a></div>
    <div class="place-body">
      <div class="prose">
        ${p.body.map((b) => (b.h ? `<h2>${b.h}</h2>` : '') + `<p>${b.p}</p>`).join('')}
        ${p.signs ? `<h2>길에서 만나는 한 글자</h2><p>매표소에서 폭포까지 굽이마다 서 있는 이정표 아홉 개입니다. ‘끈’에서 폭포로 가는 길과 문배마을로 가는 길이 갈라집니다.</p>
          <ol class="letters">${GUGOK_SIGNS.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>` : ''}
        ${p.course ? `<h2>코스</h2>
          <ol class="route-line"><li><b>김유정역 탑승장</b><span>출발</span></li><li class="seg">레일바이크 6km<small>핑크뮬리 · 비눗방울 · 은하수 · 클럽 터널</small></li><li><b>중간휴게소</b><span>갈아타기</span></li><li class="seg">낭만열차 2.5km<small>북한강 옆</small></li><li><b>옛 강촌역</b><span>도착, 무료 셔틀버스로 돌아감</span></li></ol>
          <div class="board" id="board"></div><p class="fine">${BOARD_NOTE}</p>
          <p><a class="more" href="#/play/ride">화면에서 레일바이크 타 보기</a></p>` : ''}
        ${p.id === 'oldstation' ? '<h2>옛 사진을 겹쳐 보기</h2><p>휴대폰 카메라 화면에 1984년 사진을 겹쳐 보는 체험판을 만들었습니다.</p><p><a class="more" href="#/play/ar">옛 강촌역 AR 안내 해 보기</a></p>' : ''}
        ${seasons.length ? `<h2>언제 가면 좋을까</h2><dl class="when">${seasons.map((s) => `<div><dt>${s.name}<small>${s.months}</small></dt><dd>${p.seasons[s.id]}.</dd></div>`).join('')}</dl>` : ''}
        ${spots.length ? `<h2>사진 찍기 좋은 곳</h2><ul class="mini">${spots.map((s) => `<li><a href="#/play/spots?s=${s.id}">${thumb(s.photo)}<span><b>${s.name}</b><small>${s.where}</small></span></a></li>`).join('')}</ul>` : ''}
      </div>
      <aside>
        ${infoTable(p.info)}
        <h2 class="side-h">가까운 역과 시설</h2>
        <ul class="near"><li><span>${st.name}</span><i>직선 ${far(st.d)}</i></li>${near.slice(0, 6).map((f) => `<li><span>${f.n.includes('정류장') || f.k !== 'bus' ? f.n : f.n + ' 정류장'}</span><i>${FACILITY_KINDS[f.k]}</i></li>`).join('')}</ul>
        <p><a class="more" href="#/map?p=${p.id}&f=1">지도에서 시설 보기</a></p>
      </aside>
    </div>
  </div>`;
  addButtons(view);
  return { title: p.name, leave: runBoard($('#board', view)) };
}
