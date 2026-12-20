// 여행 취향 찾기: 고른 답으로 등록된 관광지에 점수를 매겨 추천합니다.
import { $, $$, hours } from '../lib/dom.js';
import { PLACES, TAGS, place, station, PHOTO_SPOTS, SEASONS, seasonNow } from '../data/places.js';
import { thumb } from '../components/ui.js';
import { plan, toQuery } from '../lib/trip.js';

export const ASK = [
  { q: '강촌에서 무엇을 먼저 하고 싶나요?', a: [['nature', '폭포와 산 보기'], ['history', '옛 기차역과 이야기 만나기'], ['active', '타고 달리고 몸 움직이기'], ['photo', '사진 많이 남기기']] },
  { q: '얼마나 걸을 수 있나요?', a: [['1', '조금만 걷고 싶다'], ['2', '한두 시간은 괜찮다'], ['3', '산길도 좋다']] },
  { q: '언제 가나요?', a: SEASONS.map((s) => [s.id, s.name + ' (' + s.months + ')']) },
  { q: '얼마나 머무나요?', a: [['half', '반나절'], ['day', '하루']] },
  { q: '무엇을 타고 가나요?', a: [['train', '전철'], ['car', '자동차']] }
];
// 역에서 걸어서 이어지는 자리끼리: g 강촌역 쪽, k 김유정역 쪽, b 백양리역 쪽. 등선폭포와 삼악산은 역에서 걷기에 멀어 자동차로 갈 때만 고릅니다.
const AREA = { gugok: 'g', munbae: 'g', oldstation: 'g', yuwonji: 'g', deungseon: '', samak: '', railpark: 'k', gimyu: 'k', elysian: 'b' };
const HOME = { g: 'gangchon', k: 'gimyuStation', b: 'baekyang' };
const ok = (v) => v.length === ASK.length && v.every((x, i) => ASK[i].a.some((a) => a[0] === x));

function score(p, [want, walk, season, , ride]) {
  let s = 0;
  if (want === 'photo') s += PHOTO_SPOTS.filter((x) => x.place === p.id).length * 2;
  else if (p.tags.includes(want)) s += p.tags[0] === want ? 4 : 3;
  if (p.walkLevel === +walk) s += want === 'nature' || want === 'active' ? 2 : 1;
  if (p.seasons[season]) s += 2;
  if (p.id === 'elysian' && season !== 'winter') s -= 2;
  return s;
}
const perms = (a) => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r]));

export function result(v) {
  const [want, walk, season, time, ride] = v, n = time === 'half' ? 2 : 4;
  const order = PLACES.filter((p) => p.walkLevel <= +walk && (ride === 'car' || AREA[p.id])).map((p) => ({ p, s: score(p, v) })).sort((a, b) => b.s - a.s).map((x) => x.p);
  let set = order;
  if (ride === 'train') {
    // 전철로 가면 걸어서 이어지는 곳끼리 묶습니다. 김유정역 쪽은 레일바이크로 옛 강촌역까지 이어집니다.
    const home = AREA[order[0].id];
    set = order.filter((p) => AREA[p.id] === home || (home === 'k' && ['oldstation', 'yuwonji'].includes(p.id)));
  }
  let pick = set.slice(0, n);
  const areas = () => new Set(pick.map((p) => AREA[p.id]));
  if (ride === 'train' && areas().size > 1 && !pick.some((p) => p.id === 'railpark')) pick = pick.filter((p) => AREA[p.id] === AREA[order[0].id]);
  const has = areas();
  const start = ride === 'car' ? 'gangchon' : has.has('k') ? 'gimyuStation' : HOME[[...has][0]];
  const end = ride === 'car' ? 'gangchon' : has.has('k') && has.has('g') ? 'gangchon' : start;
  const trip = perms(pick.map((p) => ({ id: p.id, stay: p.stay })))
    .map((stops) => ({ start, end, mode: ride === 'car' ? 'car' : 'foot', stops, name: '' }))
    .sort((x, y) => plan(x).move - plan(y).move)[0];
  const why = (p) => {
    const w = [];
    if (want === 'photo') { const s = PHOTO_SPOTS.find((x) => x.place === p.id); if (s) w.push('사진 찍기 좋은 곳: ' + s.name); }
    else if (p.tags.includes(want)) w.push('고른 취향: ' + TAGS[want]);
    if (p.seasons[season]) w.push(SEASONS.find((s) => s.id === season).name + ': ' + p.seasons[season]);
    return w.length ? w : ['함께 들르기 좋은 자리'];
  };
  return { pick: trip.stops.map((s) => place(s.id)), why, trip };
}

