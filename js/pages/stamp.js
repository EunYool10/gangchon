// 스탬프 투어: 가까이 가서 위치를 확인하면 도장이 찍힙니다.
import { $, $$, store, locate, metres, far, today, twice, toast } from '../lib/dom.js';
import { PLACES, place } from '../data/places.js';
import { sign } from '../components/ui.js';

// 이 거리(m) 안에 있어야 찍힙니다.
const NEAR = { gugok: 300, munbae: 400, oldstation: 200, yuwonji: 200, railpark: 250, gimyu: 200, deungseon: 300, samak: 300, elysian: 600 };
const MAX_ERROR = 200;   // 위치 오차가 이보다 크면 찍지 않습니다

const ART = {
  gugok: '<path d="M22 34c8-9 15-6 19-11M78 34c-8-9-15-6-19-11M28 42v26M72 42v26"/><path d="M44 24v18l-4 8v20M50 22v26l2 8v16M56 24v16l5 10v18"/><path d="M32 76c5-4 9-4 15 0s10 4 20-1"/>',
  munbae: '<path d="M16 58c10 14 58 14 68 0M16 58c6-2 10-2 14 0M84 58c-6-2-10-2-14 0"/><path d="M34 58V44l11-9 11 9v14M56 50l9-7 8 7v8M41 58v-8h8v8"/><path d="M22 40l10-14 8 8 10-14 12 16 8-6 10 12"/>',
  oldstation: '<path d="M18 62h64M18 68h64M26 62V42M42 62V42M58 62V42M74 62V42"/><path d="M26 46c0-9 16-9 16 0M42 46c0-9 16-9 16 0M58 46c0-9 16-9 16 0M20 36h60M28 30h44v6H28z"/><path d="M24 78c6-4 10-4 16 0s10 4 16 0 10-4 18 0"/>',
  yuwonji: '<path d="M30 26v44M70 26v44M16 58h68M16 63h68"/><path d="M16 50c7-4 11-13 14-22 8 20 32 20 40 0 3 9 7 18 14 22"/><path d="M40 41v17M50 43v15M60 41v17M22 45v13M78 45v13"/><path d="M24 77c6-4 10-4 16 0s10 4 16 0 10-4 18 0"/>',
  railpark: '<path d="M14 72h72M22 72v5M36 72v5M50 72v5M64 72v5M78 72v5"/><circle cx="32" cy="63" r="7"/><circle cx="68" cy="63" r="7"/><path d="M20 54h60M24 54V30M76 54V30M18 31c18-14 46-14 64 0"/><circle cx="41" cy="38" r="4.5"/><circle cx="59" cy="38" r="4.5"/><path d="M41 43v8h7M59 43v8h7"/>',
  gimyu: '<path d="M18 70h64M24 70V46h52v24M16 46l10-14h48l10 14z"/><path d="M40 46l10-14 10 14v24M40 46h20M46 70V56h8v14"/><path d="M29 52h7v8h-7zM64 52h7v8h-7zM20 76h60"/>',
  deungseon: '<path d="M18 24l12 10-5 12 8 10-6 14M82 24L70 34l5 12-8 10 6 14"/><path d="M45 26v22l-3 6v18M50 26v46M55 26v20l3 8v18"/><path d="M32 77c5-4 9-4 14 0s10 4 20 0"/>',
  samak: '<path d="M12 70l18-26 8 10 14-30 13 24 7-9 16 31z"/><path d="M45 39l7 6 6-5M25 51l5 4 4-4M69 47l4 4"/><path d="M26 78c6-4 10-4 16 0s10 4 16 0 10-4 16 0"/>',
  elysian: '<path d="M16 72l68-26"/><circle cx="55" cy="26" r="5"/><path d="M52 33l-6 13 10 5-2 10M50 37l12 4M62 41l-3 20M46 38l-12 4M36 69l34-13"/><path d="M24 30v8M20 34h8M74 22v8M70 26h8"/>'
};
const TURN = [-7, 5, -4, 8, -6, 4, -5, 7, -3];

