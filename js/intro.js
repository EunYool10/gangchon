// 인트로: 강가 승강장에 서서 지나가는 기차를 눈으로 따라가는 장면.
// 장면 속 물건마다 미터 단위 자리가 있고, 카메라가 움직이면 원근에 맞춰 다시 그립니다.
import { $ } from './lib/dom.js';

const END = 6.4, COPY = 4.6;            // 초: 다음 화면으로 넘어가는 때, 문구가 나오는 때
const SPEED = 44, FROM = -94;           // 기차 속도(m/초)와 처음 자리(m)
const NEAR = 5.6, FAR = 8.4;            // 기차 옆면의 앞뒤 자리(m)
const CARS = [14, 20, 20, 20], GAP = .8;
const LENGTH = CARS.reduce((a, b) => a + b + GAP, 0);

const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const soft = (k) => k * k * (3 - 2 * k);
const noise = (x) => { const i = Math.floor(x); return rnd(i) + (rnd(i + 1) - rnd(i)) * soft(x - i); };
const hills = (x) => noise(x) * .55 + noise(x * 2.3 + 40) * .27 + noise(x * 5.1 + 80) * .13 + noise(x * 11 + 9) * .05;
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
const MIST = [214, 205, 178];

export function play(done) {
  const root = document.documentElement, el = $('#intro'), cv = $('#intro-canvas'), ctx = cv.getContext('2d'), copy = $('#intro-copy');
  const rest = [...document.body.children].filter((x) => x !== el && x.tagName !== 'SCRIPT');
  const cam = { x: 0, y: 2.3, yaw: 0, sin: 0, cos: 1, f: 800, hor: 0 };
  let W = 0, H = 0, t = 0, last = 0, raf = 0, over = false, half = 0, shade = null, puff = null;

  try { sessionStorage.setItem('gangchon:intro', '1'); } catch { /* 저장을 막아 둔 브라우저 */ }
  copy.classList.remove('on');
  rest.forEach((x) => { x.inert = true; });

  function close(wait) {
    if (over) return;
    over = true;
    removeEventListener('resize', fit); removeEventListener('keydown', key);
    $('#intro-skip').removeEventListener('click', skip);
    rest.forEach((x) => { x.inert = false; });
    root.classList.add('intro-end');
    setTimeout(() => { cancelAnimationFrame(raf); done(); }, wait);
  }
  const skip = () => close(500);
  const key = (e) => { if (e.key === 'Escape') skip(); };

  function fit() {
    W = innerWidth; H = innerHeight;
    const r = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * r); cv.height = Math.round(H * r);
    ctx.setTransform(r, 0, 0, r, 0, 0);
    cam.f = Math.max(W, H) * (W > H ? .62 : .56);
    half = Math.atan(W / 2 / cam.f);
    shade = ctx.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .35, W / 2, H * .55, Math.hypot(W, H) * .62);
    shade.addColorStop(0, 'rgba(14,24,20,0)'); shade.addColorStop(1, 'rgba(14,24,20,.62)');
    if (!puff) {                          // 안개 한 덩이
      puff = document.createElement('canvas'); puff.width = puff.height = 128;
      const c = puff.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(236,228,204,.55)'); g.addColorStop(.5, 'rgba(236,228,204,.2)'); g.addColorStop(1, 'rgba(236,228,204,0)');
      c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    }
  }

  /* 원근: 세상의 점을 화면의 점으로 */
  const turn = (x, y, z) => { const dx = x - cam.x; return [dx * cam.cos - z * cam.sin, y - cam.y, dx * cam.sin + z * cam.cos]; };
  const flat = (v) => [W / 2 + cam.f * v[0] / v[2], cam.hor - cam.f * v[1] / v[2]];
  function shape(points, fill) {
    const v = points.map((p) => turn(p[0], p[1], p[2])), out = [];
    for (let i = 0; i < v.length; i++) {    // 카메라 뒤로 넘어간 부분은 잘라 냅니다
      const a = v[i], b = v[(i + 1) % v.length], ia = a[2] > .2, ib = b[2] > .2;
      if (ia) out.push(a);
      if (ia !== ib) { const k = (.2 - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, .2]); }
    }
    if (out.length < 3) return;
    ctx.fillStyle = fill; ctx.beginPath();
    out.forEach((p, i) => { const s = flat(p); if (i) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); });
    ctx.fill();
  }
  const side = (x0, x1, y0, y1, fill, z = NEAR) => shape([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], fill);
  const ground = (z0, z1, y, fill, r = 400) => shape([[cam.x - r, y, z0], [cam.x + r, y, z0], [cam.x + r, y, z1], [cam.x - r, y, z1]], fill);
  const spot = (x, y, z) => { const v = turn(x, y, z); return v[2] > .3 ? [...flat(v), cam.f / v[2]] : null; };
  const fog = (d) => 1 - Math.exp(-Math.max(0, d - 12) / 75);

  /* 하늘과 산, 강 */
  function ridge(seed, scale, low, high, top, foot) {
    const g = ctx.createLinearGradient(0, cam.hor - cam.f * high, 0, cam.hor + 2);
    g.addColorStop(0, top); g.addColorStop(1, foot);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-4, cam.hor + 3);
    for (let x = -4; x <= W + 5; x += 5) {
      const u = (x - W / 2) / cam.f;
      ctx.lineTo(x, cam.hor - cam.f * Math.hypot(1, u) * (low + (high - low) * hills((cam.yaw + Math.atan(u)) * scale + seed)));
    }
    ctx.lineTo(W + 5, cam.hor + 3); ctx.fill();
  }
  function scenery() {
    let g = ctx.createLinearGradient(0, 0, 0, cam.hor);
    g.addColorStop(0, '#2c4a4d'); g.addColorStop(.5, '#6d8a82'); g.addColorStop(.84, '#d3c096'); g.addColorStop(1, '#ecd2a0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, cam.hor + 2);
    const a = .55 - cam.yaw;                // 산 뒤에서 올라오는 아침 해
    if (Math.abs(a) < 1.3) {
      const x = W / 2 + Math.tan(a) * cam.f, y = cam.hor - cam.f * .1, r = cam.f * .75;
      g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,232,178,.95)'); g.addColorStop(.25, 'rgba(250,208,140,.5)'); g.addColorStop(1, 'rgba(250,208,140,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, cam.hor);
    }
    ridge(3, 2.2, .03, .3, '#7f968c', '#d9c69c');
    ridge(31, 3.1, 0, .27, '#4f6d63', '#c0b793');
    ridge(70, 5, .005, .11, '#33503f', '#8c9677');
    g = ctx.createLinearGradient(0, cam.hor, 0, cam.hor + cam.f * .3);
    g.addColorStop(0, '#cdbd94'); g.addColorStop(.18, '#8ea193'); g.addColorStop(1, '#4d6b69');
    ctx.fillStyle = g; ctx.fillRect(0, cam.hor, W, H - cam.hor);
    ctx.fillStyle = 'rgba(246,232,196,.4)';  // 물결
    for (let i = 0; i < 90; i++) {
      const z = 16 + rnd(i) * rnd(i + 200) * 90, p = spot((rnd(i + 50) - .5) * 190 + Math.sin(t * .8 + i) * .5, -2.6, z);
      if (p && p[0] > -80 && p[0] < W + 80) ctx.fillRect(p[0], p[1], p[2] * (.7 + rnd(i + 9) * 1.6), Math.max(1, p[2] * .035));
    }
    for (let i = 0; i < 9; i++) {           // 강 위의 안개
      const u = Math.tan(Math.max(-1.4, Math.min(1.4, -1.5 + i * .38 + t * .012 - cam.yaw))), w = cam.f * (.7 + rnd(i) * .5);
      ctx.drawImage(puff, W / 2 + u * cam.f - w / 2, cam.hor - cam.f * (.055 + rnd(i + 4) * .03), w, cam.f * .12);
    }
  }

  /* 철길과 승강장 */
  function reeds(wind) {
    ctx.lineCap = 'round';
    for (let i = 0; i < 420; i++) {
      const x = -62 + i * .31 + rnd(i) * .4, z = 9.8 + rnd(i + 300) * 2.2, h = .7 + rnd(i + 20) * 1.1, a = spot(x, 0, z);
      if (!a || a[0] < -60 || a[0] > W + 60) continue;
      const k = fog(Math.abs(x - cam.x)), lean = a[2] * h * (.12 + Math.sin(t * 1.7 + i * .7) * .07 + wind * (.45 + Math.sin(t * 19 + i) * .12)), tip = [a[0] + lean, a[1] - a[2] * h * (1 - wind * .12)];
      ctx.strokeStyle = mix([92, 98, 58], MIST, k); ctx.lineWidth = Math.max(.6, a[2] * .022);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(a[0], a[1] - a[2] * h * .6, tip[0], tip[1]); ctx.stroke();
      const s = a[2], dx = lean * .45 + s * .05;   // 이삭: 가운데가 도톰하고 끝이 휘어집니다
      ctx.fillStyle = mix([226, 209, 170], MIST, k); ctx.beginPath(); ctx.moveTo(tip[0] - dx * .15, tip[1] + s * .06);
      ctx.quadraticCurveTo(tip[0] - s * .05 + dx * .2, tip[1] - s * .2, tip[0] + dx * 1.5, tip[1] - s * .4); ctx.quadraticCurveTo(tip[0] + s * .07 + dx * .6, tip[1] - s * .14, tip[0] - dx * .15, tip[1] + s * .06); ctx.fill();
    }
  }
  function track() {
    ground(9, 12.2, 0, '#66704a'); ground(4.7, 9.2, 0, '#8a7f6e');
    for (let x = Math.ceil((cam.x - 62) / .72) * .72; x < cam.x + 62; x += .72) {
      const c = mix([78, 64, 52], [150, 139, 118], Math.min(1, Math.abs(x - cam.x) / 55));
      shape([[x, .03, 5.75], [x + .26, .03, 5.75], [x + .26, .03, 8.25], [x, .03, 8.25]], c);
    }
    [6.28, 7.72].forEach((z) => { side(cam.x - 400, cam.x + 400, 0, .16, '#4d443b', z); ground(z, z + .08, .16, '#d8ccb0'); });
  }
  function poles() {
    for (let x = -130; x <= 130; x += 26) {
      const a = spot(x, 0, 12.6), b = spot(x, 6.6, 12.6);
      if (!a) continue;
      const c = mix([62, 52, 42], MIST, fog(Math.abs(x - cam.x)));
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, a[2] * .17); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      ctx.lineWidth = Math.max(1, a[2] * .1); ctx.beginPath(); ctx.moveTo(b[0] - a[2] * .7, b[1] + a[2] * .5); ctx.lineTo(b[0] + a[2] * .7, b[1] + a[2] * .5); ctx.stroke();
      const n = spot(x + 26, 6.1, 12.6);
      if (n) { ctx.lineWidth = Math.min(1.6, Math.max(.6, a[2] * .018)); ctx.beginPath(); ctx.moveTo(b[0], b[1] + a[2] * .5); ctx.quadraticCurveTo((b[0] + n[0]) / 2, (b[1] + a[2] * .5 + n[1]) / 2 + Math.min(a[2], n[2]) * .9, n[0], n[1]); ctx.stroke(); }
    }
  }
  function name() {                        // 역명판
    const cx = 12.4, cz = 10.3, d = Math.hypot(cx, cz), rx = cz / d, rz = -cx / d, at = (k, y) => [cx + rx * k, y, cz + rz * k];
    [-1.35, 1.35].forEach((k) => shape([at(k - .06, 0), at(k + .06, 0), at(k + .06, 3.3), at(k - .06, 3.3)], '#3d4a43'));
    shape([at(-1.7, 1.95), at(1.7, 1.95), at(1.7, 3.4), at(-1.7, 3.4)], '#f6f0de');
    shape([at(-1.7, 1.95), at(1.7, 1.95), at(1.7, 2.22), at(-1.7, 2.22)], '#1f3a2d');
    const a = spot(...at(-1.7, 3.4)), b = spot(...at(1.7, 3.4)), c = spot(...at(-1.7, 2.22));
    if (!a || !b || !c) return;
    ctx.save();
    ctx.transform((b[0] - a[0]) / 340, (b[1] - a[1]) / 340, (c[0] - a[0]) / 118, (c[1] - a[1]) / 118, a[0], a[1]);
    ctx.fillStyle = '#1f3a2d'; ctx.font = '400 88px "Do Hyeon", "Malgun Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('강촌', 170, 62);
    ctx.restore();
  }
  function platform() {
    for (let x = -150; x < 0; x += 5) {     // 승강장 뒤 바위 절벽
      const c = mix([66, 78, 64], MIST, fog(Math.abs(x - cam.x)) * .9), y = 9 + noise(x * .21) * 9, y2 = 9 + noise((x + 5) * .21) * 9;
      shape([[x, 0, -6], [x + 5.1, 0, -6], [x + 5.1, y2, -7], [x, y, -7]], c);
    }
    ground(-6.2, 4.7, .6, '#a79b84'); side(cam.x - 400, cam.x + 400, 0, .6, '#6f6656', 4.7);
    ground(4.2, 4.36, .605, '#efe7d2'); ground(4.6, 4.7, .605, '#c9bea6');
    for (let x = -60; x < 60; x += 3) shape([[x, .603, 1], [x + .05, .603, 1], [x + .05, .603, 4.2], [x, .603, 4.2]], '#8e836e');
    [-7.5, 18].forEach((x) => {             // 가로등
      const a = spot(x, .6, 3.7), b = spot(x, 4.6, 3.7);
      if (!a) return;
      ctx.strokeStyle = '#26352d'; ctx.lineCap = 'round'; ctx.lineWidth = a[2] * .11; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.quadraticCurveTo(b[0], b[1] - a[2] * .5, b[0] + a[2] * .6, b[1] - a[2] * .45); ctx.stroke();
      ctx.fillStyle = '#26352d'; ctx.beginPath(); ctx.moveTo(b[0] + a[2] * .3, b[1] - a[2] * .22); ctx.lineTo(b[0] + a[2] * .5, b[1] - a[2] * .46); ctx.lineTo(b[0] + a[2] * .7, b[1] - a[2] * .46); ctx.lineTo(b[0] + a[2] * .9, b[1] - a[2] * .22); ctx.fill();
      ctx.fillStyle = '#ffe6ae'; ctx.beginPath(); ctx.ellipse(b[0] + a[2] * .6, b[1] - a[2] * .2, a[2] * .17, a[2] * .07, 0, 0, 7); ctx.fill();
    });
  }

  /* 기차: 객차는 1984년 사진 속 색(파란 아랫부분, 밝은 창 띠, 어두운 지붕)을 따랐습니다. */
  function glow(x, y, z, size, rgb, alpha) {
    const p = spot(x, y, z);
    if (!p) return;
    const r = Math.max(size * cam.f * .02, p[2] * size), g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(.25, `rgba(${rgb},${alpha * .35})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
  }
  function wheels(x0, x1, k) {
    side(x0 + .5, x1 - .5, .55, .98, mix([38, 36, 33], MIST, k));
    [x0 + 2.2, x0 + 4.3, x1 - 4.3, x1 - 2.2].forEach((x) => {
      shape(Array.from({ length: 14 }, (_, i) => [x + Math.cos(i * .449) * .46, .62 + Math.sin(i * .449) * .46, NEAR + .05]), mix([28, 27, 25], MIST, k));
      shape(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * .628) * .18, .62 + Math.sin(i * .628) * .18, NEAR]), mix([120, 112, 98], MIST, k));
    });
  }
  function vehicle(x0, x1, i) {
    const near = Math.max(0, x0 - cam.x, cam.x - x1), k = fog(near), engine = i === 0, c = (a) => mix(a, MIST, k);
    const blue = c([31, 62, 124]), deep = c([22, 44, 92]), cream = c([238, 226, 194]), dark = c([56, 46, 40]);
    shape([[x0, .02, NEAR - .5], [x1, .02, NEAR - .5], [x1, .02, FAR], [x0, .02, FAR]], 'rgba(24,20,16,.45)');
    [[cam.x > x1, x1], [cam.x < x0, x0]].forEach(([seen, x]) => {  // 앞뒤 면
      if (!seen) return;
      const end = (z0, z1, y0, y1, f) => shape([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], f);
      shape([[x, .95, NEAR], [x, .95, FAR], [x, 3.35, FAR], [x, 3.75, FAR - .6], [x, 3.95, 7], [x, 3.75, NEAR + .6], [x, 3.35, NEAR]], engine ? blue : dark);
      end(NEAR, FAR, .95, 2, deep);
      if (engine && x === x1) {
        end(NEAR, FAR, 1.9, 2.2, cream); end(5.9, 6.85, 2.55, 3.3, c([40, 52, 56])); end(7.15, 8.1, 2.55, 3.3, c([40, 52, 56]));
      } else { end(6.55, 7.45, 1, 3, c([30, 28, 28])); end(5.75, 6.3, 2.2, 2.95, c([70, 66, 60])); end(7.7, 8.25, 2.2, 2.95, c([70, 66, 60])); }
    });
    wheels(x0, x1, k);
    shape([[x0, 3.3, NEAR], [x1, 3.3, NEAR], [x1, 3.9, NEAR + .75], [x0, 3.9, NEAR + .75]], engine ? deep : dark);
    side(x0, x1, .95, 3.32, blue);
    const many = near < 45 ? [-.2, 0, .2] : [0];      // 빠르게 지나갈 때 번져 보이게 겹쳐 그립니다
    if (engine) {
      side(x0, x1, 1.9, 2.2, cream);
      many.forEach((o) => { ctx.globalAlpha = many.length > 1 ? .45 : 1; side(x1 - 2.6 + o, x1 - 1.1 + o, 2.45, 3.15, c([44, 56, 60])); for (let n = 0; n < 5; n++) side(x0 + 2 + n * 1.7 + o, x0 + 3.1 + n * 1.7 + o, 2.45, 3.05, c([20, 38, 78])); });
    } else {
      side(x0, x1, 2.02, 3.22, cream); side(x0, x1, 1.9, 1.96, cream);
      many.forEach((o) => {
        ctx.globalAlpha = many.length > 1 ? .45 : 1;
        [x0 + .35, x1 - 1.25].forEach((x) => side(x + o, x + .9 + o, 1, 3.1, deep));
        for (let n = 0; n < 12; n++) {
          const x = x0 + 1.75 + n * 1.4 + o, lit = rnd(i * 40 + n) > .2;
          side(x, x + 1, 2.18, 3.04, lit ? c([252, 219, 152]) : c([74, 82, 80]));
          if (lit && rnd(i * 40 + n + 7) > .45) side(x + .25, x + .62, 2.18, 2.62, c([112, 84, 58]));
        }
      });
    }
    ctx.globalAlpha = 1;
  }
  function train(front) {
    let x = front;
    const list = CARS.map((len, i) => { const v = [x - len, x, i]; x -= len + GAP; return v; });
    list.sort((a, b) => Math.abs((b[0] + b[1]) / 2 - cam.x) - Math.abs((a[0] + a[1]) / 2 - cam.x));
    list.forEach((v) => { if (v[2]) side(v[1] - .05, v[1] + GAP + .05, 1.1, 3.2, '#26231f', NEAR + .4); vehicle(...v); });
    if (front < cam.x - 1) { const a = Math.min(1, .5 + (front - FROM) / 60); glow(front, 1.6, 6.1, 2.6, '255,240,200', a); glow(front, 1.6, 7.9, 2.6, '255,240,200', a); glow(front, 1.7, 7, 9, '255,228,170', .5); }
    const tail = front - LENGTH + GAP;
    if (tail > cam.x + .5) { glow(tail, 1.5, 6, .5, '255,92,70', .8); glow(tail, 1.5, 8, .5, '255,92,70', .8); }
  }
  function leaves(wind) {                  // 바람에 날리는 억새 씨
    ctx.fillStyle = 'rgba(244,232,204,.75)';
    for (let i = 0; i < 26; i++) {
      const go = t * (1.2 + rnd(i) * 1.5) + blown * (5 + rnd(i + 3) * 8), p = spot(((rnd(i + 8) * 40 + go) % 40) - 16 + cam.x, .9 + rnd(i + 5) * 2.4 + Math.sin(t * 2 + i) * .25 + wind * .3, 2.6 + rnd(i + 1) * 2.6);
      if (p) { ctx.beginPath(); ctx.ellipse(p[0], p[1], Math.max(1, p[2] * .016), Math.max(.8, p[2] * .009), t * 3 + i, 0, 7); ctx.fill(); }
    }
  }

  /* 카메라가 보는 방향 */
  let blown = 0;
  function look() {
    const left = -(Math.PI / 2 - half * .6), right = .62;
    const keys = [[0, left], [1.35, left + .07], [2.5, -.2], [3.75, .34], [4.85, right], [END + 2, right + .04]];
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], k = Math.min(1, (t - a[0]) / (b[0] - a[0]));
    const slope = (j) => j <= 0 || j >= keys.length - 1 ? 0 : (keys[j + 1][1] - keys[j - 1][1]) / (keys[j + 1][0] - keys[j - 1][0]);
    const w = b[0] - a[0], k2 = k * k, k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * a[1] + (k3 - 2 * k2 + k) * w * slope(i) + (3 * k2 - 2 * k3) * b[1] + (k3 - k2) * w * slope(i + 1);
  }
  function frame(now) {
    if (over && !root.classList.contains('intro-on')) return;
    const dt = last ? Math.min((now - last) / 1000, .1) : 0;
    last = now; t += dt;
    try { draw(dt); } catch (e) { console.error(e); close(0); return; }
    if (t >= COPY && !over) copy.classList.add('on');
    if (t >= END) close(850);
    raf = requestAnimationFrame(frame);
  }
  function draw(dt) {
    const front = FROM + SPEED * t, tail = front - LENGTH;
    const gap = front < cam.x ? cam.x - front : tail > cam.x ? tail - cam.x : 0, wind = Math.exp(-gap / 9);
    blown += dt * wind;
    cam.yaw = look() + Math.sin(t * .9) * .004; cam.sin = Math.sin(cam.yaw); cam.cos = Math.cos(cam.yaw);
    cam.x = -1.6 + soft(Math.min(1, t / END)) * 2.6; cam.y = 2.35 + soft(Math.min(1, Math.max(0, t - 3.2) / 3)) * .75;
    cam.hor = H * (.56 + soft(Math.min(1, Math.max(0, t - 3.4) / 2.6)) * .06) + Math.sin(t * 1.3) * 1.5;
    ctx.save();
    ctx.translate(Math.sin(t * 71) * wind * 1.6, Math.sin(t * 93 + 1) * wind * 2.4);  // 기차가 지날 때의 떨림
    scenery(); poles(); track(); reeds(wind); name(); train(front); platform(); leaves(wind);
    ctx.restore();
    ctx.fillStyle = shade; ctx.fillRect(0, 0, W, H);
    const bar = H * .055 * (1 - soft(Math.min(1, Math.max(0, t - END + .9) / .9)));   // 영화 화면처럼 위아래를 가린 띠
    ctx.fillStyle = '#0f1713'; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar);
    if (t < .7) { ctx.fillStyle = `rgba(15,23,19,${1 - t / .7})`; ctx.fillRect(0, 0, W, H); }
  }

  addEventListener('resize', fit); addEventListener('keydown', key);
  $('#intro-skip').addEventListener('click', skip);
  fit();
  raf = requestAnimationFrame(frame);
}
