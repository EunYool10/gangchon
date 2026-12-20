// 강촌 퀴즈. 첫 번째 보기가 정답이고, 보여 줄 때 순서를 섞습니다.
import { $, $$ } from '../lib/dom.js';

const ALL = [
  { q: '강촌의 옛 이름 ‘물깨말’은 무슨 뜻일까요?', a: ['물가에 있는 마을', '물레방아가 있는 마을', '맑은 물이 솟는 마을'], w: '북한강 강가에 있는 마을이라서 붙은 이름입니다.', p: 'story' },
  { q: '경춘선 강촌역은 언제 처음 문을 열었을까요?', a: ['1939년', '1969년', '1984년'], w: '1939년에 강가에서 문을 열었고, 2010년에 지금 자리로 옮겼습니다.', p: 'story' },
  { q: '구곡폭포라는 이름은 어디에서 왔을까요?', a: ['아홉 굽이를 돌아 떨어져서', '아홉 마을을 지나 흘러서', '폭포가 아홉 개라서'], w: '아홉 굽이를 돌아 떨어진다고 해서 붙은 이름이고, 구구리폭포라고도 부릅니다.', p: 'places/gugok' },
  { q: '구곡폭포 길의 한 글자 이정표는 ‘꿈’에서 시작해 무엇으로 끝날까요?', a: ['끝', '꾼', '깡'], w: '꿈, 끼, 꾀, 깡, 꾼, 끈, 꼴, 깔, 끝 아홉 글자가 차례로 서 있습니다.', p: 'places/gugok' },
  { q: '문배마을은 생김새가 무엇을 닮았다고 할까요?', a: ['짐을 가득 실은 배', '활짝 열린 대문', '잘 익은 돌배'], w: '짐을 가득 실은 배를 닮아 문배마을이라 불렸다고 합니다.', p: 'places/munbae' },
  { q: '2016년에 다시 놓인 강촌 출렁다리의 길이는?', a: ['58m', '158m', '277m'], w: '277m는 1972년에 놓였다가 1985년에 철거된 옛 출렁다리의 길이입니다.', p: 'places/yuwonji' },
  { q: '강촌레일파크 레일바이크 코스에 없는 터널은?', a: ['눈꽃 터널', '은하수 터널', '비눗방울 터널', '클럽 터널'], w: '핑크뮬리, 비눗방울, 은하수, 클럽 터널을 차례로 지납니다.', p: 'places/railpark' },
  { q: '레일바이크를 타려면 어느 역으로 가야 할까요?', a: ['김유정역', '강촌역', '백양리역'], w: '탑승장은 강촌역에서 춘천 방향으로 한 정거장 더 간 김유정역에 있습니다.', p: 'places/railpark' },
  { q: '옛 김유정역이 처음 문을 열 때 이름은?', a: ['신남역', '남산역', '실레역'], w: '1939년 신남역으로 시작해 2004년 김유정역으로 이름을 바꿨습니다.', p: 'places/gimyu' },
  { q: '삼악산이라는 이름은 왜 붙었을까요?', a: ['봉우리가 세 개라서', '세 마을에 걸쳐 있어서', '폭포가 세 개라서'], w: '용화봉, 등선봉, 청운봉 세 봉우리가 있습니다.', p: 'places/samak' }
];
const mix = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export const html = '<div class="quiz" id="quiz" tabindex="-1"></div>';

export function mount() {
  const box = $('#quiz'), focus = () => box.focus({ preventScroll: true });
  let qs = [], at = 0, score = 0;
  const start = () => { qs = mix(ALL); at = 0; score = 0; ask(); };

  function ask() {
    const q = qs[at];
    box.innerHTML = `<p class="fine">${qs.length}문제 중 ${at + 1}번 · 맞힌 문제 ${score}</p><h2>${q.q}</h2>
      <ul class="choices">${mix(q.a).map((a) => `<li><button type="button" data-a="${a}">${a}</button></li>`).join('')}</ul><div class="quiz-r" role="status"></div>`;
    $$('[data-a]', box).forEach((b) => b.addEventListener('click', () => answer(q, b.dataset.a)));
  }
  function answer(q, picked) {
    const right = picked === q.a[0], last = at === qs.length - 1;
    if (right) score++;
    $$('[data-a]', box).forEach((b) => {
      b.disabled = true;
      if (b.dataset.a === q.a[0]) { b.className = 'ok'; b.insertAdjacentHTML('beforeend', '<small>정답</small>'); }
      else if (b.dataset.a === picked) { b.className = 'no'; b.insertAdjacentHTML('beforeend', '<small>고른 답</small>'); }
    });
    $('.quiz-r', box).innerHTML = `<p><b>${right ? '맞았어요.' : '아쉬워요.'}</b> ${q.w} <a href="#/${q.p}">설명 보기</a></p><button type="button" class="btn">${last ? '결과 보기' : '다음 문제'}</button>`;
    const next = $('.quiz-r button', box);
    next.addEventListener('click', () => { if (last) finish(); else { at++; ask(); } focus(); });
    next.focus({ preventScroll: true });
  }
  function finish() {
    box.innerHTML = `<p class="fine">결과</p><h2>${qs.length}문제 중 ${score}문제를 맞혔어요</h2><p>${score === qs.length ? '강촌을 속속들이 알고 있네요.' : '답은 모두 이 누리집 안에 있습니다.'}</p>
      <div class="btns"><button type="button" class="btn">다시 풀기</button><a class="btn-line" href="#/story">강촌 이야기 읽기</a></div>`;
    $('button', box).addEventListener('click', () => { start(); focus(); });
  }
  start();
  return () => {};
}