export const html = '<div class="taste" id="taste" tabindex="-1"></div>';

export function mount(box, to) {
  const el = $('#taste'), given = (to.query.get('a') || '').split('.');
  let v = ok(given) ? given : [];
  const focus = () => el.focus({ preventScroll: true });

  function ask() {
    const i = v.length, q = ASK[i];
    history.replaceState(null, '', '#/play/taste');
    el.innerHTML = `<div class="track" role="img" aria-label="${ASK.length}개 중 ${i + 1}번째 질문">${ASK.map((_, k) => `<i class="${k < i ? 'on' : k === i ? 'on here' : ''}"></i>`).join('')}</div>
      <h2>${q.q}</h2>
      <ul class="choices">${q.a.map(([k, n]) => `<li><button type="button" data-v="${k}">${n}${i === 2 && k === seasonNow() ? '<small>지금</small>' : ''}</button></li>`).join('')}</ul>
      ${i ? '<button type="button" class="text-btn" data-back>앞 질문으로</button>' : ''}`;
    $$('[data-v]', el).forEach((b) => b.addEventListener('click', () => { v.push(b.dataset.v); if (v.length < ASK.length) ask(); else show(); focus(); }));
    const back = $('[data-back]', el);
    if (back) back.addEventListener('click', () => { v.pop(); ask(); focus(); });
  }
  function show() {
    history.replaceState(null, '', '#/play/taste?a=' + v.join('.'));
    const r = result(v), p = plan(r.trip), name = (id) => (place(id) || station(id)).name, href = '#/trip?' + toQuery(r.trip);
    el.innerHTML = `<p class="fine">${v.map((x, i) => ASK[i].a.find((a) => a[0] === x)[1]).join(' · ')}</p>
      <h2>이렇게 가 보는 건 어때요</h2>
      <a class="ticket course" href="${href}"><span class="ticket-main"><b>추천 코스</b><span class="course-line">${[r.trip.start, ...r.trip.stops.map((s) => s.id), r.trip.end].map(name).join('<i></i>')}</span></span><span class="ticket-stub"><small>모두</small><b>${hours(Math.round(p.min / 10) * 10).replace(' ', '<br>')}</b></span></a>
      <ul class="found">${r.pick.map((x) => `<li><a href="#/places/${x.id}" tabindex="-1" aria-hidden="true">${thumb(x.photos[0], { small: false })}</a><div><h3><a href="#/places/${x.id}">${x.name}</a></h3><p>${x.lead}</p><p class="fine">${r.why(x).join('<br>')}</p></div></li>`).join('')}</ul>
      <div class="btns"><a class="btn" href="${href}">이 코스 열기</a><button type="button" class="btn-line" data-again>다시 고르기</button></div>
      <p class="fine">장소마다 정해 둔 종류, 걷는 정도, 계절 정보를 고른 답과 맞춰 본 결과입니다.${v[4] === 'train' ? ' 전철을 고르면 역에서 걸어서 이어지는 곳만 보여 줍니다.' : ''}</p>`;
    $('[data-again]', el).addEventListener('click', () => { v = []; ask(); focus(); });
  }
  if (v.length) show(); else ask();
  return () => {};
}
