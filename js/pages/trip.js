// 나만의 여행: 코스 만들기, 추천 코스, 저장과 공유
import { $, $$, store, toast, copy, hours, twice, josa, far } from '../lib/dom.js';
import { PLACES, TAGS, place, STATIONS, station, COURSES } from '../data/places.js';
import { sign, thumb, kakaoBy } from '../components/ui.js';
import { makeMap, railLayer, pin } from '../components/map.js';
import { plan, myTrip, keepTrip, emptyTrip, toQuery, fromQuery, courseQuery } from '../lib/trip.js';

export function render(view, to) {
  let t = myTrip(), map = null, lines = null, dead = false, undo = null;
  const shared = fromQuery(to.query);
  if (shared && shared.stops.length && toQuery(shared) !== toQuery(t)) {
    if (t.stops.length) undo = t;
    t = shared; keepTrip(t);
  }
  if (to.query.has('c')) history.replaceState(null, '', '#/trip');

  view.innerHTML = `${sign('나만의 여행', 'trip', '들를 곳을 고르고 순서를 정하면 이동 거리와 걸리는 시간을 계산합니다.')}
  <div class="wrap">
    <p class="undo" id="undo" hidden>받은 코스를 열었어요. <button type="button" class="text-btn">내가 만들던 코스로 돌아가기</button></p>
    <div class="trip">
      <section class="trip-set" aria-label="출발과 이동 방법">
        <label class="field">출발<select id="start">${STATIONS.map((s) => `<option value="${s.id}">${s.name}</option>`).join('')}</select></label>
        <label class="field">마치는 곳<select id="end">${STATIONS.map((s) => `<option value="${s.id}">${s.name}</option>`).join('')}<option value="">정하지 않음</option></select></label>
        <fieldset class="field"><legend>이동</legend><div class="toggle"><label><input type="radio" name="mode" value="car"><span>자동차</span></label><label><input type="radio" name="mode" value="foot"><span>걷기</span></label></div></fieldset>
      </section>
      <section class="trip-plan" aria-labelledby="plan-h">
        <div class="trip-sum" id="sum" aria-live="polite"></div>
        <h2 class="sr" id="plan-h">내 코스</h2>
        <ol class="plan" id="plan"></ol>
        <div class="trip-save" id="save" hidden>
          <label class="field">코스 이름<input id="name" maxlength="20" autocomplete="off" placeholder="예: 친구들과 강촌"></label>
          <div class="btns"><button type="button" class="btn" id="keep">저장</button><button type="button" class="btn-line" id="share">공유</button><button type="button" class="text-btn" id="clear">코스 비우기</button></div>
        </div>
      </section>
      <section class="trip-map"><div id="map" class="map" role="region" aria-label="내 코스 지도"></div>
        <p class="fine">길은 OpenStreetMap 도로 자료로 계산했습니다. 오르막과 쉬는 시간은 들어 있지 않고, 기차와 버스 시간은 계산하지 않습니다. 대중교통은 구간마다 있는 카카오맵 링크에서 볼 수 있습니다.</p></section>
    </div>
  </div>
  <section class="sec wrap" id="add-sec"><div class="sec-head"><h2>들를 곳 고르기</h2><p>누르면 코스 끝에 들어가고, 다시 누르면 빠집니다.</p></div>
    <ul class="picks">${PLACES.map((p) => `<li><button type="button" data-pick="${p.id}" aria-pressed="false">${thumb(p.photos[0])}<span><b>${p.name}</b><small>${p.tags.map((x) => TAGS[x]).join(' · ')}</small></span><i aria-hidden="true"></i></button></li>`).join('')}</ul></section>
  <section class="sec band"><div class="wrap"><div class="sec-head"><h2>추천 코스로 시작하기</h2><a class="more" href="#/play/taste">취향으로 추천받기</a></div>
    <ul class="recs">${COURSES.map((c) => `<li>${thumb(c.photo, { small: false })}<div><h3>${c.name}</h3><p>${c.note}</p><p class="course-line">${[station(c.start).name, ...c.stops.map((id) => place(id).name), station(c.end).name].join('<i></i>')}</p><button type="button" class="btn-line" data-course="${c.id}">이 코스 열기</button></div></li>`).join('')}</ul></div></section>
  <section class="sec wrap"><div class="sec-head"><h2>저장한 코스</h2><p>이 브라우저에만 저장됩니다. 다른 기기로 옮기려면 공유 주소를 보내면 됩니다.</p></div><div id="saved"></div></section>`;

  const list = $('#plan');

  function draw(focus = '') {
    keepTrip(t);
    const p = plan(t), n = t.stops.length;
    $('#start').value = t.start; $('#end').value = t.end;
    $$('[name="mode"]', view).forEach((r) => { r.checked = r.value === t.mode; });
    $('#sum').innerHTML = n
      ? `<p class="sum-total"><b>약 ${hours(Math.round(p.min / 10) * 10)}</b><span>이동 ${hours(p.move)} + 머무는 시간 ${hours(p.stay)}</span></p><p>${n}곳, 이동 거리 ${far(p.m)}</p>`
      : '<p class="sum-total"><b>아직 고른 곳이 없어요</b><span>아래에서 들를 곳을 누르거나 추천 코스를 열어 보세요.</span></p>';
    const legHtml = (l) => {
      const a = place(l.from) || station(l.from), b = place(l.to) || station(l.to);
      return `<li class="leg${l.tooFar ? ' far' : ''}"><p>${l.parts.join('<br>')}${l.tooFar ? '<br><b>걷기에는 먼 길입니다.</b>' : ''}</p>${l.rail ? '' : `<a href="${kakaoBy(l.tooFar ? 'traffic' : t.mode === 'foot' ? 'walk' : 'car', a, b)}" target="_blank" rel="noopener">카카오맵</a>`}</li>`;
    };
    list.hidden = !n;
    list.innerHTML = !n ? '' : `<li class="end"><b>${station(t.start).name}</b><span>출발</span></li>` + t.stops.map((s, i) => {
      const o = place(s.id);
      return legHtml(p.legs[i]) + `<li class="stop" data-i="${i}"><div class="stop-h"><button type="button" class="grip" aria-hidden="true" tabindex="-1" title="끌어서 옮기기"></button><b><a href="#/places/${s.id}">${o.name}</a></b>
        <span class="stop-do"><button type="button" data-up aria-label="${o.name} 위로"${i ? '' : ' disabled'}>▲</button><button type="button" data-down aria-label="${o.name} 아래로"${i < n - 1 ? '' : ' disabled'}>▼</button><button type="button" data-del aria-label="${josa(o.name, '을', '를')} 코스에서 빼기">×</button></span></div>
        <div class="stay"><span>머무는 시간${o.climb ? ' (산행 포함)' : s.id === 'railpark' ? (t.mode === 'car' ? ' (타고 돌아오는 시간 포함)' : ' (타는 시간 포함)') : ''}</span><button type="button" data-less aria-label="10분 줄이기"${s.stay > 10 ? '' : ' disabled'}>−</button><output>${hours(s.stay)}</output><button type="button" data-more aria-label="10분 늘리기"${s.stay < 600 ? '' : ' disabled'}>+</button></div></li>`;
    }).join('') + (t.end ? legHtml(p.legs[n]) + `<li class="end"><b>${station(t.end).name}</b><span>마침</span></li>` : '');
    $('#save').hidden = !n;
    const box = $('.trip');
    if (box.classList.contains('empty') === !!n) { box.classList.toggle('empty', !n); if (map && n) map.invalidateSize(); }
    $$('[data-pick]', view).forEach((b) => { const i = t.stops.findIndex((s) => s.id === b.dataset.pick); b.setAttribute('aria-pressed', i >= 0); $('i', b).textContent = i >= 0 ? i + 1 : '+'; });
    if (focus) { const f = $(focus, view); if (f && !f.disabled) f.focus({ preventScroll: true }); }
    drawMap(p);
  }
  function drawMap(p) {
    if (!map) return;
    if (lines) lines.remove();
    lines = L.featureGroup().addTo(map);
    p.legs.forEach((l) => { if (l.rail) railLayer().addTo(lines); if (l.line.length) { L.polyline(l.line, { color: '#fffdf7', weight: 8, opacity: .9, interactive: false }).addTo(lines); L.polyline(l.line, { color: '#1f3a2d', weight: 5, interactive: false }).addTo(lines); } });
    const ends = [...new Set([t.start, t.end].filter(Boolean))];
    ends.forEach((id) => pin(station(id), 'station', { dir: 'bottom' }).addTo(lines));
    t.stops.forEach((s, i) => pin(place(s.id), 'place', { n: i + 1, label: place(s.id).name, dir: i % 2 ? 'left' : 'right' }).addTo(lines));
    const pts = [...ends.map(station), ...t.stops.map((s) => place(s.id))].map((o) => [o.lat, o.lng]);
    const all = L.latLngBounds(pts); p.legs.forEach((l) => l.line.forEach((x) => all.extend(x)));
    map.fitBounds(all, { padding: [46, 46], maxZoom: 15, animate: false });
  }

  /* 순서와 시간 */
  const move = (i, j) => { const [s] = t.stops.splice(i, 1); t.stops.splice(j, 0, s); };
  list.addEventListener('click', (e) => {
    const b = e.target.closest('button'), li = e.target.closest('.stop');
    if (!b || !li) return;
    const i = +li.dataset.i, s = t.stops[i];
    if ('up' in b.dataset) { move(i, i - 1); draw(`[data-i="${i - 1}"] [data-${i - 1 ? 'up' : 'down'}]`); }
    else if ('down' in b.dataset) { move(i, i + 1); draw(`[data-i="${i + 1}"] [data-${i + 2 < t.stops.length ? 'down' : 'up'}]`); }
    else if ('del' in b.dataset) { t.stops.splice(i, 1); draw(t.stops.length ? `[data-i="${Math.min(i, t.stops.length - 1)}"] [data-del]` : '[data-pick]'); }
    else if ('less' in b.dataset) { s.stay = Math.max(10, s.stay - 10); draw(`[data-i="${i}"] [data-less]`); }
    else if ('more' in b.dataset) { s.stay = Math.min(600, s.stay + 10); draw(`[data-i="${i}"] [data-more]`); }
  });
  // 손잡이를 잡고 끌어 옮기기
  list.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('.grip');
    if (!g || e.button) return;
    e.preventDefault();
    const li = g.closest('.stop'), from = +li.dataset.i, y0 = e.clientY;
    let at = from;
    li.classList.add('drag');
    const stops = $$('.stop', list), mid = stops.map((x) => { const r = x.getBoundingClientRect(); return r.top + r.height / 2; });
    const go = (ev) => {
      const dy = ev.clientY - y0, y = mid[from] + dy;
      li.style.transform = `translateY(${dy}px)`;
      at = mid.filter((m, k) => k !== from && m < y).length;
      stops.forEach((x, k) => x.classList.toggle('slot', k !== from && k === at));
    };
    const end = (ev) => {
      removeEventListener('pointermove', go); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
      if (ev.type === 'pointerup' && at !== from) move(from, at);
      draw();
    };
    addEventListener('pointermove', go); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  });

  $$('[data-pick]', view).forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.pick, i = t.stops.findIndex((s) => s.id === id);
    if (i >= 0) t.stops.splice(i, 1); else t.stops.push({ id, stay: place(id).stay });
    const y = b.getBoundingClientRect().top;   // 위 목록이 길어져도 누른 자리가 밀리지 않게
    draw();
    scrollBy({ top: b.getBoundingClientRect().top - y, behavior: 'instant' });
    toast(josa(place(id).name, '을', '를') + (i >= 0 ? ' 코스에서 뺐어요.' : ' 코스에 넣었어요.'));
  }));
  $('#start').addEventListener('change', (e) => { t.start = e.target.value; draw(); });
  $('#end').addEventListener('change', (e) => { t.end = e.target.value; draw(); });
  $$('[name="mode"]', view).forEach((r) => r.addEventListener('change', () => { t.mode = r.value; draw(); }));
  const top = () => $('.trip').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const open = (next) => { undo = t.stops.length ? t : null; t = next; showUndo('코스를 새로 열었어요.'); $('#name').value = t.name; draw(); top(); };
  $$('[data-course]', view).forEach((b) => b.addEventListener('click', () => { const c = COURSES.find((x) => x.id === b.dataset.course); open(fromQuery(new URLSearchParams(courseQuery(c)))); }));

  function showUndo(text) {
    const u = $('#undo');
    u.hidden = !undo;
    if (undo) u.firstChild.textContent = text + ' ';
  }
  $('button', $('#undo')).addEventListener('click', () => { t = undo; undo = null; showUndo(''); $('#name').value = t.name; draw(); });

  /* 저장과 공유 */
  const saved = () => store.get('trips', []).filter((x) => x && x.q);
  function drawSaved() {
    const s = saved(), box = $('#saved');
    if (!s.length) { box.innerHTML = '<div class="state"><p>저장한 코스가 없습니다. 코스를 만들고 ‘저장’을 누르면 여기에 남습니다.</p></div>'; return; }
    box.innerHTML = `<ul class="saved">${s.map((x, i) => { const o = fromQuery(new URLSearchParams(x.q)); return `<li><div><b></b><small>${o.stops.map((y) => place(y.id).name).join(' → ')}</small></div><div class="btns"><button type="button" class="btn-line" data-open="${i}">열기</button><button type="button" class="text-btn" data-drop="${i}">지우기</button></div></li>`; }).join('')}</ul>`;
    $$('.saved b', box).forEach((b, i) => { b.textContent = s[i].name; });
    $$('[data-open]', box).forEach((b) => b.addEventListener('click', () => open(fromQuery(new URLSearchParams(s[+b.dataset.open].q)))));
    $$('[data-drop]', box).forEach((b) => twice(b, '한 번 더 누르면 지워요', () => { s.splice(+b.dataset.drop, 1); store.set('trips', s); drawSaved(); }));
  }
  $('#name').value = t.name;
  $('#name').addEventListener('input', (e) => { t.name = e.target.value.trim(); keepTrip(t); });
  $('#keep').addEventListener('click', () => {
    const name = t.name || t.stops.map((s) => place(s.id).name).slice(0, 2).join(', ') + (t.stops.length > 2 ? ' 외' : ''), s = saved().filter((x) => x.name !== name);
    s.unshift({ name, q: toQuery({ ...t, name }) });
    if (store.set('trips', s.slice(0, 20))) { toast('‘' + name + '’ 코스를 저장했어요.'); drawSaved(); } else toast('이 브라우저에서는 저장할 수 없어요. 공유 주소를 복사해 두면 다시 열 수 있어요.');
  });
  $('#share').addEventListener('click', async () => {
    const url = location.origin + location.pathname + '#/trip?' + toQuery(t), text = (t.name || '강촌 여행 코스') + ': ' + t.stops.map((s) => place(s.id).name).join(' → ');
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: t.name || '강촌 여행 코스', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    toast(await copy(url) ? '코스 주소를 복사했어요. 받은 사람이 열면 같은 코스가 보여요.' : '주소를 복사하지 못했어요.');
  });
  twice($('#clear'), '한 번 더 누르면 비워요', () => { undo = t; t = { ...emptyTrip(), start: t.start, end: t.end, mode: t.mode }; $('#name').value = ''; showUndo('코스를 비웠어요.'); draw(); });

  showUndo('받은 코스를 열었어요.');
  drawSaved(); draw();
  makeMap($('#map'), (m) => { if (dead) { m.remove(); return; } map = m; if (t.stops.length) drawMap(plan(t)); });
  return { title: '나만의 여행', leave: () => { dead = true; if (map) map.remove(); } };
}
