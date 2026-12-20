// 지도: Leaflet은 지도가 필요한 화면에서만 불러옵니다.
import { $ } from '../lib/dom.js';
import { PLACES, STATIONS } from '../data/places.js';
import { RAIL } from '../data/routes.js';

const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
let loading = null;
function load() {
  if (window.L) return Promise.resolve();
  if (!loading) loading = Promise.all([
    new Promise((ok, no) => {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = CDN + 'leaflet.min.css'; l.crossOrigin = 'anonymous';
      l.integrity = 'sha384-c6Rcwz4e4CITMbu/NBmnNS8yN2sC3cUElMEMfP3vqqKFp7GOYaaBBCqmaWBjmkjb';
      l.onload = ok; l.onerror = no; document.head.append(l);
    }),
    new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = CDN + 'leaflet.min.js'; s.crossOrigin = 'anonymous';
      s.integrity = 'sha384-NElt3Op+9NBMCYaef5HxeJmU4Xeard/Lku8ek6hoPTvYkQPh3zLIrJP7KiRocsxO';
      s.onload = ok; s.onerror = no; document.head.append(s);
    })
  ]).catch((e) => { loading = null; throw e; });
  return loading;
}

/* 지도를 만듭니다. 못 불러오면 다시 누를 수 있는 안내를 보여 줍니다. */
export async function makeMap(el, ready, { wheel = false } = {}) {
  el.innerHTML = '<div class="wait"><i></i><p>지도를 불러오는 중</p></div>';
  try { await load(); } catch {
    if (!el.isConnected) return;
    el.innerHTML = '<div class="map-off"><p>지도를 불러오지 못했어요.<br>인터넷 연결을 확인해 주세요.</p><button type="button" class="btn">다시 불러오기</button></div>';
    $('button', el).addEventListener('click', () => makeMap(el, ready, { wheel }));
    return;
  }
  if (!el.isConnected) return;
  el.innerHTML = '';
  const map = L.map(el, { scrollWheelZoom: wheel, zoomControl: false });
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  L.control.zoom({ position: 'topright', zoomInTitle: '크게', zoomOutTitle: '작게' }).addTo(map);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 기여자'
  }).addTo(map);
  if (!wheel) { map.on('click', () => map.scrollWheelZoom.enable()); map.on('mouseout', () => map.scrollWheelZoom.disable()); }
  // 작은 화면에서 멀리 볼 때는 점과 이름을 작게 해서 겹치지 않게
  map.on('zoomend resize', () => el.classList.toggle('far', map.getZoom() <= 11 && el.clientWidth < 700));
  map.fitBounds(everyone(), { padding: [30, 30], animate: false });
  ready(map);
}
export const everyone = () => [...PLACES, ...STATIONS].map((p) => [p.lat, p.lng]);

/* 레일바이크 철길 */
export const railLayer = () => L.layerGroup([
  L.polyline(RAIL, { color: '#fbf7ec', weight: 7, opacity: .9, interactive: false }),
  L.polyline(RAIL, { color: '#9a4f2c', weight: 4, dashArray: '9 6', interactive: false })
]);

/* 표시. kind: place, station, 시설 종류 */
export function pin(o, kind, { label = o.name, n = '', dir = 'right', click, quiet = false } = {}) {
  const small = kind !== 'place';
  const icon = L.divIcon({ className: 'pin pin-' + kind, html: `<i>${n}</i>`, iconSize: small ? [22, 22] : [32, 32], iconAnchor: small ? [11, 11] : [16, 16] });
  const m = L.marker([o.lat, o.lng], { icon, title: label, alt: label, keyboard: true, riseOnHover: true });
  m.bindTooltip(label, { permanent: !quiet && (kind === 'place' || kind === 'station'), direction: dir, offset: dir === 'left' ? [-14, 0] : dir === 'top' ? [0, -13] : dir === 'bottom' ? [0, 13] : [14, 0], className: 'lbl lbl-' + kind });
  if (click) m.on('click', click);
  return m;
}
