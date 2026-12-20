// 사진 목록. 이용 조건을 확인한 사진만 넣었습니다.
// asis: 공공누리 제3유형(변경 금지)이라 원본 파일을 자르거나 고치지 않고 그대로 보여 주는 사진
const KTO = 'https://conlab.visitkorea.or.kr/';
const commons = (file) => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file.replace(/ /g, '_'));
const open1 = (by) => ({ by: by ? '한국관광공사 ' + by : '한국관광공사', lic: '공공누리 제1유형', url: KTO });
const open3 = () => ({ by: '한국관광공사', lic: '공공누리 제3유형', url: KTO, asis: true });

export const PHOTOS = {
  /* 옛 강촌역과 경춘선 */
  'old-1984': { w: 1100, h: 1368, alt: '1984년, 바위산 아래 북한강 변 옛 강촌역 앞을 지나는 비둘기호 열차와 강 위의 다리', cap: '옛 강촌역 앞을 지나는 비둘기호 열차 (1984년 6월)', by: 'Konarail', lic: 'CC BY-SA 4.0', url: commons('Front of the Gangchon Station with Bidulgi Train 1984.jpg') },
  'old-1984-tongil': { w: 1000, h: 1223, alt: '1984년, 바위산 아래 강가 철길을 달리는 통일호 열차', cap: '같은 자리를 지나는 통일호 열차 (1984년 6월)', by: 'Konarail', lic: 'CC BY-SA 4.0', url: commons('Front of the Gangchon Station with Tongil Train 1984.jpg') },
  'old-2009': { w: 640, h: 480, alt: '바위산 아래 강가 축대 위에 선 옛 강촌역. 초록색 아치 승강장에 강촌이라고 적혀 있다', cap: '강가에 있던 옛 강촌역과 아치 승강장', by: '한성주', lic: '퍼블릭 도메인', url: commons('강촌역.JPG') },
  'old-winter': { w: 1500, h: 1125, alt: '눈 덮인 강변과 산 사이로 지나가는 붉은 철교', cap: '눈 내린 강촌과 경춘선 철교 (2008년 12월)', by: 'yeowatzup', lic: 'CC BY 2.0', url: commons('Gangchon, South Korea (3150017175).jpg') },
  'old-piers': { w: 1000, h: 1333, alt: '눈 쌓인 바위와 강 위로 뻗은 붉은 철교의 교각', cap: '눈 쌓인 강가의 경춘선 철교 (2008년 12월)', by: 'Kok Leng Yeo', lic: 'CC BY 2.0', url: commons('Ganchonline.jpg') },
  'old-baekyang': { w: 1024, h: 683, alt: '휘어진 철길과 백양리 역명판이 서 있는 옛 승강장', cap: '복선전철이 놓이기 전의 백양리역 (2009년 5월)', by: 'Lambda', lic: 'CC BY-SA 3.0', url: commons('KORAIL Baegyang-ri Station 03.JPG') },
  'station-now': { w: 1500, h: 1125, alt: '둥근 유리 외벽에 강촌역 간판이 달린 역 건물과 넓은 광장', cap: '지금의 강촌역 (2023년 12월)', by: 'Twotwo2019', lic: 'CC BY-SA 3.0', url: commons('Gangchon Station-front 3.jpg') },
  'baekyang-now': { w: 1500, h: 1125, alt: '강 건너에서 본 백양리역. 다리 위에 하얀 지붕 구조물이 있다', cap: '북한강 건너에서 본 백양리역 (2014년 5월)', by: 'Jhcbs1019', lic: 'CC BY-SA 4.0', url: commons('Gyeongchun Line Baegyangri Station.JPG') },

  /* 구곡폭포 */
  'gugok-falls': { w: 1500, h: 1001, alt: '나뭇가지 사이로 하얗게 쏟아지는 구곡폭포', cap: '구곡폭포 (2025년 8월)', ...open1('손명권') },
  'gugok-falls-tall': { w: 1000, h: 1499, alt: '바위벽을 타고 길게 떨어지는 구곡폭포', cap: '위에서 아래까지 본 구곡폭포 (2025년 8월)', ...open1('손명권') },
  'gugok-deck': { w: 1000, h: 1499, alt: '폭포 앞 나무 난간 전망대에서 올려다본 구곡폭포', cap: '폭포 앞 전망대 (2025년 8월)', ...open1('손명권') },
  'gugok-path': { w: 1500, h: 1000, alt: '계곡물 옆으로 난 숲길', cap: '폭포로 올라가는 계곡 옆 숲길 (2025년 8월)', ...open1('손명권') },
  'gugok-sign': { w: 1500, h: 1001, alt: '숲속 돌길 옆에 꼴이라고 적힌 한 글자 이정표', cap: '한 글자 이정표 ‘꼴’ (2025년 8월)', ...open1('손명권') },
  'gugok-tower': { w: 1500, h: 1000, alt: '사람 키보다 높은 둥근 돌탑', cap: '길가의 돌탑 (2025년 8월)', ...open1('손명권') },
  'gugok-pavilion': { w: 1500, h: 1001, alt: '숲속에 있는 단청 정자', cap: '구곡폭포 가는 길의 정자 (2025년 8월)', ...open1('손명권') },

  /* 문배마을 */
  'munbae-pond': { w: 940, h: 627, alt: '산으로 둘러싸인 문배마을 연못과 풀밭', cap: '산으로 둘러싸인 문배마을', ...open1() },
  'munbae-house': { w: 940, h: 627, alt: '큰 나무 두 그루 사이의 노란 문 집', cap: '문배마을의 집', ...open1() },
  'munbae-field': { w: 940, h: 627, alt: '밭과 마을 길, 뒤로 이어진 산', cap: '문배마을의 밭과 마을 길', ...open1() },

  /* 강촌유원지 */
  'yuwonji-train': { w: 940, h: 626, alt: '강촌의 옛 철교를 건너는 파란 기관차와 노란색, 빨간색 객차', cap: '옛 철교를 건너는 낭만열차', ...open1() },
  'yuwonji-bridge': { w: 940, h: 626, alt: '강촌천 위를 가로지르는 옛 철교와 산책로', cap: '강촌천과 옛 경춘선 철교', ...open1() },
  'yuwonji-river': { w: 940, h: 626, alt: '왼쪽 축대 위 옛 강촌역 승강장과 오른쪽으로 넓게 흐르는 북한강', cap: '옛 강촌역 승강장(왼쪽)과 북한강', ...open1() },
  'yuwonji-daegyo': { w: 940, h: 627, alt: '잔잔한 북한강에 비친 강촌대교와 산', cap: '북한강과 강촌대교', ...open1() },
  'yuwonji-stream': { w: 940, h: 626, alt: '나무가 늘어선 강촌천', cap: '강촌유원지를 지나는 강촌천', ...open1() },
  'yuwonji-park': { w: 940, h: 626, alt: '강촌천 옆 풀밭 사이로 난 산책로', cap: '강촌천 산책로', ...open1() },
  'yuwonji-street': { w: 940, h: 626, alt: '사륜바이크가 줄지어 선 강촌 거리', cap: '강촌유원지 거리', ...open1() },

  /* 강촌레일파크 */
  'rail-autumn': { w: 1500, h: 1000, alt: '단풍 든 산 아래 철길을 줄지어 달리는 빨간 레일바이크', cap: '가을 철길을 달리는 레일바이크 (2014년 10월)', ...open1('이범수') },
  'rail-ride': { w: 1500, h: 1000, alt: '차양을 단 빨간 레일바이크가 억새 옆 철길을 달리는 모습', cap: '억새 옆을 지나는 레일바이크 (2014년 10월)', ...open1('이범수') },
  'rail-umbrella': { w: 1500, h: 1000, alt: '색색의 우산이 걸린 탑승장에 줄지어 선 레일바이크', cap: '우산이 걸린 김유정 탑승장 (2026년 3월)', ...open1('김지호') },
  'rail-fountain': { w: 1500, h: 1000, alt: '책장 모양 벽 앞 연못에 선 Rail Park 글자 조형물', cap: '김유정 광장의 글자 조형물 (2026년 3월)', ...open1('김지호') },
  'rail-frame': { w: 1500, h: 1000, alt: '커다란 사진틀 안에 레일바이크가 놓인 조형물', cap: '레일바이크가 놓인 사진틀 조형물 (2026년 3월)', ...open1('김지호') },
  'rail-tunnel': { w: 1000, h: 1535, alt: '단풍 사이로 터널을 빠져나오는 레일바이크 행렬', cap: '단풍 든 레일바이크 철길 (2019년)', ...open1('김교창') },
  'rail-books': { w: 1500, h: 1000, alt: '건물 벽 전체가 커다란 책이 꽂힌 책장처럼 꾸며진 광장', cap: '김유정 광장의 Book Wall (2026년 3월)', ...open1('김지호') },
  'rail-train': { w: 1500, h: 1001, alt: 'GANGCHON RAIL PARK라고 적힌 빨간 낭만열차에 사람들이 타는 모습', cap: '중간휴게소에서 이어지는 낭만열차 (2025년 11월)', by: 'Gage Skidmore', lic: 'CC BY-SA 4.0', url: commons('Gangchon Rail Park train - 54971861637.jpg') },

  /* 옛 김유정역 */
  'gimyu-station': { w: 1500, h: 1000, alt: '주황색 기와지붕과 세모난 현관이 있는 옛 김유정역', cap: '옛 김유정역 (2026년 3월)', ...open1('김지호') },
  'gimyu-train': { w: 1500, h: 1000, alt: '옛 승강장에 멈춰 있는 무궁화호 열차', cap: '철로에 남아 있는 무궁화호 열차 (2026년 3월)', ...open1('김지호') },
  'gimyu-inside': { w: 1500, h: 1000, alt: '파란 의자와 나무 탁자가 놓인 열차 안 북카페', cap: '열차 안 북카페 (2026년 3월)', ...open1('김지호') },
  'gimyu-window': { w: 1500, h: 1000, alt: '열차 창문 너머로 보이는 옛 김유정역 건물', cap: '열차 창으로 본 옛 김유정역 (2026년 3월)', ...open1('김지호') },
  'gimyu-stove': { w: 1000, h: 1500, alt: '커다란 주전자가 난로 위에 놓인 옛 역 대합실', cap: '옛 역 대합실의 난로와 주전자 (2026년 3월)', ...open1('김지호') },

  /* 등선폭포 */
  'deungseon-falls': { w: 470, h: 627, alt: '좁은 바위 협곡 사이로 떨어지는 등선폭포', cap: '등선폭포', ...open3() },
  'deungseon-gorge': { w: 940, h: 626, alt: '양쪽 바위벽이 높이 솟은 협곡과 안쪽의 폭포', cap: '삼악산 협곡의 폭포', ...open3() },
  'deungseon-second': { w: 940, h: 626, alt: '바위 사이로 떨어지는 삼악산의 폭포', cap: '삼악산의 폭포', ...open3() },

  /* 삼악산 */
  'samak-lake': { w: 1500, h: 1000, alt: '푸른 산 너머로 의암호와 춘천 시내가 보이는 풍경', cap: '삼악산에서 내려다본 의암호 (2025년 5월)', ...open1('황성훈') },
  'samak-autumn': { w: 1500, h: 1000, alt: '갈색과 주황색으로 물든 삼악산 능선', cap: '가을 삼악산 능선 (2023년 11월)', ...open1('우창민') },
  'samak-peak': { w: 1500, h: 1000, alt: '푸른 숲 위로 솟은 삼악산 바위 봉우리', cap: '삼악산 바위 봉우리 (2025년 5월)', ...open1('황성훈') },
  'samak-skywalk': { w: 1500, h: 1000, alt: '산비탈 위로 뻗은 스카이워크와 의암호', cap: '삼악산 스카이워크 (2024년 8월)', ...open1('김지호') },
  'samak-rock': { w: 1500, h: 1125, alt: '소나무가 자라는 삼악산의 바위 봉우리', cap: '삼악산 정상부 (2023년 12월)', by: 'Sadopaul', lic: 'CC BY 4.0', url: commons('삼악산 정상 3.jpg') },

  /* 엘리시안 강촌 */
  'elysian-snow': { w: 940, h: 529, alt: '나무마다 눈꽃이 핀 산 사이의 스키 슬로프', cap: '눈꽃 핀 엘리시안 강촌 스키장', ...open3() },
  'elysian-night': { w: 940, h: 633, alt: '불을 밝힌 밤의 스키 슬로프', cap: '엘리시안 강촌의 밤 슬로프', ...open3() },
  'elysian-golf': { w: 940, h: 627, alt: '산으로 둘러싸인 푸른 골프장', cap: '엘리시안 강촌 골프장', ...open3() },
  'elysian-pool': { w: 940, h: 627, alt: '산을 배경으로 한 야외 수영장', cap: '엘리시안 강촌 야외 수영장', ...open3() }
};

// small: 목록에 쓰는 작은 파일. 제3유형 사진은 원본 하나뿐입니다.
export const src = (id, small) => 'images/' + id + (PHOTOS[id].asis ? '.jpg' : small ? '-s.webp' : '.webp');

// 엽서에 쓸 수 있는 사진: 잘라 쓰는 것이 허락된 것만
export const CARD_PHOTOS = [
  ['old-1984', 0.62], ['yuwonji-train', 0.5], ['gugok-falls', 0.4], ['rail-autumn', 0.6],
  ['gimyu-station', 0.5], ['samak-lake', 0.5], ['old-winter', 0.5], ['munbae-pond', 0.5]
];
