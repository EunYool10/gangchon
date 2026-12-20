// 내용 출처와 사용한 자료
const W = (t) => 'https://ko.wikipedia.org/wiki/' + encodeURIComponent(t);
const C = (no) => 'https://www.chuncheon.go.kr/tour/destination/all-tour/detail/?tourId=' + no;
const B = (a, b) => 'https://bomnae.chuncheon.go.kr/contentView?contentNo=' + a + '&no=' + b;
const KTO = 'https://korean.visitkorea.or.kr/';

export const SOURCES = [
  ['강촌 이야기', [
    ['위키백과 ‘강촌역’', W('강촌역')],
    ['위키백과 ‘남산면 (춘천시)’', W('남산면_(춘천시)')],
    ['춘천시 소식지 봄내 328호 (2018.5)', B(365, 328)],
    ['봄내 354호 (2020.7)', B(921, 354)],
    ['경향신문 2019.10.2', 'https://www.khan.co.kr/article/201910021628001'],
    ['경향신문 2026.8.6', 'https://www.khan.co.kr/article/202608061149001']]],
  ['구곡폭포 · 문배마을', [
    ['춘천시 관광 포털 ‘구곡폭포’', C(185)],
    ['춘천시 관광 포털 ‘문배마을’', C(197)],
    ['춘천시 관광 포털 ‘봄내길 2코스’', C(202)],
    ['대한민국 구석구석', KTO],
    ['봄내 336호 (2019.1)', B(167, 336)],
    ['봄내 378호 (2022.7)', B(1370, 378)],
    ['토요경제 2024.11.8', 'https://www.sateconomy.co.kr/news/view/1065602814540796'],
    ['매일경제 2021.9.10 (한 글자 이정표)', 'https://v.daum.net/v/20210910165701453']]],
  ['옛 강촌역 · 강촌유원지', [
    ['춘천시 관광 포털 ‘강촌유원지’', C(182)],
    ['춘천시 관광 포털 ‘봄내길 5코스’', C(207)],
    ['봄내 328호', B(365, 328)],
    ['봄내 354호', B(921, 354)],
    ['경향신문 2026.8.6', 'https://www.khan.co.kr/article/202608061149001'],
    ['위키백과 ‘강촌역’', W('강촌역')]]],
  ['강촌레일파크 · 옛 김유정역', [
    ['강촌레일파크 코스 소개', 'https://www.railpark.co.kr/course/gimyujeong/intro'],
    ['운행시간 및 요금', 'https://www.railpark.co.kr/course/gimyujeong/schedule'],
    ['예약 안내', 'https://www.railpark.co.kr/reserve/guide'],
    ['춘천시 관광 포털 ‘강촌레일바이크’', C(180)],
    ['대한민국 구석구석 ‘옛 김유정역’', KTO]]],
  ['등선폭포 · 삼악산', [
    ['한국관광공사 관광정보 ‘등선폭포(삼악산)’', 'https://www.ktriptips.com/kor/tourspot/125655'],
    ['대한민국 구석구석 ‘삼악산’', KTO],
    ['위키백과 ‘삼악산 (강원)’', W('삼악산_(강원)')]]],
  ['엘리시안 강촌', [
    ['춘천시 관광 포털 ‘엘리시안강촌’', C(219)],
    ['대한민국 구석구석', KTO],
    ['이코노미스트 2026.11.26', 'https://economist.co.kr/article/view/ecn202611260017']]],
  ['지도 · 이동 거리와 시간', [
    ['© OpenStreetMap 기여자 (ODbL)', 'https://www.openstreetmap.org/copyright'],
    ['OSRM 길 찾기', 'https://project-osrm.org/']]]
];

export const LICENSES = {
  '공공누리 제1유형': ['출처 표시', 'https://www.kogl.or.kr/info/license.do'],
  '공공누리 제3유형': ['출처 표시, 변경 금지', 'https://www.kogl.or.kr/info/license.do'],
  'CC BY 2.0': ['', 'https://creativecommons.org/licenses/by/2.0/deed.ko'],
  'CC BY 4.0': ['', 'https://creativecommons.org/licenses/by/4.0/deed.ko'],
  'CC BY-SA 3.0': ['', 'https://creativecommons.org/licenses/by-sa/3.0/deed.ko'],
  'CC BY-SA 4.0': ['', 'https://creativecommons.org/licenses/by-sa/4.0/deed.ko'],
  '퍼블릭 도메인': ['', '']
};
