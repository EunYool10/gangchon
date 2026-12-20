// 레일바이크 타 보기: 김유정역에서 옛 강촌역까지
import { $ } from '../lib/dom.js';

const TEXT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
const SIGN = '"Do Hyeon", ' + TEXT;

export const title = '레일바이크 타 보기';
export const html = `
  <p class="lead" id="ride-how"></p>
  <canvas id="ride-view" class="ride-view" role="img" aria-label="북한강 옆 철길을 달리는 레일바이크 그림"></canvas>
  <div class="ride-map" aria-hidden="true"><i class="ride-done" id="ride-done"></i><i class="ride-now" id="ride-now"></i>
    <span class="ride-st" style="left:0">김유정역</span><span class="ride-st mid" style="left:70.6%">중간휴게소</span><span class="ride-st end" style="left:100%">옛 강촌역</span></div>
  <div class="ride-ctl">
    <div class="btns"><button type="button" class="btn big" id="ride-start" hidden>흔들어서 타기</button><button type="button" class="btn big" id="ride-pedal">페달 밟기</button>
      <div class="ride-shake" id="ride-shake" hidden><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="15" y="8" width="18" height="32" rx="2.5"/><path d="M21 35h6M9 16c-3 5-3 11 0 16M39 16c3 5 3 11 0 16"/></svg><p><b id="ride-shake-tx">휴대폰을 흔드세요</b><i class="ride-power"><i id="ride-power"></i></i></p></div>
      <button type="button" class="btn big" id="ride-train" hidden>낭만열차 타기</button><button type="button" class="btn-line" id="ride-brake">브레이크</button><button type="button" class="btn-line" id="ride-reset">처음부터</button></div>
    <dl class="ride-stat"><div><dt>지금</dt><dd id="ride-where">김유정역 탑승장</dd></div><div><dt>거리</dt><dd id="ride-dist">0.0km</dd></div><div><dt>속도</dt><dd id="ride-speed">0km/h</dd></div></dl>
  </div>
  <p class="ride-note" id="ride-note" hidden><span></span> <button type="button" class="text-btn">버튼으로 타기</button></p>
  <p class="sr" id="ride-live" role="status"></p>
  <p class="fine">구간 길이와 터널 순서는 실제 코스를 따랐고, 레일바이크와 낭만열차 모양은 사진을 보고 그렸습니다. 터널과 다리의 자리, 풍경은 그림이고 시간은 실제보다 빠르게 흐릅니다. 휴대폰의 움직임은 페달을 돌리는 데만 쓰고 저장하지 않습니다.</p>
  <p class="btns"><a class="btn-line" href="#/places/railpark">강촌레일파크 이용 안내</a></p>`;