export function render(view) {
  const read = () => { const s = store.get('stamps', {}); return Object.fromEntries(Object.entries(s).filter(([k, v]) => place(k) && v && (v.how === 'gps' || v.how === 'self'))); };
  let got = read(), away = {}, fresh = [];

  view.innerHTML = `${sign('스탬프 투어', 'stamp', '강촌에 가서 버튼을 누르면 위치를 확인하고, 가까이 있는 곳에 도장을 찍습니다.')}
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 3.4"/><feComposite in="SourceGraphic" operator="in"/></filter></svg>
  <div class="wrap">
    <div class="stamp-top">
      <div class="stamp-sum" id="sum" aria-live="polite"></div>
      <div class="btns"><button type="button" class="btn big" id="go">지금 위치로 찍기</button></div>
      <p id="status" role="status"></p>
    </div>
    <ol class="book" id="book"></ol>
    <div class="stamp-more">
      <details class="self"><summary>위치(GPS)를 쓸 수 없을 때</summary>
        <p>다녀온 곳을 직접 기록해 둘 수 있습니다. 위치를 확인하지 않은 기록이라서 도장 대신 점선 테두리로 남고, 찍은 도장 수에는 들어가지 않습니다. 나중에 그곳에서 위치로 찍으면 도장으로 바뀝니다.</p>
        <form class="btns" id="self"><label class="sr" for="which">다녀온 곳</label><select class="pick" id="which"></select><button type="submit" class="btn-line">직접 기록하기</button></form></details>
      <ul class="notes"><li>장소마다 200~600m 안에 있어야 찍히고, 위치 오차가 ${MAX_ERROR}m보다 크면 찍히지 않습니다.</li><li>위치는 이 기기에서 거리를 재는 데만 쓰고, 저장하거나 어디로 보내지 않습니다.</li><li>도장과 날짜는 이 브라우저에만 남습니다.</li></ul>
      <button type="button" class="text-btn" id="wipe" hidden>기록 모두 지우기</button>
    </div>
  </div>`;

  const status = $('#status'), go = $('#go');
  const save = () => store.set('stamps', got) ? '' : ' 이 브라우저에서는 저장이 안 돼서 창을 닫으면 사라져요.';

  function draw() {
    const gps = PLACES.filter((p) => got[p.id]?.how === 'gps').length, self = PLACES.filter((p) => got[p.id]?.how === 'self').length;
    $('#sum').innerHTML = `<p><b>${gps}</b><span>/ ${PLACES.length}</span></p><p>${gps === PLACES.length ? '아홉 곳의 도장을 모두 모았어요.' : '위치로 찍은 도장'}${self ? `<small>직접 기록 ${self}곳은 따로 셉니다.</small>` : ''}</p>`;
    $('#book').innerHTML = PLACES.map((p, i) => {
      const s = got[p.id], cls = s ? s.how : 'none';
      return `<li class="${cls}${fresh.includes(p.id) ? ' fresh' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true" style="--turn:${s ? TURN[i] : 0}deg"><circle cx="50" cy="50" r="47"/>${cls === 'gps' ? '<circle cx="50" cy="50" r="42.5"/>' : ''}<g>${ART[p.id]}</g></svg>
        <b><a href="#/places/${p.id}">${p.name}</a></b><span>${s ? s.d + (s.how === 'gps' ? ' 위치 확인' : ' 직접 기록') : p.id in away ? '여기서 직선 ' + far(away[p.id]) : '아직 안 찍음'}</span></li>`;
    }).join('');
    const left = PLACES.filter((p) => !got[p.id]);
    $('#which').innerHTML = left.map((p) => `<option value="${p.id}">${p.name}</option>`).join('') || '<option value="">모두 기록했어요</option>';
    $$('#self button, #which').forEach((x) => { x.disabled = !left.length; });
    $('#wipe').hidden = !Object.keys(got).length;
  }

  go.addEventListener('click', async () => {
    go.disabled = true; status.textContent = '위치를 찾는 중이에요.';
    try {
      const me = await locate(0);   // 지난 위치를 다시 쓰지 않습니다
      const list = PLACES.map((p) => ({ p, d: metres(me, p) })).sort((a, b) => a.d - b.d), closest = list[0];
      list.forEach((x) => { away[x.p.id] = x.d; });
      if (me.acc > MAX_ERROR && closest.d < 30000) {
        status.textContent = `위치 오차가 ${far(me.acc)}라서 찍지 않았어요. 휴대폰의 정확한 위치를 켜고 하늘이 보이는 곳에서 다시 눌러 주세요.`;
      } else {
        const hit = list.filter((x) => x.d <= NEAR[x.p.id]).map((x) => x.p), add = hit.filter((p) => got[p.id]?.how !== 'gps');
        fresh = add.map((p) => p.id);
        add.forEach((p) => { got[p.id] = { d: today(), how: 'gps' }; });
        if (add.length) status.textContent = add.map((p) => p.name).join(', ') + ' 도장을 찍었어요.' + save();
        else if (hit.length) status.textContent = hit.map((p) => p.name).join(', ') + ' 도장은 이미 찍었어요.';
        else status.textContent = `가장 가까운 곳은 ${closest.p.name}, 직선거리 ${far(closest.d)}예요. ${NEAR[closest.p.id]}m 안으로 가면 찍을 수 있어요.`;
      }
    } catch (e) { status.textContent = e.message; }
    go.disabled = false; draw(); fresh = [];
  });
  $('#self').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('#which').value;
    if (!id) return;
    got[id] = { d: today(), how: 'self' };
    toast(place(id).name + ' 직접 기록을 남겼어요.' + save());
    draw();
  });
  twice($('#wipe'), '한 번 더 누르면 지워요', () => { got = {}; save(); status.textContent = '기록을 모두 지웠어요.'; draw(); go.focus(); });
  draw();
  return { title: '스탬프 투어' };
}
