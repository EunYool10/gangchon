// 엽서 만들기
import { $ } from '../lib/dom.js';
import { PHOTOS, CARD_PHOTOS, src } from '../data/photos.js';

const TEXT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

export const html = `<div class="card-make">
    <canvas id="card-view" width="1500" height="1000" role="img" aria-label="엽서 미리보기"></canvas>
    <form class="card-form" id="card-form">
      <fieldset class="field"><legend>사진</legend><div class="card-photos">${CARD_PHOTOS.map(([id], i) => `<label><input type="radio" name="card-photo" value="${i}"${i ? '' : ' checked'}><img src="${src(id, true)}" alt="${PHOTOS[id].cap}" width="120" height="80"></label>`).join('')}</div></fieldset>
      <label class="field">글<textarea id="card-text" rows="2" maxlength="50">물깨말 강촌에 다녀왔어요.</textarea><small id="card-count"></small></label>
      <label class="field">보내는 사람<input type="text" id="card-from" maxlength="12" autocomplete="off"></label>
      <div class="btns"><button type="submit" class="btn">엽서 저장</button><button type="button" class="btn-line" id="card-share" hidden>공유</button></div>
      <p id="card-status" role="status"></p>
    </form></div>
  <p class="fine">적은 글은 어디로 보내지 않습니다. 엽서에는 사진을 찍은 사람과 이용 조건이 작게 함께 적힙니다.</p>`;

export function mount() {
  const view = $('#card-view'), ctx = view.getContext('2d'), text = $('#card-text'), from = $('#card-from');
  const status = $('#card-status'), share = $('#card-share'), cache = {};
  let now = 0;
  const load = (id) => cache[id] || (cache[id] = new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => { delete cache[id]; no(new Error('사진')); };
    im.src = src(id);
  }));
  // 띄어쓰기에서 줄을 바꾸고, 한 낱말이 너무 길면 글자에서 바꿉니다. 최대 두 줄.
  function wrap(str, max) {
    const lines = [''];
    str.split(/\s+/).filter(Boolean).forEach((w) => {
      let k = lines.length - 1;
      const joined = lines[k] ? lines[k] + ' ' + w : w;
      if (ctx.measureText(joined).width <= max) { lines[k] = joined; return; }
      if (lines[k]) { lines.push(''); k++; }
      Array.from(w).forEach((ch) => {
        if (ctx.measureText(lines[k] + ch).width > max) { lines.push(''); k++; }
        lines[k] += ch;
      });
    });
    return lines.slice(0, 2);
  }
  async function paint() {
    const pick = now, [id, y] = CARD_PHOTOS[pick], p = PHOTOS[id], msg = text.value.trim(), who = from.value.trim();
    $('#card-count').textContent = text.value.length + ' / 50자';
    try {
      const fonts = Promise.all([
        document.fonts.load('400 120px "Do Hyeon"', '강촌'),
        document.fonts.load('500 38px "Pretendard Variable"', msg + who + p.cap + p.by + p.lic + '사진드림·')
      ]).catch(() => {});
      const [im] = await Promise.all([load(id), fonts]);
      if (pick !== now) return false;        // 그사이 다른 사진을 골랐으면 그리지 않음
      const bw = 1420, bh = 745, s = Math.max(bw / im.naturalWidth, bh / im.naturalHeight), sw = bw / s, sh = bh / s;
      ctx.fillStyle = '#fbf7ec'; ctx.fillRect(0, 0, 1500, 1000);
      ctx.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) * y, sw, sh, 40, 40, bw, bh);
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      ctx.fillStyle = '#1f3a2d'; ctx.font = '400 132px "Do Hyeon", ' + TEXT; ctx.fillText('강촌', 44, 928);
      ctx.fillStyle = '#9a4f2c'; ctx.fillRect(318, 826, 3, 126);
      ctx.fillStyle = '#22251f'; ctx.font = '500 38px ' + TEXT;
      const lines = wrap(msg, 1100);
      lines.forEach((l, i) => ctx.fillText(l, 352, (lines.length > 1 ? 856 : 880) + i * 52));
      ctx.font = '500 24px ' + TEXT; ctx.fillStyle = '#565447';
      if (who) ctx.fillText(who + ' 드림', 352, 952);
      ctx.font = '500 19px ' + TEXT; ctx.textAlign = 'right';
      ctx.fillText(p.cap + ' · 사진 ' + p.by + ', ' + p.lic, 1458, 978);
      return true;
    } catch { status.textContent = '사진을 불러오지 못했어요.'; return false; }
  }
  const file = async () => await paint() && new Promise((ok) => view.toBlob(ok, 'image/jpeg', .92));

  $('#card-form').addEventListener('change', (e) => { if (e.target.name === 'card-photo') { now = +e.target.value; status.textContent = ''; paint(); } });
  text.addEventListener('input', paint);
  from.addEventListener('input', paint);
  $('#card-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const blob = await file();
    if (!blob) { status.textContent = '엽서를 만들지 못했어요.'; return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = '강촌-엽서.jpg';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    status.textContent = '엽서를 저장했어요.';
  });
  // 그림 파일을 바로 보낼 수 있는 기기에서만 공유 버튼을 보여 줍니다.
  try { share.hidden = !(navigator.canShare && navigator.canShare({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] })); } catch { /* 공유를 못 쓰는 브라우저 */ }
  share.addEventListener('click', async () => {
    try {
      const blob = await file();
      if (blob) await navigator.share({ files: [new File([blob], '강촌-엽서.jpg', { type: 'image/jpeg' })] });
    } catch (err) { if (err.name !== 'AbortError') status.textContent = '공유하지 못했어요. 저장한 뒤 보내 주세요.'; }
  });
  paint();
  return () => {};
}
