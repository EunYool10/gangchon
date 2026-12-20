// 포토 스팟
import { $, $$ } from '../lib/dom.js';
import { PHOTO_SPOTS, place } from '../data/places.js';
import { photo, thumb, kakaoTo } from '../components/ui.js';
import { makeMap, pin } from '../components/map.js';

export const html = `<div class="spot" id="spot"></div>
  <ol class="spot-list">${PHOTO_SPOTS.map((s, i) => `<li><button type="button" data-spot="${s.id}">${thumb(s.photo)}<span><b>${i + 1}. ${s.name}</b><small>${place(s.place).name}</small></span></button></li>`).join('')}</ol>
  <div id="spot-map" class="map" role="region" aria-label="포토 스팟 지도"></div>
  <div class="map-foot"><button type="button" class="btn-line" id="spot-all">여덟 곳 모두 보기</button><p class="fine">사진과 안내 자료로 자리를 확인한 곳만 골랐습니다. 지도의 점은 그 근처를 가리킵니다.</p></div>`;

export function mount(box, to) {
  let map = null, gone = false;
  const pins = {};
  const mark = (id) => Object.entries(pins).forEach(([k, m]) => { const e = m.getElement(); if (e) e.classList.toggle('now', k === id); m.setZIndexOffset(k === id ? 1000 : 0); });

  function show(id, jump) {
    const s = PHOTO_SPOTS.find((x) => x.id === id) || PHOTO_SPOTS[0], i = PHOTO_SPOTS.indexOf(s), p = place(s.place);
    history.replaceState(null, '', '#/play/spots?s=' + s.id);
    $('#spot').innerHTML = `${photo(s.photo, { eager: true, sizes: '(max-width: 860px) 100vw, 700px' })}
      <div><p class="kinds">${PHOTO_SPOTS.length}곳 중 ${i + 1}번째</p><h2 tabindex="-1">${s.name}</h2>
        <dl><dt>자리</dt><dd>${s.where}</dd><dt>찍는 법</dt><dd>${s.how}</dd><dt>장소</dt><dd><a href="#/places/${p.id}">${p.name}</a></dd></dl>
        <div class="btns"><button type="button" class="btn-line" data-map>지도에서 보기</button><a class="text-btn" href="${kakaoTo(s)}" target="_blank" rel="noopener">카카오맵 길찾기</a></div></div>`;
    $('[data-map]', box).addEventListener('click', () => {
      $('#spot-map').scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (map) map.flyTo([s.lat, s.lng], 16, { duration: .7 });
    });
    $$('[data-spot]', box).forEach((b) => { if (b.dataset.spot === s.id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    mark(s.id);
    if (jump) { $('h2', box).focus({ preventScroll: true }); $('#spot').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  $$('[data-spot]', box).forEach((b) => b.addEventListener('click', () => show(b.dataset.spot, true)));
  show(to.query.get('s'));

  makeMap($('#spot-map'), (m) => {
    if (gone) { m.remove(); return; }
    map = m;
    PHOTO_SPOTS.forEach((s, i) => { pins[s.id] = pin(s, 'place', { n: i + 1, dir: 'top', quiet: true, click: () => show(s.id, true) }).addTo(map); });
    const all = (animate) => map.fitBounds(PHOTO_SPOTS.map((s) => [s.lat, s.lng]), { padding: [44, 44], animate });
    all(false);
    $('#spot-all').addEventListener('click', () => all(true));
    const on = $('[aria-current]', box);
    if (on) mark(on.dataset.spot);
  });
  return () => { gone = true; if (map) map.remove(); };
}
