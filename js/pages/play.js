// 체험하기: 목록과 각 체험 화면
import { $ } from '../lib/dom.js';
import { ACTIVITIES } from '../data/places.js';
import { sign, thumb } from '../components/ui.js';

const ITEMS = [
  ['ride', '레일바이크 타 보기', '페달을 밟아 터널 네 곳을 지나고, 낭만열차로 갈아타 옛 강촌역까지 갑니다.', 'rail-autumn', () => import('../play/ride.js')],
  ['taste', '여행 취향 찾기', '다섯 가지를 고르면 아홉 곳 가운데 어울리는 곳과 코스를 찾아 줍니다.', 'samak-lake', () => import('../play/taste.js')],
  ['spots', '포토 스팟', '사진 찍기 좋은 여덟 자리와 찍는 법을 지도와 함께 봅니다.', 'rail-umbrella', () => import('../play/spots.js')],
  ['card', '엽서 만들기', '강촌 사진에 글을 적어 엽서 그림으로 저장합니다.', 'yuwonji-train', () => import('../play/card.js')],
  ['quiz', '강촌 퀴즈', '이 누리집에 나오는 이야기로 만든 열 문제입니다.', 'gugok-sign', () => import('../play/quiz.js')],
  ['ar', '옛 강촌역 AR 안내', '휴대폰 카메라 화면에 1984년 사진을 겹쳐 보는 서비스 아이디어 체험판입니다.', 'old-1984', () => import('../play/ar.js')]
];

export function render(view, to) {
  if (to.parts[0] === 'explore') { location.replace('#/map?explore=1'); return { title: '관광지 탐험' }; }
  if (to.parts[0] === 'stamp') { location.replace('#/stamp'); return { title: '스탬프 투어' }; }
  if (to.parts.length) return one(view, to);
  const [first, ...more] = ITEMS;
  const row = (href, n, d, ph) => `<li><a href="${href}">${thumb(ph, { small: false })}<span><b>${n}</b>${d}</span></a></li>`;
  const item = (m) => row('#/play/' + m[0], m[1], m[2], m[3]);
  view.innerHTML = `${sign('체험하기', 'play')}
  <div class="wrap">
    <a class="play-main" href="#/play/${first[0]}">${thumb(first[3], { small: false })}<span class="play-main-tx"><b>${first[1]}</b><span>${first[2]}</span><i>타러 가기 ▶︎</i></span></a>
    <ul class="play-list">${more.slice(0, 2).map(item).join('')}
      ${row('#/map?explore=1', '관광지 탐험', '지도에서 아홉 곳을 하나씩 열어 보고, 살펴본 곳을 표시합니다.', 'yuwonji-daegyo')}
      ${row('#/stamp', '스탬프 투어', '강촌에 가서 위치를 확인하고 도장을 찍습니다.', 'gimyu-station')}
      ${more.slice(2).map(item).join('')}</ul>
  </div>
  <section class="sec wrap"><div class="sec-head"><h2>강촌에 가서 할 수 있는 활동</h2></div>
    <table class="acts"><thead><tr><th scope="col">활동</th><th scope="col">내용</th><th scope="col">때와 시간</th></tr></thead>
      <tbody>${ACTIVITIES.map(([id, n, d, w]) => `<tr><th scope="row"><a href="#/places/${id}">${n}</a></th><td>${d}</td><td>${w}</td></tr>`).join('')}</tbody></table></section>`;
  return { title: '체험하기' };
}

function one(view, to) {
  const i = ITEMS.findIndex((m) => m[0] === to.parts[0]);
  if (i < 0) return null;
  const it = ITEMS[i], prev = ITEMS[i - 1], next = ITEMS[i + 1];
  view.innerHTML = `<header class="page-top wrap"><div class="sign"><p class="sign-kind"><a href="#/play">체험하기</a></p><h1>${it[1]}</h1>
    <nav class="sign-band" aria-label="앞뒤 체험">${prev ? `<a href="#/play/${prev[0]}"><span aria-hidden="true">◀︎</span>${prev[1]}</a>` : ''}${next ? `<a class="next" href="#/play/${next[0]}">${next[1]}<span aria-hidden="true">▶︎</span></a>` : ''}</nav></div></header>
    <div class="wrap play-box" id="play"><div class="wait"><i></i><p>불러오는 중</p></div></div>`;
  let stop = null, gone = false;
  it[4]().then((m) => {
    if (gone) return;
    const box = $('#play');
    box.innerHTML = m.html;
    stop = m.mount(box, to);
  }).catch((e) => {
    console.error(e);
    if (gone) return;
    $('#play').innerHTML = '<div class="state"><h2>체험을 불러오지 못했어요</h2><p>인터넷 연결을 확인한 뒤 다시 눌러 주세요.</p><button type="button" class="btn">다시 불러오기</button></div>';
    $('#play button').addEventListener('click', () => location.reload());
  });
  return { title: it[1], leave: () => { gone = true; if (stop) stop(); } };
}