export function mount() {
  var view = $('#ride-view'), ctx = view.getContext('2d'), off = new AbortController(), on = { signal: off.signal }, eye = null;
  var BIKE_END = 6000, TRAIN_END = 8500;   // 강촌레일파크 누리집: 레일바이크 6km + 낭만열차 2.5km
  var PPM = 2;                              // 1m를 몇 픽셀로 그릴지
  var FAST = 32;                            // 실제보다 몇 배 빠르게 흐를지
  // 순서는 누리집의 코스 소개를 따랐고, 위치와 길이는 그림에 맞춰 정했습니다.
  var TUNNELS = [
    { n: '핑크뮬리 터널', a: 900, b: 1300, bg: '#3d2c38' },
    { n: '비눗방울 터널', a: 2150, b: 2550, bg: '#21363d' },
    { n: '은하수 터널', a: 3400, b: 3800, bg: '#151b30' },
    { n: '클럽 터널', a: 4700, b: 5100, bg: '#1f1628' }
  ];
  var SIGNS = [{ n: '김유정역', at: 0 }, { n: '중간휴게소', at: BIKE_END }, { n: '옛 강촌역', at: TRAIN_END }];
  var BRIDGE = [7900, 8230];

  var W = 0, H = 0;
  var phase = 'ready';   // ready → ride → rest → train → done
  var dist = 0, speed = 0, crank = 0, clock = 0;
  var held = false, braking = false, push = 0;
  var mode = 'button', power = 0, lastShake = 0, gravity = null, wait = 0;   // mode: button(누르기) → shake(흔들기)
  var start = $('#ride-start'), shake = $('#ride-shake'), bar = $('#ride-power'), note = $('#ride-note');
  var last = 0, raf = 0, seen = true, armed = true;
  var pedal = $('#ride-pedal'), board = $('#ride-train'), brake = $('#ride-brake'), reset = $('#ride-reset');
  var where = $('#ride-where'), distOut = $('#ride-dist'), speedOut = $('#ride-speed'), live = $('#ride-live');

  // 같은 번호에는 늘 같은 값이 나오는 난수 (나무와 별의 자리가 흔들리지 않게)
  function rnd(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function tunnelAt(m) { for (var i = 0; i < TUNNELS.length; i++) if (m >= TUNNELS[i].a && m <= TUNNELS[i].b) return TUNNELS[i]; return null; }

  function fit() {
    var w = view.clientWidth;
    if (!w) return;
    var r = Math.min(window.devicePixelRatio || 1, 2);
    var h = w < 560 ? 300 : Math.max(300, Math.min(420, innerHeight - 530)), z = w < 560 ? 1.05 : h / 280;   // z: 그림을 키우는 정도
    W = w / z; H = h / z;
    view.width = Math.round(w * r); view.height = Math.round(h * r);
    view.style.height = h + 'px';
    ctx.setTransform(r * z, 0, 0, r * z, 0, 0);
    draw();
  }

  /* 풍경 */
  function ridge(off, base, amp, len, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, H);
    for (var x = 0; x <= W + 8; x += 8) {
      var k = (x + off) / len;
      ctx.lineTo(x, base - amp * (0.55 * Math.sin(k) + 0.3 * Math.sin(k * 2.3 + 1.4) + 0.15 * Math.sin(k * 5.1 + 0.6)));
    }
    ctx.lineTo(W, H); ctx.fill();
  }
  function each(off, gap, pad, fn) {   // 화면에 보이는 번호만 차례로
    for (var i = Math.floor((off - pad) / gap); i * gap < off + W + pad; i++) fn(i, i * gap - off);
  }
  function tree(x, y, s, c) {
    ctx.fillStyle = '#5d5145'; ctx.fillRect(x - 1.5, y - 8 * s, 3, 8 * s);
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(x, y - 17 * s, 8 * s, 12 * s, 0, 0, 7); ctx.fill();
  }
  function scenery(cam, rail) {
    ctx.fillStyle = '#e4e9da'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f6f4e6';
    each(cam * 0.02, 330, 120, function (i, x) { var cy = 34 + rnd(i + 60) * 40, cx = x + rnd(i + 61) * 120; [[0, 0, 34], [-30, 6, 22], [32, 5, 26]].forEach(function (c) { ctx.beginPath(); ctx.ellipse(cx + c[0], cy + c[1], c[2], c[2] * .36, 0, 0, 7); ctx.fill(); }); });
    ridge(cam * 0.04, rail - 130, 34, 150, '#bccabb');
    ridge(cam * 0.09 + 400, rail - 98, 30, 105, '#8ea894');
    ctx.fillStyle = '#8fb0b0'; ctx.fillRect(0, rail - 76, W, 46);
    ctx.fillStyle = '#b6cfca';
    each(cam * 0.22, 46, 60, function (i, x) { ctx.fillRect(x + rnd(i) * 30, rail - 70 + rnd(i + 90) * 32, 14 + rnd(i + 7) * 22, 2); });
    ctx.fillStyle = '#7b9a78'; ctx.fillRect(0, rail - 34, W, 40);
    each(cam * 0.6, 74, 60, function (i, x) {
      if (rnd(i + 31) < 0.28) return;
      tree(x + rnd(i) * 40, rail - 26, 0.8 + rnd(i + 5) * 0.6, rnd(i + 12) > 0.5 ? '#5f8463' : '#6f9268');
    });
  }
  function track(cam, rail) {
    ctx.fillStyle = '#b9b3a6'; ctx.fillRect(0, rail + 2, W, 18);
    ctx.fillStyle = '#6d6257'; each(cam, 18, 20, function (i, x) { ctx.fillRect(x, rail + 4, 9, 5); });
    ctx.fillStyle = '#4b4a47'; ctx.fillRect(0, rail, W, 3);
    ctx.fillStyle = '#6f8f6a'; ctx.fillRect(0, rail + 20, W, H);
    ctx.strokeStyle = '#5b7b58'; ctx.lineWidth = 1.5;
    each(cam * 1.2, 23, 20, function (i, x) {
      var gx = x + rnd(i) * 16, gy = rail + 30 + rnd(i + 3) * 22;
      ctx.beginPath(); ctx.moveTo(gx - 3, gy - 6); ctx.lineTo(gx, gy); ctx.lineTo(gx + 3, gy - 7); ctx.stroke();
    });
  }
  function bridge(cam, rail) {
    var x0 = BRIDGE[0] * PPM - cam, x1 = BRIDGE[1] * PPM - cam, i;
    if (x1 < -40 || x0 > W + 40) return;
    ctx.fillStyle = '#8fb0b0'; ctx.fillRect(x0, rail + 18, x1 - x0, H);
    ctx.fillStyle = '#b6cfca'; for (i = 0; i < (x1 - x0) / 40; i++) ctx.fillRect(x0 + i * 40 + rnd(i) * 16, rail + 36 + rnd(i + 2) * 22, 18, 2);
    ctx.fillStyle = '#b7ab92'; for (i = x0 + 60; i < x1 - 40; i += 190) { ctx.fillRect(i, rail + 24, 34, H); ctx.fillRect(i - 5, rail + 24, 44, 6); }
    ctx.fillStyle = '#8a3a30'; ctx.fillRect(x0 - 8, rail + 3, x1 - x0 + 16, 22);
    ctx.fillStyle = '#6f2b25'; for (i = x0; i < x1; i += 26) ctx.fillRect(i, rail + 3, 3, 22);
    ctx.fillStyle = '#4b4a47'; ctx.fillRect(x0 - 8, rail, x1 - x0 + 16, 3);
  }
  function sign(s, cam, rail) {
    var x = s.at * PPM - cam;
    if (x < -320 || x > W + 320) return;
    ctx.fillStyle = '#a9a69d'; ctx.fillRect(x - 110, rail - 8, 300, 10);
    ctx.save();                             // 역명판이 레일바이크나 기차에 가리지 않는 자리
    if (s.at === TRAIN_END) { x -= 90; ctx.fillStyle = '#4b4a47'; ctx.fillRect(x - 40, rail - 62, 3, 54); ctx.fillRect(x + 37, rail - 62, 3, 54); ctx.translate(0, -46); } else x += 125;
    ctx.fillStyle = '#4b4a47'; ctx.fillRect(x - 40, rail - 62, 3, 54); ctx.fillRect(x + 37, rail - 62, 3, 54);
    ctx.fillStyle = '#fffdf7'; ctx.fillRect(x - 58, rail - 98, 116, 40);
    ctx.fillStyle = '#1f3a2d'; ctx.fillRect(x - 58, rail - 66, 116, 8);
    ctx.fillStyle = '#1f3a2d'; ctx.font = '400 20px ' + SIGN; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(s.n, x, rail - 81);
    ctx.restore();
  }

  /* 터널 */
  function inside(t, i, x0, x1, top, rail) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, top, x1 - x0, rail - top + 20); ctx.clip();
    ctx.fillStyle = t.bg; ctx.fillRect(x0, top, x1 - x0, rail - top + 20);
    var from = Math.max(0, -x0), to = Math.min(x1 - x0, W - x0), k, x;
    if (i === 0) {                         // 핑크뮬리
      for (k = Math.floor(from / 9); k * 9 < to; k++) {
        x = x0 + k * 9 + rnd(k) * 6;
        var h = 26 + rnd(k + 4) * 30, sway = Math.sin(clock * 1.3 + k * 0.5) * 3;
        ctx.strokeStyle = ['#e7a3bf', '#d77fa5', '#f0bfd2'][k % 3]; ctx.lineWidth = 2;
        for (var b = -2; b <= 2; b++) { ctx.beginPath(); ctx.moveTo(x, rail); ctx.quadraticCurveTo(x + b * 2, rail - h * 0.6, x + b * 6 + sway, rail - h); ctx.stroke(); }
      }
    } else if (i === 1) {                  // 비눗방울
      for (k = Math.floor(from / 17); k * 17 < to; k++) {
        var r = 3 + rnd(k + 8) * 9, span = rail - top + 20;
        x = x0 + k * 17 + Math.sin(clock + k) * 5;
        var y = rail - ((rnd(k) * span + clock * (10 + rnd(k + 2) * 14)) % span);
        ctx.strokeStyle = ['rgba(255,255,255,.75)', 'rgba(170,220,232,.8)', 'rgba(240,190,210,.8)'][k % 3]; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, r * 0.65, 3.6, 4.6); ctx.stroke();
      }
    } else if (i === 2) {                  // 은하수
      for (k = Math.floor(from / 4); k * 4 < to; k++) {
        x = x0 + k * 4;
        var wave = top + 48 + Math.sin(x / 130 - x0 / 130) * 22;
        var near = rnd(k) < 0.6;
        var sy = near ? wave + (rnd(k + 1) - 0.5) * 34 : top + rnd(k + 1) * (rail - top - 8);
        ctx.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(clock * 0.8 + k));
        ctx.fillStyle = k % 7 === 0 ? '#f4dfae' : near ? '#cfd6f7' : '#ffffff';
        ctx.beginPath(); ctx.arc(x, sy, near ? 1.1 : 0.8 + rnd(k + 6) * 1.1, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {                               // 클럽
      for (k = Math.floor(from / 64) - 1; k * 64 < to + 64; k++) {
        x = x0 + k * 64 + 32;
        var lean = Math.sin(clock * 0.9 + k * 1.7) * 60;
        ctx.globalAlpha = 0.3; ctx.fillStyle = ['#e4575c', '#49a9d4', '#f0c252', '#79c188'][((k % 4) + 4) % 4];
        ctx.beginPath(); ctx.moveTo(x - 3, top); ctx.lineTo(x + 3, top); ctx.lineTo(x + lean + 34, rail); ctx.lineTo(x + lean - 34, rail); ctx.fill();
        ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, top + 3, 4, 0, 7); ctx.fill();
      }
    }
    ctx.restore();
  }
  function tunnel(t, i, cam, rail) {
    var x0 = t.a * PPM - cam, x1 = t.b * PPM - cam, top = rail - 112;
    if (x1 < -160 || x0 > W + 160) return;
    ctx.fillStyle = '#64836a';             // 터널이 지나는 산
    ctx.beginPath();
    ctx.moveTo(x0 - 130, rail + 2); ctx.quadraticCurveTo(x0 - 60, rail - 110, x0 + 10, top - 46);
    ctx.quadraticCurveTo((x0 + x1) / 2, top - 96, x1 - 10, top - 46); ctx.quadraticCurveTo(x1 + 60, rail - 110, x1 + 130, rail + 2);
    ctx.fill();
    inside(t, i, x0, x1, top, rail);
    ctx.fillStyle = '#9c988c';             // 입구와 천장의 돌
    ctx.fillRect(x0 - 12, top - 12, x1 - x0 + 24, 12); ctx.fillRect(x0 - 12, top, 12, rail - top + 2); ctx.fillRect(x1, top, 12, rail - top + 2);
    ctx.fillStyle = '#fff'; ctx.font = '700 15px ' + TEXT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(t.n, Math.min(Math.max(x0 + 12, 14), x1 - 110), top - 28);
  }

  /* 레일바이크: 빨간 차체와 아치 지붕, 앞뒤로 앉은 두 사람 */
  function limb(x1, y1, x2, y2, len, side) {  // 두 마디(허벅지, 종아리)가 만나는 무릎 자리
    var dx = x2 - x1, dy = y2 - y1, d = Math.min(Math.hypot(dx, dy), len * 2 - 0.1);
    var h = Math.sqrt(len * len - d * d / 4), m = Math.hypot(dx, dy) || 1;
    return [x1 + dx / 2 + side * dy / m * h, y1 + dy / 2 - side * dx / m * h];
  }
  function rider(x, y, coat, hair) {
    var hip = [x, y - 29], hub = [x + 21, y - 19];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [Math.PI, 0].forEach(function (add, far) {
      var fx = hub[0] + Math.cos(crank + add) * 6, fy = hub[1] + Math.sin(crank + add) * 6;
      var knee = limb(hip[0], hip[1], fx, fy, 15, 1);
      ctx.strokeStyle = far === 0 ? '#27302f' : '#3b4746'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(knee[0], knee[1]); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.fillStyle = '#22251f'; ctx.fillRect(fx - 3, fy - 1, 8, 4);
    });
    ctx.strokeStyle = coat; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(x, y - 33); ctx.lineTo(x + 2, y - 47); ctx.stroke();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 3, y - 48); ctx.lineTo(x + 12, y - 40); ctx.lineTo(x + 20, y - 42); ctx.stroke();
    ctx.fillStyle = '#e6ba95'; ctx.beginPath(); ctx.arc(x + 4, y - 61, 6.6, 0, 7); ctx.fill();
    ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(x + 3, y - 63, 7, Math.PI * .75, Math.PI * 1.95); ctx.fill();
  }
  function bike(x, y) {
    ctx.lineCap = 'round'; ctx.strokeStyle = '#23211e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 46, y - 22); ctx.quadraticCurveTo(x - 58, y - 56, x - 49, y - 84); ctx.moveTo(x + 46, y - 20); ctx.quadraticCurveTo(x + 58, y - 52, x + 51, y - 82); ctx.stroke();
    ctx.fillStyle = '#23211e';               // 의자
    [-22, 14].forEach(function (s) { ctx.fillRect(x + s - 9, y - 27, 18, 5); ctx.fillRect(x + s - 13, y - 50, 4, 27); });
    rider(x - 22, y, '#2f5442', '#2b2522'); rider(x + 14, y, '#d9902f', '#4a3527');
    ctx.fillStyle = '#d8402f';               // 차체
    ctx.beginPath(); ctx.moveTo(x - 54, y - 26); ctx.lineTo(x - 36, y - 26); ctx.lineTo(x - 33, y - 12); ctx.lineTo(x + 34, y - 12); ctx.lineTo(x + 40, y - 28); ctx.lineTo(x + 56, y - 24); ctx.lineTo(x + 56, y - 7); ctx.lineTo(x - 54, y - 7); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(x + 42, y - 22, 11, 8);
    ctx.fillStyle = '#d8402f';               // 아치 지붕
    ctx.beginPath(); ctx.moveTo(x - 54, y - 80); ctx.quadraticCurveTo(x - 4, y - 110, x + 56, y - 78); ctx.lineTo(x + 54, y - 74); ctx.quadraticCurveTo(x - 4, y - 104, x - 53, y - 75); ctx.fill();
    ctx.fillStyle = '#ee7d6b'; ctx.beginPath(); ctx.moveTo(x - 54, y - 80); ctx.quadraticCurveTo(x - 4, y - 110, x + 56, y - 78); ctx.quadraticCurveTo(x - 4, y - 103, x - 54, y - 80); ctx.fill();
    [-34, 36].forEach(function (s) {
      ctx.fillStyle = '#3a3936'; ctx.beginPath(); ctx.arc(x + s, y - 8, 8, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9c6bd'; ctx.beginPath(); ctx.arc(x + s, y - 8, 3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c9c6bd'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x + s - Math.cos(crank * 2) * 7, y - 8 - Math.sin(crank * 2) * 7); ctx.lineTo(x + s + Math.cos(crank * 2) * 7, y - 8 + Math.sin(crank * 2) * 7); ctx.stroke();
    });
  }
  /* 낭만열차: 파란 기관차, 노란 개방형 객차, 빨간 객차 (x: 맨 앞) */
  function wheels(l, at, y) { at.forEach(function (w) { ctx.fillStyle = '#2e2d2a'; ctx.beginPath(); ctx.arc(l + w, y - 7, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#8b887f'; ctx.beginPath(); ctx.arc(l + w, y - 7, 2.4, 0, 7); ctx.fill(); }); }
  function person(px, py, k) { ctx.fillStyle = ['#2f5442', '#d9902f', '#35618a', '#9a4f2c'][k % 4]; ctx.fillRect(px - 6, py + 4, 12, 9); ctx.fillStyle = '#e6ba95'; ctx.beginPath(); ctx.arc(px, py, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#3a2d24'; ctx.beginPath(); ctx.arc(px - .5, py - 1.5, 5.2, Math.PI * .85, Math.PI * 2); ctx.fill(); }
  function train(x, y) {
    var l = x - 150, k;
    wheels(l, [26, 50, 104, 128], y);        // 기관차
    ctx.fillStyle = '#c9c9c2'; ctx.fillRect(l, y - 16, 150, 5);
    ctx.fillStyle = '#26406f'; ctx.fillRect(l, y - 48, 92, 34); ctx.fillRect(l + 92, y - 40, 56, 26);
    ctx.fillStyle = '#e8e6dc'; ctx.fillRect(l + 92, y - 72, 52, 33);
    ctx.fillStyle = '#33454d'; ctx.fillRect(l + 98, y - 67, 14, 16); ctx.fillRect(l + 124, y - 67, 15, 16);
    ctx.fillStyle = '#6f7470'; ctx.beginPath(); ctx.moveTo(l + 86, y - 71); ctx.quadraticCurveTo(l + 118, y - 86, l + 150, y - 71); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(l + 112, y - 35, 32, 14);
    ctx.fillStyle = '#c23b2a'; ctx.font = '700 9px ' + TEXT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Rail Park', l + 128, y - 27.5);
    ctx.fillStyle = '#fffaf0'; ctx.font = '700 11px ' + TEXT; ctx.fillText('ROMANCE TRAIN', l + 46, y - 31);
    l -= 178;                                // 노란 개방형 객차
    wheels(l, [24, 46, 124, 146], y);
    ctx.fillStyle = '#8f2c2a'; ctx.fillRect(l, y - 18, 170, 7);
    for (k = 0; k < 6; k++) if (rnd(k + 3) > .25) person(l + 20 + k * 27, y - 48, k);
    ctx.fillStyle = '#f4eedd'; for (k = 0; k < 28; k++) ctx.fillRect(l + 3 + k * 6, y - 36, 2, 18);
    ctx.fillStyle = '#d6a233'; ctx.fillRect(l, y - 38, 170, 4); ctx.fillRect(l, y - 20, 170, 4); for (k = 0; k < 7; k++) ctx.fillRect(l + k * 27.6, y - 76, 4, 58);
    ctx.fillStyle = '#b9bab2'; ctx.fillRect(l - 4, y - 82, 178, 7);
    l -= 178;                                // 빨간 객차
    wheels(l, [24, 46, 124, 146], y);
    ctx.fillStyle = '#a42a35'; ctx.fillRect(l, y - 76, 170, 64);
    ctx.fillStyle = '#b9bab2'; ctx.fillRect(l - 4, y - 83, 178, 8);
    ctx.fillStyle = '#d6a233'; ctx.fillRect(l, y - 32, 170, 2); ctx.fillRect(l, y - 27, 170, 2);
    for (k = 0; k < 6; k++) { ctx.fillStyle = '#f4eedd'; ctx.fillRect(l + 7 + k * 27, y - 69, 22, 29); ctx.fillStyle = '#3c5157'; ctx.fillRect(l + 9 + k * 27, y - 67, 18, 25); if (rnd(k + 11) > .4) { ctx.save(); ctx.beginPath(); ctx.rect(l + 9 + k * 27, y - 67, 18, 25); ctx.clip(); person(l + 18 + k * 27, y - 54, k + 1); ctx.restore(); } }
  }

  function draw() {
    if (!W) return;
    var rail = H - 62, onTrain = phase === 'train' || phase === 'done';
    var at = onTrain ? Math.min(W * 0.72, 420) : Math.min(W * 0.34, 250);
    var cam = dist * PPM - at;
    scenery(cam, rail);
    TUNNELS.forEach(function (t, i) { tunnel(t, i, cam, rail); });
    track(cam, rail); bridge(cam, rail);
    SIGNS.forEach(function (s) { sign(s, cam, rail); });
    if (onTrain) train(at, rail); else bike(at, rail);
  }

  function say(text) { live.textContent = text; }
  var lastWhere = '';
  function report() {
    var t = tunnelAt(dist), text;
    if (phase === 'ready') text = '김유정역 탑승장';
    else if (phase === 'rest') text = '중간휴게소';
    else if (phase === 'train') text = '낭만열차 안';
    else if (phase === 'done') text = '옛 강촌역 도착';
    else text = t ? t.n : '북한강 옆 철길';
    if (text !== lastWhere) {
      lastWhere = text; where.textContent = text;
      if (phase === 'rest') say('6km를 달려 중간휴게소에 도착했습니다. 낭만열차로 갈아타세요.');
      else if (phase === 'done') say('옛 강촌역에 도착했습니다. 김유정역까지는 무료 셔틀버스로 돌아갑니다.');
      else if (phase !== 'ready') say(text);
    }
    distOut.textContent = (dist / 1000).toFixed(1) + 'km';
    speedOut.textContent = Math.round(speed) + 'km/h';
    var p = dist / TRAIN_END * 100;
    $('#ride-done').style.width = p + '%'; $('#ride-now').style.left = p + '%';
  }
  function setPhase(p) {
    phase = p;
    var focused = document.activeElement;
    buttons();
    board.hidden = p !== 'rest';
    brake.hidden = !(p === 'ready' || p === 'ride');
    if (p === 'rest' && focused === pedal) { armed = !held; board.focus({ preventScroll: true }); }
    if (p === 'done' && (focused === board || focused === document.body)) reset.focus({ preventScroll: true });
    report();
  }

  function step(now) {
    raf = 0;
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    clock += dt;
    if (phase === 'ride') {
      push = Math.max(0, push - dt);
      power *= Math.exp(-dt * 2.6);         // 흔들기를 멈추면 페달도 멈춥니다
      var leg = mode === 'shake' ? power : held || push > 0 ? 1 : 0;
      speed += 14 * leg * dt * (1 - speed / 20);
      speed -= (braking ? 18 : 2.2) * dt;
      speed = Math.max(0, Math.min(speed, 3 + (BIKE_END - dist) * 0.09));
      crank += speed * dt * 0.55;
      dist += speed / 3.6 * dt * FAST;
      if (dist >= BIKE_END - 0.5) { dist = BIKE_END; speed = 0; setPhase('rest'); }
    } else if (phase === 'train') {
      speed = Math.min(speed + 10 * dt, 30, 3 + (TRAIN_END - dist) * 0.06);
      dist += speed / 3.6 * dt * FAST;
      if (dist >= TRAIN_END - 0.5) { dist = TRAIN_END; speed = 0; setPhase('done'); }
    }
    report(); draw();
    run();
  }
  function run() {
    var moving = phase === 'train' || (phase === 'ride' && (held || push > 0 || power > 0.03 || speed > 0.01 || tunnelAt(dist)));
    if (!raf && moving && seen && !document.hidden) raf = requestAnimationFrame(step);
  }
  function wake() { if (!raf) { last = performance.now(); run(); } }

  /* 흔들어서 타기: 자이로(회전 속도)와 가속도로 얼마나 흔드는지 잽니다. */
  var canShake = 'DeviceMotionEvent' in window && matchMedia('(pointer: coarse)').matches;
  function buttons() {
    var riding = phase === 'ready' || phase === 'ride';
    start.hidden = !(riding && mode === 'ask');
    shake.hidden = !(riding && mode === 'shake');
    pedal.hidden = !(riding && mode === 'button');
  }
  function setMode(m) {
    mode = m; power = 0; buttons();
    $('#ride-how').textContent = (m === 'button' ? '‘페달 밟기’를 누르고 있으면 달립니다.' + (canShake ? '' : ' 휴대폰에서는 휴대폰을 흔들어서 탑니다.') : '휴대폰을 흔들면 페달이 돌아갑니다. 세게 흔들수록 빨라집니다.') + ' 터널 네 곳을 지나 중간휴게소에서 낭만열차로 갈아타면 옛 강촌역입니다.';
  }
  function tell(text) { note.hidden = !text; note.firstChild.textContent = text; }
  function moved(e) {
    var g = e.rotationRate, a = e.accelerationIncludingGravity, p = 0;
    if (g && g.alpha !== null) p = (Math.hypot(g.alpha || 0, g.beta || 0, g.gamma || 0) - 70) / 260;
    if (a && a.x !== null) {                // 중력을 빼고 남은 움직임
      if (!gravity) gravity = [a.x, a.y, a.z];
      gravity = gravity.map(function (v, i) { return v * .9 + [a.x, a.y, a.z][i] * .1; });
      p = Math.max(p, (Math.hypot(a.x - gravity[0], a.y - gravity[1], a.z - gravity[2]) - 3) / 11);
    } else if (!g || g.alpha === null) return;
    if (!wait) { wait = 1; lastShake = performance.now(); }   // 센서가 살아 있음
    p = Math.max(0, Math.min(1, p));
    if (p > power) power = p;
    if (p > .08 && (phase === 'ready' || phase === 'ride')) {
      lastShake = performance.now(); tell('');
      if (phase === 'ready') setPhase('ride');
      wake();
    }
  }
  var meter = 0;
  function watch() {                        // 흔드는 세기 표시, 오래 안 움직이면 다른 방법 안내
    var now = performance.now(), riding = phase === 'ready' || phase === 'ride';
    if (!raf) power *= .7;
    bar.style.width = Math.round(power * 100) + '%';
    $('#ride-shake-tx').textContent = power > .7 ? '힘차게 달리는 중' : power > .15 ? '페달이 돌아가요' : '휴대폰을 흔드세요';
    if (riding && now - lastShake > 9000) tell(wait ? '움직임이 느껴지지 않아요.' : '이 기기에서는 움직임 센서를 쓸 수 없어요.');
  }
  function stopShake() { window.removeEventListener('devicemotion', moved); clearInterval(meter); meter = 0; }
  start.addEventListener('click', function () {
    var ask = DeviceMotionEvent.requestPermission ? DeviceMotionEvent.requestPermission() : Promise.resolve('granted');   // 아이폰은 허락을 받아야 합니다
    ask.then(function (r) {
      if (off.signal.aborted) return;
      if (r !== 'granted') throw r;
      window.addEventListener('devicemotion', moved, on);
      wait = 0; lastShake = performance.now() - 5000; meter = setInterval(watch, 120);
      setMode('shake'); say('휴대폰을 흔들면 달립니다.');
      view.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function () { setMode('button'); tell('움직임 센서를 허용하지 않아서 버튼으로 탑니다.'); $('button', note).hidden = true; });
  });
  $('button', note).addEventListener('click', function () { stopShake(); setMode('button'); tell(''); pedal.focus({ preventScroll: true }); });

  function press(on) {
    held = on;
    if (on) { if (phase === 'ready') setPhase('ride'); wake(); }
    pedal.classList.toggle('down', on);
  }
  pedal.addEventListener('pointerdown', function (e) { if (e.button === 0) press(true); });
  pedal.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(true); });
  pedal.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  // 누르고 있을 수 없는 입력(화면 읽기 프로그램 등)은 한 번 누를 때마다 조금씩 나아갑니다.
  pedal.addEventListener('click', function () { push = 1; if (phase === 'ready') setPhase('ride'); wake(); });
  ['pointerup', 'pointercancel', 'blur'].forEach(function (n) { window.addEventListener(n, function () { press(false); braking = false; }, on); });
  window.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { press(false); braking = false; setTimeout(function () { armed = true; }, 60); } }, on);
  brake.addEventListener('pointerdown', function () { braking = true; });
  brake.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') braking = true; });
  brake.addEventListener('click', function () { speed = Math.max(0, speed - 4); push = 0; report(); });
  board.addEventListener('click', function () { if (!armed) return; speed = 0; setPhase('train'); wake(); });
  reset.addEventListener('click', function () { dist = 0; speed = 0; push = 0; power = 0; lastShake = performance.now(); setPhase('ready'); say(''); draw(); });

  eye = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) wake(); });
  eye.observe(view);
  document.addEventListener('visibilitychange', wake, on);
  window.addEventListener('resize', fit, on);
  setMode(canShake ? 'ask' : 'button');
  report(); fit();
  document.fonts.load('400 18px "Do Hyeon"', '김유정역중간휴게소옛강촌').then(draw, function () {});
  return function () { off.abort(); stopShake(); eye.disconnect(); cancelAnimationFrame(raf); seen = false; };
}
