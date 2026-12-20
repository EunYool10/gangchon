// 여행 정보
import { $, $$ } from '../lib/dom.js';
import { PLACES, SEASONS, place, FACILITIES, FACILITY_KINDS, STATIONS, CHECKED } from '../data/places.js';
import { sign, photo, cell, kakaoTo, runBoard, BOARD_NOTE } from '../components/ui.js';

const PARTS = [['way', '오는 길'], ['fee', '시간과 요금'], ['rail', '레일바이크'], ['near', '편의시설'], ['season', '계절'], ['know', '알아 둘 것']];

export function render(view, to) {
  view.innerHTML = `${sign('여행 정보', 'info', `요금과 시간은 ${CHECKED}에 확인한 내용입니다.`)}
  <nav class="jump wrap" aria-label="이 화면 안 바로 가기">${PARTS.map(([k, n]) => `<button type="button" data-jump="${k}">${n}</button>`).join('')}</nav>

  <section class="sec wrap" id="way"><div class="sec-head"><h2>오는 길</h2></div>
    <ol class="route-line metro"><li><b>백양리역</b><span>엘리시안 강촌</span></li><li class="seg">한 정거장</li><li><b>강촌역</b><span>강촌유원지, 옛 강촌역, 구곡폭포</span></li><li class="seg">한 정거장</li><li><b>김유정역</b><span>레일바이크, 옛 김유정역</span></li></ol>
    <div class="way"><table class="info"><tbody>
      <tr><th scope="row">기차</th><td>수도권 전철 경춘선을 타고 강촌역에서 내립니다.<small><a href="https://www.korail.com/" target="_blank" rel="noopener">코레일 누리집</a>에서 시간표를 볼 수 있습니다.</small></td></tr>
      <tr><th scope="row">자동차</th><td>서울양양고속도로 강촌IC로 나옵니다.</td></tr>
      <tr><th scope="row">버스</th><td>강촌역, 강촌유원지, 구곡폭포, 삼악산에 시내버스 정류장이 있습니다.<small><a href="https://chbis.kr/" target="_blank" rel="noopener">춘천시 버스정보</a>에서 노선과 도착 시각을 볼 수 있습니다.</small></td></tr>
      <tr><th scope="row">걷기</th><td>강촌역에서 옛 강촌역까지 600m쯤, 구곡폭포 매표소까지 약 1시간입니다.</td></tr>
      <tr><th scope="row">길찾기</th><td>${STATIONS.map((s) => `<a href="${kakaoTo(s)}" target="_blank" rel="noopener">${s.name}</a>`).join(' · ')}<small>카카오맵이 열립니다.</small></td></tr></tbody></table>
      ${photo('station-now', { ratio: '3/2' })}</div></section>

  <section class="sec wrap" id="fee"><div class="sec-head"><h2>시간과 요금</h2></div>
    <table class="acts fees"><thead><tr><th scope="col">장소</th><th scope="col">시간</th><th scope="col">요금</th><th scope="col">주차</th><th scope="col">화장실</th><th scope="col">문의</th></tr></thead>
      <tbody>${PLACES.map((p) => `<tr><th scope="row"><a href="#/places/${p.id}">${p.name}</a></th><td data-l="시간">${p.brief.time}</td><td data-l="요금">${p.brief.fee}</td><td data-l="주차">${p.brief.park}</td><td data-l="화장실">${p.brief.wc || '확인 안 됨'}</td><td data-l="문의">${cell({ tel: p.brief.tel })}</td></tr>`).join('')}</tbody></table></section>

  <section class="sec band" id="rail"><div class="wrap trial"><div><h2>레일바이크 타기</h2>
      <ul class="notes"><li>탑승장은 강촌역이 아니라 김유정역에 있습니다.</li><li>당일 예약은 안 되고, 현장 구매는 선착순입니다.</li><li>출발 20분 전까지 도착합니다.</li><li>편도 코스라서 김유정역까지 무료 셔틀버스로 돌아옵니다.</li><li>휠체어를 탄 사람은 전화로 예약하는 동행 바이크(3~11월)를 탈 수 있습니다.</li></ul>
      <div class="btns"><a class="btn" href="#/places/railpark">요금과 할인 보기</a><a class="btn-line" href="#/play/ride">화면에서 타 보기</a></div></div>
    <div><div class="board" id="board"></div><p class="fine">${BOARD_NOTE}</p></div></div></section>

  <section class="sec wrap" id="near"><div class="sec-head"><h2>주변 편의시설</h2><a class="more" href="#/map?f=1">지도에서 보기</a><p>OpenStreetMap에 등록된 곳입니다. 등록되지 않은 곳은 나오지 않습니다.</p></div>
    <div class="facil">${Object.entries(FACILITY_KINDS).map(([k, n]) => `<div><h3><i class="key key-${k}"></i>${n}</h3><ul>${FACILITIES.filter((f) => f.k === k).map((f) => `<li><a href="${kakaoTo({ name: f.n, lat: f.lat, lng: f.lng })}" target="_blank" rel="noopener">${f.n}</a></li>`).join('')}</ul></div>`).join('')}</div></section>

  <section class="sec wrap" id="season"><div class="sec-head"><h2>계절마다 좋은 곳</h2></div>
    <div class="year">${SEASONS.map((s) => `<div>${photo(s.photo, { ratio: '3/2', cap: false, sizes: '(max-width: 760px) 100vw, 280px' })}<h3>${s.name}<small>${s.months}</small></h3><ul>${s.items.map(([id, t]) => `<li><a href="#/places/${id}">${place(id).name}</a><p>${t}</p></li>`).join('')}</ul></div>`).join('')}</div></section>

  <section class="sec wrap" id="know"><div class="sec-head"><h2>알아 둘 것</h2></div>
    <ul class="notes cols"><li>구곡폭포와 등선폭포는 입장하면 춘천사랑상품권을 줍니다.</li><li>구곡폭포는 17:00, 등선폭포와 삼악산 매표소도 17:00까지입니다.</li><li>문배마을로 가려면 구곡폭포 매표소를 지나야 합니다.</li><li>옛 김유정역 실내는 월요일에 쉽니다. 바깥은 언제든 볼 수 있습니다.</li><li>삼악산은 의암 매표소 쪽이 암벽이 있는 어려운 길입니다.</li><li>엘리시안 강촌은 백양리역에서 무료 셔틀버스가 다닙니다.</li></ul></section>`;

  $$('[data-jump]', view).forEach((b) => b.addEventListener('click', () => {
    const s = document.getElementById(b.dataset.jump), h = $('h2', s);
    s.scrollIntoView({ behavior: 'smooth' }); h.tabIndex = -1; h.focus({ preventScroll: true });
  }));
  return { title: '여행 정보', leave: runBoard($('#board')) };
}
