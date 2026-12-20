// 관광 지도와 관광지 탐험
import { $, $$, store, toast, locate, metres, far, josa } from '../lib/dom.js';
import { PLACES, TAGS, place, STATIONS, FACILITIES, FACILITY_KINDS } from '../data/places.js';
import { sign, photo, cell, kakaoTo } from '../components/ui.js';
import { makeMap, railLayer, pin, everyone } from '../components/map.js';
import { myTrip, addStop, plan, leg } from '../lib/trip.js';

const DIR = { munbae: 'left', elysian: 'left', oldstation: 'left', yuwonji: 'right', railpark: 'bottom', gimyu: 'right', gimyuStation: 'left' };
if (innerWidth < 700) Object.assign(DIR, { elysian: 'top', gimyu: 'top', deungseon: 'left', samak: 'left' });

export function render(view, to) {
  let explore = to.query.has('explore'), tag = 'all', now = place(to.query.get('p')) ? to.query.get('p') : '', dead = false;
  const layers = { station: true, rail: true, trip: true, parking: to.query.has('f'), wc: to.query.has('f'), ticket: false, bus: to.query.has('f'), food: to.query.has('f') };
  const seen = () => store.get('seen', []).filter((id) => place(id));

  view.innerHTML = `${sign('관광 지도', 'map')}
  <div class="wrap">
    <div class="map-top">
      <div class="filter" role="group" aria-label="관광지 종류">${[['all', '전체'], ...Object.entries(TAGS)].map(([k, n]) => `<button type="button" data-tag="${k}" aria-pressed="${k === 'all'}">${n}</button>`).join('')}</div>
      <details class="layers"><summary>표시할 것</summary><div>${[['station', '경춘선 역'], ['rail', '레일바이크 철길'], ['trip', '내 코스 동선'], ...Object.entries(FACILITY_KINDS)].map(([k, n]) => `<label><input type="checkbox" data-layer="${k}"${layers[k] ? ' checked' : ''}><i class="key key-${k}"></i>${n}</label>`).join('')}</div></details>
    </div>
    <div class="map-box">
      <div id="map" class="map" role="region" aria-label="강촌 관광 지도"></div>
      <aside class="panel" id="panel" aria-live="polite" tabindex="-1"></aside>
    </div>
    <div class="map-foot"><button type="button" class="btn-line" id="me">지금 내 위치</button><button type="button" class="btn-line" id="all">전체 보기</button>
      <p class="fine">지도와 시설 위치는 OpenStreetMap에 등록된 내용입니다. 내 위치는 이 화면에만 표시하고 저장하지 않습니다.</p></div>
  </div>`;

  const panel = $('#panel');
  let map = null; const pins = {}, groups = {};

  /* ── 오른쪽 안내 칸 ── */
  function progress() {
    const s = seen();
    return `<div class="prog"><p><b>관광지 탐험</b><span>${PLACES.length}곳 중 ${s.length}곳 살펴봄</span></p><div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="${PLACES.length}" aria-valuenow="${s.length}" aria-label="탐험 진행">${PLACES.map((p) => `<i class="${s.includes(p.id) ? 'on' : ''}${p.id === now ? ' here' : ''}"></i>`).join('')}</div></div>`;
  }
  function listPanel() {
    const s = seen(), rows = PLACES.filter((p) => tag === 'all' || p.tags.includes(tag));
    panel.innerHTML = `${progress()}
      <ul class="panel-list">${rows.map((p) => `<li><button type="button" data-go="${p.id}"><b>${p.name}</b><small>${p.lead}</small>${s.includes(p.id) ? '<i>살펴봄</i>' : ''}</button></li>`).join('')}</ul>
      <div class="panel-foot">${s.length < PLACES.length ? '<button type="button" class="btn" data-next>' + (s.length ? '이어서 탐험하기' : '탐험 시작하기') + '</button>' : '<p><b>아홉 곳을 모두 살펴봤어요.</b> 이제 코스를 만들어 볼 수 있어요.</p><div class="btns"><a class="btn" href="#/trip">나만의 여행</a><button type="button" class="text-btn" data-clear>탐험 기록 지우기</button></div>'}</div>`;
    $$('[data-go]', panel).forEach((b) => b.addEventListener('click', () => pick(b.dataset.go)));
    const n = $('[data-next]', panel); if (n) n.addEventListener('click', () => { explore = true; pick(nextId()); });
    const c = $('[data-clear]', panel); if (c) c.addEventListener('click', () => { store.set('seen', []); marks(); listPanel(); });
  }
  const nextId = () => { const s = seen(), i = PLACES.findIndex((p) => p.id === now); for (let k = 1; k <= PLACES.length; k++) { const p = PLACES[(i + k) % PLACES.length]; if (!s.includes(p.id)) return p.id; } return ''; };
  function placePanel() {
    const p = place(now), on = seen().includes(now), inTrip = myTrip().stops.some((s) => s.id === now), b = p.brief;
    const walk = leg('gangchon', p.id, 'car');
    panel.innerHTML = `${explore ? progress() : ''}
      <div class="panel-top"><button type="button" class="text-btn" data-back>장소 목록</button><span class="kinds">${p.tags.map((t) => TAGS[t]).join(' · ')}</span></div>
      <h2 tabindex="-1">${p.name}</h2>
      <div class="panel-ph">${p.photos.slice(0, 6).map((id) => photo(id, { group: 'panel', cap: false, small: true })).join('')}</div>
      <p class="panel-lead">${explore && !p.body[0].h ? p.body[0].p : p.lead}</p>
      <table class="info"><tbody>
        <tr><th scope="row">시간</th><td>${b.time}</td></tr><tr><th scope="row">요금</th><td>${b.fee}</td></tr><tr><th scope="row">주차</th><td>${b.park}</td></tr>
        <tr><th scope="row">강촌역에서</th><td>${walk.parts.join('<br>')}</td></tr><tr><th scope="row">문의</th><td>${cell({ tel: b.tel })}</td></tr></tbody></table>
      <label class="check"><input type="checkbox" id="seen"${on ? ' checked' : ''}><span>살펴봤어요</span></label>
      <div class="btns"><a class="btn" href="#/places/${p.id}">자세히 보기</a>${inTrip ? '<a class="btn-line" href="#/trip">내 코스에서 보기</a>' : '<button type="button" class="btn-line" data-add>코스에 담기</button>'}<a class="text-btn" href="${kakaoTo(p)}" target="_blank" rel="noopener">카카오맵 길찾기</a></div>
      <div class="panel-foot" id="after"></div>`;
    $('[data-back]', panel).addEventListener('click', () => { now = ''; explore = false; url(); marks(); listPanel(); panel.focus({ preventScroll: true }); });
    const add = $('[data-add]', panel);
    if (add) add.addEventListener('click', () => { addStop(now); toast(josa(p.name, '을', '를') + ' 내 코스에 담았어요.'); drawTrip(); placePanel(); });
    const after = () => {
      const s = seen(), id = nextId();
      $('#after').innerHTML = s.length === PLACES.length ? '<p><b>아홉 곳을 모두 살펴봤어요.</b></p><a class="btn" href="#/trip">코스 만들러 가기</a>' : s.includes(now) && id ? `<button type="button" class="btn-line" data-n>다음 장소: ${place(id).name} ▶︎</button>` : '';
      const n = $('[data-n]', panel); if (n) n.addEventListener('click', () => pick(id));
    };
    $('#seen').addEventListener('change', (e) => {
      const s = seen().filter((x) => x !== now); if (e.target.checked) s.push(now);
      store.set('seen', s); marks(); after();
      const pr = $('.prog', panel); if (pr) pr.outerHTML = progress();
    });
    after();
  }
  const url = () => history.replaceState(null, '', '#/map' + (now ? '?p=' + now + (explore ? '&explore=1' : '') : ''));
  function pick(id, focus = true) {
    now = id; url(); placePanel(); marks();
    if (map) map.flyTo([place(id).lat, place(id).lng], Math.max(map.getZoom(), 14), { duration: .7 });
    panel.scrollTop = 0;
    if (focus) {
      $('h2', panel).focus({ preventScroll: true });
      if (innerWidth < 1000) panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  /* ── 지도 위의 표시 ── */
  function marks() {
    if (!map) return;
    const s = seen();
    PLACES.forEach((p) => {
      const show = tag === 'all' || p.tags.includes(tag) || p.id === now;
      if (show) pins[p.id].addTo(map); else pins[p.id].remove();
      const el = pins[p.id].getElement();
      if (!el) return;
      el.classList.toggle('now', p.id === now); el.classList.toggle('seen', s.includes(p.id));
      pins[p.id].setZIndexOffset(p.id === now ? 1000 : 0);
    });
  }
  function drawTrip() {
    if (!map) return;
    if (groups.trip) groups.trip.remove();
    groups.trip = L.layerGroup();
    const t = myTrip();
    if (t.stops.length) plan(t).legs.forEach((l) => { if (l.line.length) L.polyline(l.line, { color: '#22251f', weight: 5, opacity: .75, interactive: false }).addTo(groups.trip); });
    if (layers.trip) groups.trip.addTo(map);
  }
  makeMap($('#map'), (m) => {
    if (dead) { m.remove(); return; }
    map = m;
    groups.rail = railLayer();
    groups.station = L.layerGroup(STATIONS.map((s) => pin(s, 'station', { dir: DIR[s.id] || 'right' }).bindPopup(`<b>${s.name}</b><br>가까운 곳: ${s.near}`)));
    Object.keys(FACILITY_KINDS).forEach((k) => {
      groups[k] = L.layerGroup(FACILITIES.filter((f) => f.k === k).map((f) => pin(f, k, { label: f.k === 'bus' ? f.n + ' 정류장' : f.n }).bindPopup(`<b>${f.n}${k === 'bus' ? ' 정류장' : ''}</b><br>${FACILITY_KINDS[k]} · <a href="${kakaoTo({ name: f.n, lat: f.lat, lng: f.lng })}" target="_blank" rel="noopener">길찾기</a>`)));
    });
    PLACES.forEach((p) => { pins[p.id] = pin(p, 'place', { label: p.name, dir: DIR[p.id] || 'right', click: () => pick(p.id) }); });
    drawTrip();
    Object.keys(layers).forEach((k) => { if (layers[k] && groups[k]) groups[k].addTo(map); });
    marks();
    if (now) map.setView([place(now).lat, place(now).lng], 15, { animate: false });
    else if (explore) pick(nextId() || PLACES[0].id, false);
  }, { wheel: false });

  if (now) placePanel(); else listPanel();

  $$('[data-tag]', view).forEach((b) => b.addEventListener('click', () => {
    tag = b.dataset.tag;
    $$('[data-tag]', view).forEach((x) => x.setAttribute('aria-pressed', x === b));
    now = ''; explore = false; url(); marks(); listPanel();
    if (map) map.flyToBounds(tag === 'all' ? everyone() : PLACES.filter((p) => p.tags.includes(tag)).map((p) => [p.lat, p.lng]), { padding: [50, 50], maxZoom: 14, duration: .6 });
  }));
  $$('[data-layer]', view).forEach((c) => c.addEventListener('change', () => {
    const k = c.dataset.layer; layers[k] = c.checked;
    if (k === 'trip' && c.checked && !myTrip().stops.length) toast('아직 만든 코스가 없어요. 나만의 여행에서 만들 수 있어요.');
    if (map && groups[k]) { if (c.checked) groups[k].addTo(map); else groups[k].remove(); }
  }));
  $('#all').addEventListener('click', () => { if (map) map.flyToBounds(everyone(), { padding: [30, 30], duration: .6 }); });
  $('#me').addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true; b.textContent = '위치를 찾는 중';
    try {
      const me = await locate();
      if (dead) return;
      const near = PLACES.map((p) => ({ p, d: metres(me, p) })).sort((a, c) => a.d - c.d)[0];
      if (map) {
        if (groups.me) groups.me.remove();
        groups.me = L.layerGroup([L.circle([me.lat, me.lng], { radius: me.acc, color: '#9a4f2c', weight: 1, fillOpacity: .12 }), L.circleMarker([me.lat, me.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#9a4f2c', fillOpacity: 1 })]).addTo(map);
        if (near.d < 30000) map.flyTo([me.lat, me.lng], 14, { duration: .7 });
      }
      toast(`가장 가까운 곳은 ${near.p.name}, 직선거리 ${far(near.d)}예요.`);
    } catch (err) { toast(err.message); }
    b.disabled = false; b.textContent = '지금 내 위치';
  });

  return { title: '관광 지도', leave: () => { dead = true; if (map) map.remove(); } };
}
