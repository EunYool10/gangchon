// 출처와 사용한 자료
import { SOURCES, LICENSES } from '../data/sources.js';
import { PHOTOS } from '../data/photos.js';
import { CHECKED } from '../data/places.js';
import { sign } from '../components/ui.js';
import { esc } from '../lib/dom.js';

const link = (url, text) => url ? `<a href="${url}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text);

export function render(view) {
  const list = Object.entries(PHOTOS);
  view.innerHTML = `${sign('출처와 사용한 자료', 'credits', `아래 자료에서 확인한 사실만 담았습니다. 요금과 시간은 ${CHECKED}에 확인했으며, 춘천시 공식 누리집이 아닙니다.`)}
  <div class="wrap credits">
    <h2>내용</h2>
    <table class="info"><tbody>${SOURCES.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v.map(([n, u]) => link(u, n)).join(', ')}</td></tr>`).join('')}</tbody></table>
    <h2>사진</h2>
    <p>공공누리 제1유형과 CC 사진은 크기를 줄이고 화면에 맞게 잘라 썼습니다. 공공누리 제3유형 사진은 원본 그대로 씁니다. 엽서에는 잘라 쓸 수 있는 사진만 넣었습니다.</p>
    <table class="acts"><thead><tr><th scope="col">사진</th><th scope="col">촬영·제공</th><th scope="col">이용 조건</th></tr></thead>
      <tbody>${list.map(([, p]) => `<tr><td>${link(p.url, p.cap)}</td><td data-l="촬영·제공">${esc(p.by)}</td><td data-l="이용 조건">${link(LICENSES[p.lic][1], p.lic)}</td></tr>`).join('')}</tbody></table>
    <h2>지도와 길</h2>
    <p>지도 그림과 위치, 편의시설: ${link('https://www.openstreetmap.org/copyright', '© OpenStreetMap 기여자')} (ODbL). 이동 거리와 시간은 OpenStreetMap 도로 자료로 ${link('https://project-osrm.org/', 'OSRM')}이 계산한 값이고, 구곡폭포와 문배마을을 걷는 시간은 춘천시와 한국관광공사 안내를 따랐습니다.</p>
    <h2>그림</h2>
    <p>인트로의 기차와 풍경, 레일바이크 화면, 도장 그림은 직접 그렸습니다. 객차 색은 1984년 사진을, 레일바이크와 낭만열차 모양은 한국관광공사 사진을 보고 그렸습니다.</p>
    <h2>글꼴과 오픈 소스</h2>
    <ul class="notes"><li>${link('https://fonts.google.com/specimen/Do+Hyeon', '도현체')} · 우아한형제들 · 제목 · SIL 오픈 폰트 라이선스 1.1</li><li>${link('https://github.com/orioncactus/pretendard', 'Pretendard')} · 길형진 · 본문 · SIL 오픈 폰트 라이선스 1.1</li><li>${link('https://leafletjs.com/', 'Leaflet')} 1.9.4 · 지도 표시 · BSD 2-Clause</li></ul>
  </div>`;
  return { title: '출처와 사용한 자료' };
}
