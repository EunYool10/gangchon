// 처음 화면
import { $, $$, hours } from '../lib/dom.js';
import { PLACES, place, station, COURSES, SEASONS, seasonNow } from '../data/places.js';
import { PHOTOS, src } from '../data/photos.js';
import { thumb, photo, runBoard, BOARD_NOTE } from '../components/ui.js';
import { courseQuery, plan } from '../lib/trip.js';

export function courseTicket(c) {
  const total = plan({ start: c.start, end: c.end, mode: c.mode, stops: c.stops.map((id) => ({ id, stay: place(id).stay })) });
  return `<a class="ticket course" href="#/trip?${courseQuery(c)}">
    <span class="ticket-main"><b>${c.name}</b><span class="course-line">${station(c.start).name}<i></i>${c.stops.map((id) => place(id).name).join('<i></i>')}</span></span>
    <span class="ticket-stub"><small>모두</small><b>${hours(Math.round(total.min / 10) * 10).replace(' ', '<br>')}</b></span></a>`;
}

export function render(view) {
  const now = seasonNow();
  view.innerHTML = `
  <section class="hero">
    <img class="hero-bg" src="images/old-1984-wide.webp" srcset="images/old-1984-wide-s.webp 1400w, images/old-1984-wide.webp 2400w" sizes="(max-width: 760px) 260vw, 100vw" alt="1984년, 북한강 변 바위산 아래 옛 강촌역 앞을 지나는 비둘기호 열차" fetchpriority="high">
    <div class="hero-in">
      <h1><span>기차가 멈춘 곳,</span> <span>다시 시작되는</span> <span>강촌의 여행</span></h1>
      <div class="hero-go">
        <p>1939년부터 2010년까지<br>경춘선 기차가 서던 북한강 물가 마을</p>
        <a class="ticket cta" href="#/trip"><span class="ticket-main"><small>나만의 코스 만들기</small><b>강촌 여행 시작하기</b></span><span class="ticket-stub" aria-hidden="true">▶︎</span></a>
      </div>
    </div>
    <svg class="hero-curve" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true"><path class="fill" d="M0 34C210 78 420 74 640 46S1030 0 1200 14V71H0z"/><path class="rail" d="M0 34C210 78 420 74 640 46S1030 0 1200 14"/></svg>
  </section>
  <p class="hero-cap wrap">사진: 1984년 6월, 옛 강촌역 앞을 지나는 비둘기호 · Konarail, CC BY-SA 4.0</p>

  <nav class="ways wrap" aria-label="바로 가기">
    <a href="#/places"><b>관광 명소</b><span>아홉 곳의 사진과 이용 안내</span></a>
    <a href="#/play"><b>체험하기</b><span>레일바이크 타 보기, 여행 취향 찾기</span></a>
    <a href="#/map"><b>관광 지도</b><span>위치와 주변 시설, 관광지 탐험</span></a>
  </nav>

  <section class="sec wrap">
    <div class="sec-head"><h2>강촌에서 가볼 곳</h2><a class="more" href="#/places">아홉 곳 모두 보기</a></div>
    <div class="stops rise">
      <figure class="stops-ph"><div class="ph" id="stop-ph"><img id="stop-img" src="${src('gugok-falls')}" width="1500" height="1001" alt="${PHOTOS['gugok-falls'].alt}" loading="lazy"></div><figcaption id="stop-cap">${PHOTOS['gugok-falls'].cap}</figcaption></figure>
      <ol class="stops-line">${PLACES.map((p, i) => `<li${i ? '' : ' class="on"'}><a href="#/places/${p.id}" data-stop="${p.id}">${thumb(p.photos[0])}<span><b>${p.name}</b><small>${p.lead}</small></span></a></li>`).join('')}</ol>
    </div>
  </section>

  <section class="sec band">
    <div class="wrap">
      <div class="sec-head"><h2>추천 여행 코스</h2><a class="more" href="#/trip">직접 만들기</a><p>표를 누르면 코스가 열리고, 들를 곳과 머무는 시간을 바꿀 수 있습니다.</p></div>
      <div class="courses rise">${COURSES.map(courseTicket).join('')}</div>
    </div>
  </section>

  <section class="sec wrap">
    <div class="sec-head"><h2>강촌의 사계절</h2></div>
    <div class="tabs" role="tablist" aria-label="계절">${SEASONS.map((s) => `<button type="button" role="tab" id="sea-${s.id}" aria-controls="season" aria-selected="${s.id === now}"${s.id === now ? '' : ' tabindex="-1"'}>${s.name}</button>`).join('')}</div>
    <div class="season rise" id="season" role="tabpanel"></div>
  </section>

  <section class="sec band">
    <div class="wrap trial">
      <div>
        <h2>여기서 먼저 해 보기</h2>
        <ul class="trial-list">
          <li><a href="#/play/ride">레일바이크 타 보기</a><span>터널 네 곳을 지나 옛 강촌역까지</span></li>
          <li><a href="#/play/taste">여행 취향 찾기</a><span>다섯 가지를 고르면 갈 곳과 코스 추천</span></li>
          <li><a href="#/map?explore=1">관광지 탐험</a><span>지도에서 아홉 곳을 하나씩 살펴보기</span></li>
          <li><a href="#/stamp">스탬프 투어</a><span>강촌에 가서 위치로 도장 찍기</span></li>
        </ul>
        <a class="btn" href="#/play">체험 모두 보기</a>
      </div>
      <div><div class="board" id="board"></div><p class="fine">${BOARD_NOTE}</p></div>
    </div>
  </section>

  <section class="sec band-dark">
    <div class="wrap tale rise">
      ${photo('old-1984-tongil', { ratio: '4/5' })}
      <div>
        <h2>물깨말 강촌과<br>기차가 서던 강가</h2>
        <p>강촌의 옛 이름은 ‘물깨말’, 물가에 있는 마을이라는 뜻입니다. 1939년 강가에 경춘선 강촌역이 생겼고, 1970~80년대에는 대학생들이 기차를 타고 MT를 왔습니다. 나훈아의 ‘강촌에 살고 싶네’(1969)도 이곳을 노래했습니다.</p>
        <p>2010년 복선전철이 놓이면서 역은 새 자리로 옮겨 갔고, 옛 철길 위로는 레일바이크가 달립니다.</p>
        <a class="btn-line" href="#/story">강촌 이야기 읽기</a>
      </div>
    </div>
  </section>`;

  /* 가볼 곳: 이름에 올리면 사진이 바뀝니다 */
  const lis = $$('.stops-line li', view), img = $('#stop-img'), box = $('#stop-ph');
  const pick = (li) => {
    if (li.classList.contains('on')) return;
    lis.forEach((x) => x.classList.toggle('on', x === li));
    const id = place($('a', li).dataset.stop).photos[0], p = PHOTOS[id];
    const next = new Image();
    next.onload = () => {
      if (!li.classList.contains('on')) return;
      img.src = next.src; img.alt = p.alt; box.classList.toggle('asis', !!p.asis);
      $('#stop-cap').textContent = p.cap;
      img.animate([{ opacity: .3 }, { opacity: 1 }], 260);
    };
    next.src = src(id);
  };
  lis.forEach((li) => { li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(li); }); li.addEventListener('focusin', () => pick(li)); });

  /* 계절 */
  const tabs = $$('[role="tab"]', view), panel = $('#season');
  const season = (id) => {
    const s = SEASONS.find((x) => x.id === id);
    panel.setAttribute('aria-labelledby', 'sea-' + id);
    panel.innerHTML = photo(s.photo, { ratio: '3/2' }) + `<ul>${s.items.map(([pid, t]) => `<li><a href="#/places/${pid}">${thumb(place(pid).photos[0])}<span><b>${place(pid).name}</b>${t}</span></a></li>`).join('')}</ul>`;
    tabs.forEach((t) => { const on = t.id === 'sea-' + id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => season(t.id.slice(4)));
    t.addEventListener('keydown', (e) => {
      const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (n === null) return;
      const to = tabs[(n + tabs.length) % tabs.length]; season(to.id.slice(4)); to.focus();
    });
  });
  season(now);

  return { title: '', leave: runBoard($('#board')) };
}
