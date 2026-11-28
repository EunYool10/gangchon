(function () {
  var root = document.documentElement;
  var body = document.body;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ── 목차: 지금 보고 있는 곳을 파란 글씨로 표시 ── */
  var links = $$('.toc-panel a');
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var tocBtn = $('.toc-btn');
  var ticking = false;

  function markCurrent() {
    ticking = false;
    var line = parseFloat(getComputedStyle(root).scrollPaddingTop) || 76;
    var idx = 0;
    for (var i = 0; i < targets.length; i++) {
      if (targets[i] && targets[i].getBoundingClientRect().top - line <= 8) idx = i;
    }
    // 맨 아래까지 내려오면 마지막 항목
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) idx = targets.length - 1;
    links.forEach(function (a, i) {
      a.classList.toggle('on', i === idx);
      if (i === idx) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(markCurrent); }
  }, { passive: true });
  window.addEventListener('resize', markCurrent);
  markCurrent();

  // 휴대폰: 목차 버튼으로 열고 닫기
  function setToc(open) {
    body.classList.toggle('toc-open', open);
    tocBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  tocBtn.addEventListener('click', function (e) { e.stopPropagation(); setToc(!body.classList.contains('toc-open')); });
  links.forEach(function (a) { a.addEventListener('click', function () { setToc(false); }); });
  document.addEventListener('click', function (e) {
    if (body.classList.contains('toc-open') && !e.target.closest('.toc')) setToc(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setToc(false); });

  /* ── 대화상자 ── */
  function openDialog(d) {
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    root.classList.add('lock');
  }
  function closeDialog(d) {
    if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
    root.classList.remove('lock');
  }
  $$('dialog').forEach(function (d) {
    d.addEventListener('close', function () { root.classList.remove('lock'); });
    d.addEventListener('click', function (e) { if (e.target === d) closeDialog(d); });
  });

  var credits = $('#credits');
  $$('[data-open-credits]').forEach(function (b) { b.addEventListener('click', function () { setToc(false); openDialog(credits); }); });
  $$('[data-close-credits]').forEach(function (b) { b.addEventListener('click', function () { closeDialog(credits); }); });

  // 외부 링크: 이동할지 먼저 묻기
  var leave = $('#leave');
  var leaveUrl = '';
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-leave]');
    if (!a) return;
    e.preventDefault();
    leaveUrl = a.href;
    if (typeof leave.showModal !== 'function') {
      if (window.confirm('외부 사이트로 이동할까요?\n' + leaveUrl)) window.open(leaveUrl, '_blank', 'noopener');
      return;
    }
    $('#leave-url').textContent = leaveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
    openDialog(leave);
  });
  $('[data-leave-cancel]').addEventListener('click', function () { closeDialog(leave); });
  $('[data-leave-go]').addEventListener('click', function () {
    closeDialog(leave);
    window.open(leaveUrl, '_blank', 'noopener');
  });

  /* ── 아이디어 1: 강촌 코스 추천 (체험판) ── */
  // 거리·시간·요금은 모두 위 '가볼 곳'에 적힌 정보만 씁니다.
  var ORDER = ['railbike', 'river', 'mountain', 'falls', 'ski'];
  var HALF_MAX = 2;

  function stepFor(key, prev, next, day) {
    switch (key) {
      case 'railbike': return {
        name: '강촌레일파크', href: '#railpark',
        go: '강촌역에서 경춘선을 타고 춘천 방향으로 한 정거장 가서 김유정역에서 내립니다.',
        todo: '옛 경춘선 철길을 레일바이크로 6km 달리고, 중간휴게소에서 낭만열차로 갈아타 2.5km를 더 가면 옛 강촌역에 도착합니다.' +
          (next ? '' : ' 편도 코스라서 김유정역까지는 무료 셔틀버스로 돌아갑니다.'),
        fee: '2인승 40,000원 · 4인승 56,000원 · 누리집에서 미리 예약 (당일 예약은 안 됨)'
      };
      case 'river': return {
        name: '옛 강촌역 일대', href: '#oldstation',
        go: prev === 'railbike' ? '레일바이크가 도착하는 옛 강촌역에서 바로 이어집니다.' : '강촌역에서 600m쯤 걸어갑니다.',
        todo: '출렁다리를 건너 보고, 버튼을 누르면 노래가 나오는 ‘강촌에 살고 싶네’ 노래비와 물깨말 정원을 둘러봅니다.' +
          (day && next !== 'ski' ? ' 더 걷고 싶다면 북한강 물새길(옛 강촌역 → 백양리역, 2.1km, 한 시간쯤)도 좋습니다.' : ''),
        fee: '입장료 없음'
      };
      case 'mountain': return {
        name: '등선폭포와 삼악산', href: '#deungseon',
        go: (prev === 'railbike' || prev === 'river')
          ? '강촌유원지(옛 강촌역 일대)에서 동쪽으로 2km쯤 가면 등선폭포가 나옵니다.'
          : '강촌역에서 옛 강촌역 일대(600m쯤)를 지나 동쪽으로 2km쯤 가면 등선폭포가 나옵니다.',
        todo: '등선폭포는 주변 폭포들과 함께 ‘등선 8경’을 이룹니다. 폭포를 지나 삼악산으로 오르는 길이 이어지고, 가장 높은 봉우리는 용화봉(654m)입니다.',
        fee: '등선폭포 입장료 2,000원 (입장하면 춘천사랑상품권 2,000원 제공)'
      };
      case 'falls': return {
        name: day ? '구곡폭포와 문배마을' : '구곡폭포', href: '#gugok',
        go: prev ? '강촌역 쪽으로 돌아와, 강촌역에서 걸어서 1시간쯤 갑니다.' : '강촌역에서 걸어서 1시간쯤 걸립니다.',
        todo: '아홉 굽이를 돌아 떨어지는 높이 약 50m의 폭포입니다.' +
          (day ? ' 폭포 입구에서 능선길로 40분 안팎 오르면 옛 화전민 마을인 문배마을이 나오고, 마을 식당에서 산채비빔밥과 토종닭 요리를 먹을 수 있습니다.' : ''),
        fee: '구곡폭포 입장료 2,000원'
      };
      case 'ski': return {
        name: '엘리시안 강촌', href: '#elysian',
        go: (prev === 'river' && day)
          ? '옛 강촌역에서 북한강 물새길(2.1km, 한 시간쯤)을 걸으면 백양리역에 닿고, 엘리시안 강촌은 백양리역에서 가깝습니다.'
          : '경춘선 백양리역에서 가깝습니다.',
        todo: '스키장과 콘도, 수영장이 있는 리조트입니다. 스키장을 여는 날은 리조트 공지에서 확인하세요.',
        fee: '요금은 리조트 누리집에서 확인'
      };
    }
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var planner = $('#planner');
  var planOut = $('#plan-out');
  if (planner && planOut) {
    var wants = $$('input[name="want"]', planner);
    var hint = $('#pick-hint');

    var renderPlan = function (note) {
      var day = planner.querySelector('input[name="time"]:checked').value === 'day';
      var picked = ORDER.filter(function (k) { return wants.some(function (w) { return w.value === k && w.checked; }); });

      // 반나절은 두 가지까지: 다 고르면 나머지는 잠시 막아 둡니다.
      var full = !day && picked.length >= HALF_MAX;
      wants.forEach(function (w) { w.disabled = full && !w.checked; });
      hint.textContent = note || (day ? '여러 개 고를 수 있어요.' : '반나절은 두 가지까지 고를 수 있어요.');

      if (!picked.length) {
        planOut.innerHTML = '<p class="plan-empty">하고 싶은 것을 하나 이상 골라 주세요.</p>';
        return;
      }
      var html = '<p class="plan-head"><b>' + (day ? '하루' : '반나절') + ' 코스</b> · ' + picked.length + '곳</p><ol class="plan">' +
        '<li class="plan-start"><span class="plan-no">출발</span><div><b>경춘선 강촌역</b><p>자동차라면 서울양양고속도로 강촌IC로 나옵니다.</p></div></li>';
      picked.forEach(function (k, i) {
        var s = stepFor(k, picked[i - 1] || null, picked[i + 1] || null, day);
        html += '<li><span class="plan-no">' + (i + 1) + '</span><div>' +
          '<b><a href="' + s.href + '">' + esc(s.name) + '</a></b>' +
          '<p><span class="k">가는 길</span>' + esc(s.go) + '</p>' +
          '<p><span class="k">할 것</span>' + esc(s.todo) + '</p>' +
          '<p><span class="k">요금</span>' + esc(s.fee) + '</p>' +
          '</div></li>';
      });
      html += '</ol><p class="plan-note">거리와 요금은 이 페이지에 적힌 정보(2026년 11월 27일 확인)로 짰습니다. 실제 서비스라면 열차 시간표와 레일바이크 남은 자리도 함께 보여 줍니다.</p>';
      planOut.innerHTML = html;
    };

    planner.addEventListener('submit', function (e) { e.preventDefault(); });
    planner.addEventListener('change', function (e) {
      var note = '';
      // 하루 → 반나절로 바꿨을 때 세 개 이상 골라 두었다면 앞의 두 개만 남깁니다.
      if (e.target.name === 'time' && e.target.value === 'half') {
        var kept = 0;
        ORDER.forEach(function (k) {
          var w = wants.filter(function (x) { return x.value === k; })[0];
          if (w.checked && ++kept > HALF_MAX) { w.checked = false; note = '반나절이라 앞의 두 가지만 남겼어요.'; }
        });
      }
      renderPlan(note);
    });
    renderPlan();
  }

  /* ── 아이디어 2: 옛 강촌역 AR 안내 (체험판) ── */
  var arView = $('#ar-view');
  if (arView) {
    var PINS = [
      { t: '비둘기호 열차', d: '1984년 6월, 강촌역 앞을 지나던 비둘기호 열차입니다. 1939년부터 2010년까지 이 강가의 역에 경춘선 열차가 섰습니다.' },
      { t: '옛 강촌역 앞', d: '1970~80년대 대학생들이 기차를 타고 MT를 오던 강촌역 앞입니다. 2010년 역이 600m쯤 떨어진 새 자리로 옮겨 간 뒤, 지금은 레일바이크 낭만열차가 옛 강촌역에 도착합니다.' },
      { t: '북한강', d: '강촌을 감싸고 흐르는 북한강입니다. 강촌의 옛 이름 ‘물깨말’은 물가에 있는 마을이라는 뜻입니다.' }
    ];
    var video = $('#ar-video');
    var photo = $('#ar-photo');
    var mix = $('#ar-mix');
    var mixOut = $('#ar-mix-out');
    var camBtn = $('#ar-cam');
    var arStatus = $('#ar-status');
    var arInfo = $('#ar-info');
    var pins = $$('.pin', arView);
    var stream = null;

    var setMix = function (v) {
      v = Math.max(0, Math.min(100, Math.round(v)));
      mix.value = v;
      mixOut.textContent = v + '%';
      photo.style.opacity = v / 100;
      // 옛 사진이 흐려지면 번호도 숨깁니다.
      arView.classList.toggle('pins-off', v < 35);
    };
    mix.addEventListener('input', function () { setMix(+mix.value); });

    pins.forEach(function (p) {
      p.addEventListener('click', function () {
        var info = PINS[+p.getAttribute('data-pin')];
        pins.forEach(function (x) { x.classList.toggle('on', x === p); });
        arInfo.innerHTML = '<b>' + p.textContent + '. ' + esc(info.t) + '</b><p>' + esc(info.d) + '</p>';
      });
    });

    var stopCam = function () {
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      stream = null;
      video.srcObject = null;
      video.hidden = true;
      arView.classList.remove('live');
      camBtn.textContent = '카메라 켜기';
      setMix(100);
    };
    camBtn.addEventListener('click', function () {
      if (stream) { stopCam(); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        arStatus.textContent = '이 브라우저에서는 카메라를 쓸 수 없어요. 사진만 볼 수 있어요.';
        return;
      }
      camBtn.disabled = true;
      arStatus.textContent = '카메라를 켜는 중이에요.';
      navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
        .then(function (s) {
          stream = s;
          video.srcObject = s;
          video.hidden = false;
          var played = video.play();
          if (played && played.catch) played.catch(function () {});
          arView.classList.add('live');
          camBtn.textContent = '카메라 끄기';
          arStatus.textContent = '';
          setMix(50);
        })
        .catch(function (err) {
          arStatus.textContent = err && err.name === 'NotAllowedError'
            ? '카메라 사용을 허용하지 않아서 사진만 보여 드려요.'
            : '카메라를 켜지 못했어요. 사진만 볼 수 있어요.';
        })
        .then(function () { camBtn.disabled = false; });
    });
    window.addEventListener('pagehide', function () { if (stream) stopCam(); });
    setMix(100);
  }

  /* ── 지도 ── */
  var el = document.getElementById('leaflet');
  if (!el) return;
  if (typeof L === 'undefined') {
    el.innerHTML = '<p class="map-fallback">지도를 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 새로고침해 주세요.</p>';
    return;
  }
  // 좌표: OpenStreetMap(폭포, 마을 연못, 역, 산, 리조트, 레일바이크 하차장), 위키데이터(등선폭포)
  var spots = [
    { t: '구곡폭포', lat: 37.79230, lng: 127.60997, dir: 'right', d: '남산면 강촌구곡길 254' },
    { t: '문배마을', lat: 37.79010, lng: 127.60553, dir: 'left', d: '구곡폭포 입구에서 걸어서 40분 안팎' },
    { t: '옛 강촌역 일대', lat: 37.81568, lng: 127.63350, dir: 'top', d: '강촌유원지, 출렁다리, 노래비, 물깨말 정원' },
    { t: '등선폭포', lat: 37.82861, lng: 127.65750, dir: 'right', d: '서면 덕두원리 118-2' },
    { t: '삼악산 용화봉', lat: 37.83972, lng: 127.66037, dir: 'right', d: '높이 654m' },
    { t: '엘리시안 강촌', lat: 37.81666, lng: 127.58714, dir: 'left', d: '남산면 북한강변길 688' },
    { t: '강촌역', st: true, lat: 37.80572, lng: 127.63412, dir: 'right', d: '수도권 전철 경춘선' },
    { t: '백양리역', st: true, lat: 37.83081, lng: 127.58918, dir: 'top', d: '엘리시안 강촌과 가까운 역' },
    { t: '김유정역 (레일바이크 탑승장)', st: true, lat: 37.81812, lng: 127.71448, dir: 'top', d: '신동면 김유정로 1383' }
  ];
  var rail = [[[37.8167,127.71335],[37.81613,127.7128],[37.81557,127.71221],[37.81524,127.71176],[37.81499,127.71132],[37.81485,127.71096],[37.81475,127.71063],[37.81468,127.71038],[37.81461,127.70993],[37.8146,127.70957],[37.81462,127.70915],[37.81467,127.70878],[37.81475,127.70843],[37.81486,127.70811]],[[37.82202,127.68383],[37.82209,127.68367],[37.82264,127.68274],[37.82317,127.6822],[37.82454,127.68093],[37.82461,127.68087]],[[37.82229,127.68708],[37.822,127.68623],[37.82187,127.68575],[37.82182,127.68536]],[[37.82249,127.69297],[37.82262,127.69216]],[[37.82262,127.69216],[37.82278,127.69118],[37.82295,127.69004],[37.82298,127.68927],[37.82291,127.68868],[37.82273,127.68809],[37.82229,127.68708]],[[37.8247,127.6808],[37.8256,127.68004],[37.82637,127.67933],[37.8267,127.67877],[37.8269,127.67821],[37.8271,127.67755],[37.82718,127.67697]],[[37.82648,127.67426],[37.82549,127.67289],[37.82415,127.67097],[37.82407,127.67085],[37.82372,127.67034],[37.82349,127.66985],[37.82334,127.6694],[37.82322,127.66902],[37.82315,127.66869],[37.82307,127.66825],[37.82306,127.66818],[37.82296,127.66693],[37.8229,127.66503],[37.82264,127.66207]],[[37.82718,127.67697],[37.82713,127.6764],[37.827,127.67568],[37.82692,127.67538],[37.82668,127.67461],[37.82648,127.67426]],[[37.82461,127.68087],[37.8247,127.6808]],[[37.82182,127.68536],[37.82182,127.68491],[37.82186,127.68453]],[[37.82186,127.68453],[37.82195,127.68406],[37.82202,127.68383]],[[37.81853,127.70239],[37.81924,127.70081],[37.81953,127.70017],[37.82021,127.6987],[37.82085,127.6973],[37.82209,127.69457],[37.82228,127.69408],[37.82238,127.6937],[37.82249,127.69297]],[[37.81807,127.70345],[37.81853,127.70239]],[[37.81493,127.70792],[37.81512,127.70755],[37.81544,127.70707],[37.81775,127.70398],[37.81807,127.70345]],[[37.81486,127.70811],[37.81493,127.70792]],[[37.82264,127.66207],[37.82256,127.66026],[37.82251,127.65912],[37.82242,127.65768],[37.82226,127.65658],[37.822,127.6545],[37.82193,127.65339],[37.82161,127.65151],[37.82118,127.64988],[37.82017,127.64791],[37.8191,127.64531],[37.81803,127.6435],[37.81783,127.64312]]];

  var map = L.map(el, { scrollWheelZoom: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 기여자'
  }).addTo(map);
  L.polyline(rail, { color: '#b4471f', weight: 4, opacity: .9, dashArray: '7 6' })
    .bindPopup('<b>레일바이크 철길</b>옛 경춘선 철길')
    .addTo(map);

  var pts = [];
  spots.forEach(function (s) {
    var off = s.dir === 'left' ? [-8, 0] : s.dir === 'top' ? [0, -8] : [8, 0];
    L.circleMarker([s.lat, s.lng], {
      radius: s.st ? 6 : 7, weight: 2, fillOpacity: 1,
      color: s.st ? '#1b1e22' : '#ffffff',
      fillColor: s.st ? '#ffffff' : '#2a64c5'
    })
      .bindTooltip(s.t, { permanent: true, direction: s.dir, offset: off, className: 'lbl' })
      .bindPopup('<b>' + s.t + '</b>' + s.d)
      .addTo(map);
    pts.push([s.lat, s.lng]);
  });
  map.fitBounds(pts, { padding: [36, 36] });
  map.on('click', function () { map.scrollWheelZoom.enable(); });
  map.on('mouseout', function () { map.scrollWheelZoom.disable(); });
})();
