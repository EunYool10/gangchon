// 서비스 아이디어: 옛 강촌역 AR 안내 (체험판)
import { $, $$ } from '../lib/dom.js';

// [제목, 설명, 왼쪽 %, 위 %]
const PINS = [
  ['비둘기호 열차', '1984년 6월, 강촌역 앞을 지나던 비둘기호 열차입니다. 1939년부터 2010년까지 이 강가의 역에 경춘선 열차가 섰습니다.', 57, 63],
  ['옛 강촌역 앞', '1970~80년대 대학생들이 기차를 타고 MT를 오던 강촌역 앞입니다. 2010년 역이 600m쯤 떨어진 새 자리로 옮겨 간 뒤, 지금은 레일바이크 낭만열차가 옛 강촌역에 도착합니다.', 37, 44],
  ['북한강', '강촌을 감싸고 흐르는 북한강입니다. 강촌의 옛 이름 ‘물깨말’은 물가에 있는 마을이라는 뜻입니다.', 84, 52]
];

export const html = `
  <p class="lead">옛 강촌역 자리에서 휴대폰 카메라를 비추면, 기차가 서던 시절의 사진을 지금 풍경 위에 겹쳐 보여 주는 증강현실(AR) 서비스입니다. 지금 강촌에 있는 서비스가 아니라, 강촌을 조사하면서 있으면 좋겠다고 생각한 아이디어입니다.</p>
  <div class="ar">
    <div class="ar-view" id="ar-view">
      <video id="ar-video" playsinline muted hidden></video>
      <img id="ar-photo" src="images/old-1984.webp" width="1100" height="1368" alt="1984년 6월, 강촌역 앞을 지나는 비둘기호 열차">
      ${PINS.map((p, i) => `<button type="button" class="ar-pin" style="left:${p[2]}%;top:${p[3]}%" aria-label="${i + 1}번 ${p[0]} 설명 보기">${i + 1}</button>`).join('')}
    </div>
    <div class="ar-side">
      <h2>체험해 보기</h2>
      <p>카메라를 켜면 지금 보이는 장면 위에 1984년 사진이 겹쳐집니다. 막대를 움직여 옛 사진을 흐리게 하거나 진하게 할 수 있습니다.</p>
      <button type="button" class="btn" id="ar-cam">카메라 켜기</button>
      <div class="field"><label for="ar-mix">옛 사진 겹치기 <output id="ar-mix-out" for="ar-mix">100%</output></label><input type="range" id="ar-mix" min="0" max="100" value="100"><span class="ar-ends" aria-hidden="true"><i>지금</i><i>1984년</i></span></div>
      <div class="ar-info" id="ar-info" aria-live="polite"><b>사진 위 번호를 눌러 보세요</b><p>번호마다 그 자리의 이야기가 나옵니다.</p></div>
      <p id="ar-status" role="status"></p>
      <p class="fine">카메라 화면은 이 기기에서만 보이고, 저장하거나 어디로 보내지 않습니다. 사진: Konarail, CC BY-SA 4.0</p>
    </div>
  </div>
  <div class="ar-more prose">
    <div><h2>왜 필요할까</h2><p>강촌역은 1939년부터 2010년까지 북한강 가에 있었고, 1970~80년대에는 대학생들이 기차를 타고 MT를 오던 곳이었습니다. 2010년 복선전철이 놓이면서 역은 새 자리로 옮겨 갔고, 지금 옛 강촌역에는 경춘선 열차 대신 낭만열차가 도착합니다. 옛 역을 찾은 사람이 그 자리에서 기차가 서던 시절을 볼 수 있으면 좋겠다고 생각했습니다.</p></div>
    <div><h2>어떻게 동작할까</h2><ol class="steps"><li>옛 강촌역에서 휴대폰 카메라를 켭니다.</li><li>위치(GPS)와 방향 센서로 지금 어디를 보고 있는지 알아냅니다.</li><li>그 자리에서 찍힌 옛 사진을 카메라 화면 위에 겹쳐 보여 줍니다.</li><li>사진 속 번호를 누르면 그 자리의 이야기가 나옵니다.</li></ol></div>
    <table class="info"><caption>서비스 정보</caption><tbody>
      <tr><th scope="row">쓰는 기술</th><td>증강현실(AR), 위치 정보(GPS), 방향 센서</td></tr>
      <tr><th scope="row">쓰는 곳</th><td>옛 강촌역 (레일바이크에서 내린 뒤)</td></tr>
      <tr><th scope="row">체험판</th><td>카메라 겹쳐 보기와 설명 보기가 됩니다. 위치와 방향에 맞춰 사진을 바꾸는 기능은 들어 있지 않습니다.</td></tr>
      <tr><th scope="row">더할 것</th><td>연도를 고르면 그해의 사진과 이야기로 바뀌기 (1939년 역 개업, 1972년 출렁다리, 2012년 레일바이크)</td></tr></tbody></table>
  </div>`;

export function mount() {
  const view = $('#ar-view'), video = $('#ar-video'), img = $('#ar-photo'), mix = $('#ar-mix'), cam = $('#ar-cam'), status = $('#ar-status');
  const pins = $$('.ar-pin', view);
  let stream = null, gone = false;
  const set = (v) => {
    mix.value = v; $('#ar-mix-out').textContent = v + '%'; img.style.opacity = v / 100;
    view.classList.toggle('pins-off', v < 35);   // 옛 사진이 흐려지면 번호도 숨깁니다
  };
  mix.addEventListener('input', () => set(+mix.value));
  pins.forEach((b, i) => b.addEventListener('click', () => {
    pins.forEach((x) => x.classList.toggle('on', x === b));
    $('#ar-info').innerHTML = `<b>${i + 1}. ${PINS[i][0]}</b><p>${PINS[i][1]}</p>`;
  }));
  const stop = () => {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null; video.srcObject = null; video.hidden = true; cam.textContent = '카메라 켜기'; set(100);
  };
  cam.addEventListener('click', async () => {
    if (stream) { stop(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { status.textContent = '이 브라우저에서는 카메라를 쓸 수 없어요. 사진만 볼 수 있어요.'; return; }
    cam.disabled = true; status.textContent = '카메라를 켜는 중이에요.';
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      if (gone) { s.getTracks().forEach((t) => t.stop()); return; }
      stream = s; video.srcObject = s; video.hidden = false; video.play().catch(() => {});
      cam.textContent = '카메라 끄기'; status.textContent = ''; set(50);
    } catch (e) {
      status.textContent = e.name === 'NotAllowedError' ? '카메라 사용을 허용하지 않아서 사진만 보여 드려요.' : '카메라를 켜지 못했어요. 사진만 볼 수 있어요.';
    }
    cam.disabled = false;
  });
  const hide = () => { if (stream) stop(); };
  addEventListener('pagehide', hide);
  return () => { gone = true; hide(); removeEventListener('pagehide', hide); };
}
