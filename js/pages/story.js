// 강촌 이야기
import { HISTORY } from '../data/places.js';
import { PHOTOS } from '../data/photos.js';
import { sign, photo } from '../components/ui.js';

export function render(view) {
  view.innerHTML = `${sign('강촌 이야기', 'story')}
  <section class="sec wrap story-top">
    <div class="prose">
      <h2>물가에 있는 마을, 물깨말</h2>
      <p>강촌의 옛 이름은 ‘물깨말’, 물가에 있는 마을이라는 뜻입니다. 이름처럼 북한강이 마을을 감싸고 흐르고, 강 건너에는 삼악산이 솟아 있습니다.</p>
      <p>1939년 경춘선 강촌역이 생긴 뒤로 강촌은 기차를 타고 찾아오는 곳이 되었습니다. 1970~80년대에는 대학생들의 MT 명소였고, 나훈아의 ‘강촌에 살고 싶네’(1969)도 이곳을 노래했습니다.</p>
      <p>2010년 복선전철이 놓이면서 강가의 옛 역은 600m쯤 떨어진 새 역으로 옮겨 갔습니다. 대신 옛 철길 위로는 지금 레일바이크가 달립니다.</p>
    </div>
    ${photo('yuwonji-river', { ratio: '3/2', group: 'story', eager: true })}
  </section>
  ${HISTORY.map((h, i) => `<section class="sec ${i ? '' : 'band'}"><div class="wrap era${i ? ' flip' : ''}">
    ${photo(h.photo, { ratio: i ? '4/3' : '4/5', group: 'story' })}
    <div><h2>${h.era}<small>${h.years}</small></h2>
      <ol class="years">${h.items.map(([y, t]) => `<li><b>${y}</b><p>${t}</p></li>`).join('')}</ol></div>
  </div></section>`).join('')}
  <section class="sec wrap">
    <div class="sec-head"><h2>옛 경춘선 풍경</h2><p>사진을 누르면 크게 볼 수 있습니다.</p></div>
    <div class="gallery rise">${['old-1984', 'old-2009', 'old-piers', 'old-baekyang', 'old-winter'].map((id) => photo(id, { group: 'story', sizes: '(max-width: 760px) 60vw, 480px' }).replace('<figure>', `<figure style="--r:${PHOTOS[id].w / PHOTOS[id].h}">`)).join('')}</div>
  </section>
  <section class="sec band-dark"><div class="wrap idea">
    <div><h2>강촌에 더하고 싶은 서비스</h2>
      <p>옛 강촌역 자리에서 휴대폰 카메라를 비추면 기차가 서던 시절의 사진을 겹쳐 보여 주는 ‘옛 강촌역 AR 안내’입니다. 지금 강촌에 있는 서비스가 아니라, 조사하면서 떠올린 IT 서비스 아이디어입니다.</p></div>
    <a class="btn-line" href="#/play/ar">체험판 해 보기</a>
  </div></section>`;
  return { title: '강촌 이야기' };
}
