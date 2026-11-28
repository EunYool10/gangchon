(function () {
  var root = document.documentElement;
  var body = document.body;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ── 목차: 지금 보고 있는 곳을 파란 글씨로 표시 ── */
  var links = $$('.toc-list a');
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

  // 글자를 HTML에 넣기 전에 특수 문자를 바꿉니다.
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ── 아이디어: 옛 강촌역 AR 안내 (체험판) ── */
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
        arInfo.innerHTML = '<span class="ar-k">설명</span><b>' + p.textContent + '. ' + esc(info.t) + '</b><p>' + esc(info.d) + '</p>';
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

  /* ── 주소 복사 ── */
  var copyBtn = $('#copy-url');
  if (copyBtn) {
    var metaUrl = document.querySelector('meta[property="og:url"]');
    var pageUrl = metaUrl ? metaUrl.content : location.href;
    var copyStatus = $('#copy-status');
    var copyTimer = 0;
    // 클립보드 API를 못 쓰는 브라우저: 숨긴 글상자에 넣고 복사
    var copyOld = function () {
      var ta = document.createElement('textarea');
      ta.value = pageUrl;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    };
    var copyDone = function (ok) {
      copyBtn.textContent = ok ? '주소를 복사했어요' : '복사하지 못했어요';
      copyStatus.textContent = ok ? '페이지 주소를 복사했어요.' : '페이지 주소를 복사하지 못했어요.';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { copyBtn.textContent = '주소 복사'; copyStatus.textContent = ''; }, 2000);
    };
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(pageUrl).then(function () { copyDone(true); }, function () { copyDone(copyOld()); });
      } else {
        copyDone(copyOld());
      }
    });
  }

  /* ── 사진 크게 보기 ── */
  var viewer = $('#viewer');
  if (viewer) {
    var vImg = $('#viewer-img');
    var vCap = $('#viewer-cap');
    var vBy = $('#viewer-by');
    $$('[data-zoom]').forEach(function (b) {
      b.addEventListener('click', function () {
        var img = b.querySelector('img');
        var cap = b.closest('figure') && b.closest('figure').querySelector('figcaption');
        vImg.src = img.currentSrc || img.src;
        vImg.alt = img.alt;
        vCap.textContent = cap ? cap.textContent : '';
        vBy.textContent = '촬영 ' + b.getAttribute('data-by') + ' · ' + b.getAttribute('data-license') + ' · 위키미디어 공용';
        openDialog(viewer);
      });
    });
    $('[data-close-viewer]').addEventListener('click', function () { closeDialog(viewer); });
  }

  /* ── 레일바이크 다음 출발 ── */
  // 시간표(누리집 기준): 9회 운행, 5~10월 주말과 공휴일은 18:30 추가. 보는 사람이 어디에 있든 한국 시각으로 계산합니다.
  var nextBox = $('#next-dep');
  var seoulFmt = null;
  try {
    seoulFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', hourCycle: 'h23', month: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' });
  } catch (e) { seoulFmt = null; }
  if (nextBox && seoulFmt && seoulFmt.formatToParts) {
    var DEPS = ['09:00', '10:00', '11:00', '12:00', '13:30', '14:30', '15:30', '16:30', '17:30'];
    var depSpans = $$('#deps span');
    var toMin = function (t) { var p = t.split(':'); return (+p[0]) * 60 + (+p[1]); };
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var updateNext = function () {
      var parts = {};
      seoulFmt.formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      var h = (+parts.hour) % 24, m = +parts.minute, month = +parts.month;
      var weekend = parts.weekday === 'Sat' || parts.weekday === 'Sun';
      var list = (month >= 5 && month <= 10 && weekend) ? DEPS.concat(['18:30']) : DEPS;
      var now = h * 60 + m;
      var next = null;
      for (var i = 0; i < list.length; i++) { if (toMin(list[i]) > now) { next = list[i]; break; } }

      depSpans.forEach(function (s) { s.classList.toggle('now', s.textContent === next); });
      if (next) {
        var left = toMin(next) - now;
        var leftText = left >= 60 ? Math.floor(left / 60) + '시간' + (left % 60 ? ' ' + (left % 60) + '분' : '') : left + '분';
        $('#next-time').textContent = next;
        $('#next-left').textContent = leftText + ' 뒤' + (next === '18:30' ? ' · 5~10월 주말 추가 운행' : '');
      } else {
        $('#next-time').textContent = '09:00';
        $('#next-left').textContent = '내일 첫 출발 · 오늘 시간표상 출발은 끝났어요';
      }
      $('#next-note').textContent = '한국 시각 ' + pad(h) + ':' + pad(m) + ' 기준, 시간표에 적힌 출발 시각입니다. 공휴일 추가 운행과 실제 운행 여부는 누리집에서 확인하세요.';
    };
    nextBox.hidden = false;
    updateNext();
    setInterval(updateNext, 30000);
  }

  /* ── 장소 → 지도 ── */
  // 지도가 준비되면 focusMap이 채워집니다. 지도를 못 불러와도 지도 구역으로는 이동합니다.
  var focusMap = null;
  $$('[data-map]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (focusMap) focusMap(b.getAttribute('data-map'));
      var sec = document.getElementById('map');
      if (sec) sec.scrollIntoView();
    });
  });

  /* ── 지도 ── */
  var el = document.getElementById('leaflet');
  if (!el) return;
  if (typeof L === 'undefined') {
    el.innerHTML = '<p class="map-fallback">지도를 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 새로고침해 주세요.</p>';
    return;
  }
  // 좌표: OpenStreetMap(폭포, 마을 연못, 역, 산, 리조트, 레일바이크 하차장), 위키데이터(등선폭포)
  // p: 지도 이름표를 눌렀을 때 '설명 보기'로 갈 구역
  var spots = [
    { t: '구곡폭포', p: 'gugok', lat: 37.79230, lng: 127.60997, dir: 'right', d: '남산면 강촌구곡길 254' },
    { t: '문배마을', p: 'gugok', lat: 37.79010, lng: 127.60553, dir: 'left', d: '구곡폭포 입구에서 걸어서 40분 안팎' },
    { t: '옛 강촌역 일대', p: 'oldstation', lat: 37.81568, lng: 127.63350, dir: 'top', d: '강촌유원지, 출렁다리, 노래비, 물깨말 정원' },
    { t: '등선폭포', p: 'deungseon', lat: 37.82861, lng: 127.65750, dir: 'right', d: '서면 덕두원리 118-2' },
    { t: '삼악산 용화봉', p: 'deungseon', lat: 37.83972, lng: 127.66037, dir: 'right', d: '높이 654m' },
    { t: '엘리시안 강촌', p: 'elysian', lat: 37.81666, lng: 127.58714, dir: 'left', d: '남산면 북한강변길 688' },
    { t: '강촌역', p: 'route', st: true, lat: 37.80572, lng: 127.63412, dir: 'right', d: '수도권 전철 경춘선' },
    { t: '백양리역', p: 'elysian', st: true, lat: 37.83081, lng: 127.58918, dir: 'top', d: '엘리시안 강촌과 가까운 역' },
    { t: '김유정역 (레일바이크 탑승장)', p: 'railpark', st: true, lat: 37.81812, lng: 127.71448, dir: 'top', d: '신동면 김유정로 1383' }
  ];
  // '지도에서 보기'를 누르면 함께 보여 줄 점들 (첫 번째 점의 설명 창을 엽니다)
  var GROUPS = {
    gugok: ['구곡폭포', '문배마을'],
    oldstation: ['옛 강촌역 일대', '강촌역'],
    railpark: ['김유정역 (레일바이크 탑승장)', '옛 강촌역 일대'],
    deungseon: ['등선폭포', '삼악산 용화봉'],
    elysian: ['엘리시안 강촌', '백양리역']
  };
  var popupHtml = function (title, desc, p) {
    return '<b>' + title + '</b>' + desc + '<a class="pop-link" href="#' + p + '">' + (p === 'route' ? '오는 길 보기' : '설명 보기') + '</a>';
  };
  var rail = [[[37.8167,127.71335],[37.81613,127.7128],[37.81557,127.71221],[37.81524,127.71176],[37.81499,127.71132],[37.81485,127.71096],[37.81475,127.71063],[37.81468,127.71038],[37.81461,127.70993],[37.8146,127.70957],[37.81462,127.70915],[37.81467,127.70878],[37.81475,127.70843],[37.81486,127.70811]],[[37.82202,127.68383],[37.82209,127.68367],[37.82264,127.68274],[37.82317,127.6822],[37.82454,127.68093],[37.82461,127.68087]],[[37.82229,127.68708],[37.822,127.68623],[37.82187,127.68575],[37.82182,127.68536]],[[37.82249,127.69297],[37.82262,127.69216]],[[37.82262,127.69216],[37.82278,127.69118],[37.82295,127.69004],[37.82298,127.68927],[37.82291,127.68868],[37.82273,127.68809],[37.82229,127.68708]],[[37.8247,127.6808],[37.8256,127.68004],[37.82637,127.67933],[37.8267,127.67877],[37.8269,127.67821],[37.8271,127.67755],[37.82718,127.67697]],[[37.82648,127.67426],[37.82549,127.67289],[37.82415,127.67097],[37.82407,127.67085],[37.82372,127.67034],[37.82349,127.66985],[37.82334,127.6694],[37.82322,127.66902],[37.82315,127.66869],[37.82307,127.66825],[37.82306,127.66818],[37.82296,127.66693],[37.8229,127.66503],[37.82264,127.66207]],[[37.82718,127.67697],[37.82713,127.6764],[37.827,127.67568],[37.82692,127.67538],[37.82668,127.67461],[37.82648,127.67426]],[[37.82461,127.68087],[37.8247,127.6808]],[[37.82182,127.68536],[37.82182,127.68491],[37.82186,127.68453]],[[37.82186,127.68453],[37.82195,127.68406],[37.82202,127.68383]],[[37.81853,127.70239],[37.81924,127.70081],[37.81953,127.70017],[37.82021,127.6987],[37.82085,127.6973],[37.82209,127.69457],[37.82228,127.69408],[37.82238,127.6937],[37.82249,127.69297]],[[37.81807,127.70345],[37.81853,127.70239]],[[37.81493,127.70792],[37.81512,127.70755],[37.81544,127.70707],[37.81775,127.70398],[37.81807,127.70345]],[[37.81486,127.70811],[37.81493,127.70792]],[[37.82264,127.66207],[37.82256,127.66026],[37.82251,127.65912],[37.82242,127.65768],[37.82226,127.65658],[37.822,127.6545],[37.82193,127.65339],[37.82161,127.65151],[37.82118,127.64988],[37.82017,127.64791],[37.8191,127.64531],[37.81803,127.6435],[37.81783,127.64312]]];

  var map = L.map(el, { scrollWheelZoom: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 기여자'
  }).addTo(map);
  var railLine = L.polyline(rail, { color: '#c23b2a', weight: 4, opacity: .9, dashArray: '7 6' })
    .bindPopup(popupHtml('레일바이크 철길', '옛 경춘선 철길', 'railpark'))
    .addTo(map);

  var pts = [];
  var markers = {};
  spots.forEach(function (s) {
    var off = s.dir === 'left' ? [-8, 0] : s.dir === 'top' ? [0, -8] : [8, 0];
    markers[s.t] = L.circleMarker([s.lat, s.lng], {
      radius: s.st ? 6 : 7, weight: 2, fillOpacity: 1,
      color: s.st ? '#18201f' : '#ffffff',
      fillColor: s.st ? '#ffffff' : '#1d6273'
    })
      .bindTooltip(s.t, { permanent: true, direction: s.dir, offset: off, className: 'lbl' })
      .bindPopup(popupHtml(s.t, s.d, s.p))
      .addTo(map);
    pts.push([s.lat, s.lng]);
  });
  map.fitBounds(pts, { padding: [36, 36] });

  // 장소의 '지도에서 보기': 그 장소의 점들로 확대하고 설명 창을 엽니다.
  focusMap = function (key) {
    var names = GROUPS[key];
    if (!names) return;
    var bounds = L.latLngBounds(names.map(function (n) { return markers[n].getLatLng(); }));
    if (key === 'railpark') bounds.extend(railLine.getBounds());
    map.fitBounds(bounds, { padding: [56, 56], maxZoom: 15, animate: false });
    markers[names[0]].openPopup();
  };
  map.on('click', function () { map.scrollWheelZoom.enable(); });
  map.on('mouseout', function () { map.scrollWheelZoom.disable(); });
})();
