// 관광지 정보. 요금과 시간은 2026년 12월 20일에 확인한 내용입니다.
// lat/lng: OpenStreetMap과 한국관광공사 관광정보의 좌표
// gate: 차가 닿는 곳(routes.js에서 쓰는 이름)
// info 한 줄: [이름, 내용, 덧붙이는 말]

export const CHECKED = '2026년 12월 20일';

export const TAGS = { nature: '자연', history: '역사', active: '액티비티', walk: '걷기' };

export const PLACES = [
  {
    id: 'gugok', name: '구곡폭포', tags: ['nature', 'walk'], lat: 37.79230, lng: 127.60997, gate: 'gugok',
    lead: '아홉 굽이를 돌아 떨어지는 높이 약 50m 폭포',
    photos: ['gugok-falls', 'gugok-falls-tall', 'gugok-path', 'gugok-sign', 'gugok-deck', 'gugok-tower', 'gugok-pavilion'],
    body: [
      { p: '봉화산 기슭의 폭포입니다. 아홉 굽이를 돌아 떨어진다고 해서 구곡폭포라 하고, 구구리폭포라고도 부릅니다.' },
      { p: '매표소에서 폭포로 가는 길에는 정자와 돌탑이 있고, 굽이마다 한 글자가 적힌 이정표가 서 있습니다.' }
    ],
    signs: true,
    brief: { time: '09:00~17:00', fee: '2,000원', park: '소형 208대', wc: '있음', tel: '033-261-0088' },
    info: [
      ['주소', '남산면 강촌구곡길 254'],
      ['시간', '09:00~17:00', '연중무휴'],
      ['입장료', '2,000원', '입장하면 춘천사랑상품권 제공 · 춘천·홍천·화천·양구·인제 주민, 65세 이상, 6세 이하, 장애인, 국가유공자 등 면제'],
      ['가는 길', '강촌역에서 매표소까지 걸어서 약 1시간', '매표소에서 폭포까지 15분쯤 더'],
      ['주차', '소형 208대, 대형 8대, 장애인 7대', '경형 1,000원 · 소형 2,000원 · 대형 4,000원'],
      ['화장실', '있음'],
      ['문의', { tel: '033-261-0088' }]
    ],
    stay: 60, walkLevel: 1,
    seasons: { summer: '큰비가 내린 뒤에 물줄기가 가장 웅장합니다', autumn: '폭포 주변에 단풍이 듭니다', winter: '폭포가 얼어붙어 빙벽을 타는 사람들이 찾아옵니다' }
  },
  {
    id: 'munbae', name: '문배마을', tags: ['nature', 'walk'], lat: 37.79010, lng: 127.60553, gate: 'gugok',
    lead: '구곡폭포 위 산속 분지에 자리한 옛 화전민 마을',
    photos: ['munbae-pond', 'munbae-house', 'munbae-field'],
    body: [
      { p: '구곡폭포 입구에서 오른쪽 능선길로 40여 분 오르면 산 정상처럼 보이는 2만여 평의 분지가 나타나는데, 이곳이 문배마을입니다. 옛 화전민들의 마을입니다.' },
      { p: '마을 생김새가 짐을 가득 실은 배를 닮아 문배마을이라 불렸다고 합니다. 주민들이 하는 식당에서 산채비빔밥, 손두부, 토종닭 요리를 팝니다.' }
    ],
    brief: { time: '상시 개방', fee: '2,000원 (구곡폭포 매표소)', park: '구곡폭포 주차장', wc: '있음', tel: '033-261-0088' },
    info: [
      ['주소', '남산면 강촌문배길'],
      ['시간', '상시 개방'],
      ['입장료', '2,000원', '구곡폭포 매표소를 지날 때 냄'],
      ['가는 길', '구곡폭포 입구에서 능선길로 걸어서 40여 분'],
      ['화장실', '있음'],
      ['문의', { tel: '033-261-0088' }, '구곡폭포 관리사무소']
    ],
    stay: 60, walkLevel: 2,
    seasons: {}
  },
  {
    id: 'oldstation', name: '옛 강촌역', tags: ['history'], lat: 37.81568, lng: 127.63350, gate: 'oldstation',
    lead: '1939년부터 2010년까지 기차가 서던 북한강 가의 역',
    photos: ['yuwonji-river', 'old-2009', 'old-1984', 'old-1984-tongil', 'old-piers', 'old-winter'],
    body: [
      { p: '경춘선 강촌역은 1939년 이 강가에서 문을 열었습니다. 1970~80년대에는 대학생들이 기차를 타고 MT를 오던 역이었습니다.' },
      { p: '2010년 복선전철이 놓이면서 역은 600m쯤 떨어진 지금 자리로 옮겨 갔습니다. 지금은 김유정역에서 출발한 레일바이크 손님이 낭만열차를 타고 이곳에 내립니다.' }
    ],
    brief: { time: '바깥에서 언제든', fee: '없음', park: '강촌유원지', wc: '', tel: '033-262-4464' },
    info: [
      ['위치', '남산면 강촌리 북한강 가', '강촌유원지와 붙어 있음'],
      ['시간', '바깥에서 언제든 볼 수 있음'],
      ['입장료', '없음'],
      ['가는 길', '강촌역에서 600m쯤', '찻길을 따라 걸으면 20분쯤'],
      ['문의', { tel: '033-262-4464' }, '강촌유원지']
    ],
    stay: 30, walkLevel: 0,
    seasons: { winter: '눈이 내리면 강가의 옛 철교까지 하얗게 덮입니다' }
  },
  {
    id: 'yuwonji', name: '강촌유원지', tags: ['history', 'walk'], lat: 37.81345, lng: 127.63360, gate: 'yuwonji',
    lead: '출렁다리와 노래비, 강변 산책로가 있는 옛 MT 명소',
    photos: ['yuwonji-train', 'yuwonji-bridge', 'yuwonji-daegyo', 'yuwonji-stream', 'yuwonji-park', 'yuwonji-street'],
    body: [
      { h: '출렁다리', p: '1972년에 처음 놓인 길이 277m의 출렁다리는 1981년 새 강촌교가 생기고 안전 문제가 불거져 1985년에 철거됐습니다. 2016년 9월 강촌천 위에 길이 58m로 다시 놓였습니다.' },
      { h: '노래비', p: '‘강촌에 살고 싶네’ 노래비는 2005년에 세워졌고, 버튼을 누르면 노래가 흘러나옵니다.' },
      { h: '물깨말 정원', p: '2026년 8월 출렁다리 옆에 문을 연 약 2,000㎡ 정원입니다. 기찻길 산책로와 암석원이 있습니다.' }
    ],
    brief: { time: '상시 개방', fee: '무료', park: '가능', wc: '', tel: '033-262-4464' },
    info: [
      ['주소', '남산면 강촌로 34'],
      ['시간', '상시 개방', '연중무휴'],
      ['입장료', '무료'],
      ['가는 길', '강촌역에서 걸어서 20분 안쪽'],
      ['주차', '가능'],
      ['문의', { tel: '033-262-4464' }]
    ],
    stay: 60, walkLevel: 1,
    seasons: {}
  },
  {
    id: 'railpark', name: '강촌레일파크', tags: ['active', 'history'], lat: 37.81681, lng: 127.71322, gate: 'railpark',
    lead: '옛 경춘선 철길을 레일바이크와 낭만열차로 달리는 8.5km',
    photos: ['rail-autumn', 'rail-tunnel', 'rail-umbrella', 'rail-books', 'rail-fountain', 'rail-frame', 'rail-ride', 'rail-train'],
    body: [
      { p: '김유정역 탑승장에서 옛 강촌역까지 8.5km를 갑니다. 처음 6km는 레일바이크로 달리고, 중간휴게소에서 낭만열차로 갈아타 북한강을 따라 2.5km를 더 갑니다. 레일바이크 구간은 주로 내리막입니다.' },
      { p: '핑크뮬리, 비눗방울, 은하수, 클럽 터널을 차례로 지납니다. 편도 코스라서 김유정역까지는 무료 셔틀버스로 돌아옵니다.' }
    ],
    course: true,
    brief: { time: '09:00~17:30, 9번 출발', fee: '2인승 40,000원', park: '100대', wc: '있음', tel: '033-245-1000' },
    info: [
      ['탑승장', '신동면 김유정로 1383 (김유정역)'],
      ['출발', '09:00 · 10:00 · 11:00 · 12:00 · 13:30 · 14:30 · 15:30 · 16:30 · 17:30', '5~10월 주말과 공휴일은 18:30 추가 · 설날과 추석 당일은 13:30부터'],
      ['요금', '2인승 40,000원, 4인승 56,000원', '세 사람은 4인승, 다섯 사람은 2인승과 4인승 한 대씩'],
      ['할인', '수험생 30%', '수능 다음 날~1월 31일, 수험표 지참 · 춘천·가평 주민, 장애인, 국가유공자 20%'],
      ['주차', '100대'],
      ['휠체어', '동행 바이크 3인승 40,000원', '휠체어 1명과 동반 2명 · 3~11월 · 전화 예약'],
      ['예약', { url: 'https://www.railpark.co.kr/', text: 'railpark.co.kr' }, '당일 예약은 안 되고 현장 구매는 선착순 · 출발 20분 전까지 도착'],
      ['문의', { tel: '033-245-1000' }]
    ],
    stay: 120, walkLevel: 0,
    seasons: { autumn: '철길 옆 산에 단풍이 들고 김유정 광장에 핑크뮬리가 핍니다' }
  },
  {
    id: 'gimyu', name: '옛 김유정역', tags: ['history'], lat: 37.81946, lng: 127.71651, gate: 'gimyu',
    lead: '우리나라에서 처음으로 사람 이름을 붙인 기차역',
    photos: ['gimyu-station', 'gimyu-train', 'gimyu-inside', 'gimyu-window', 'gimyu-stove'],
    body: [
      { p: '1939년 신남역으로 문을 열어 2004년 김유정역으로 이름을 바꿨습니다. 우리나라 기차역 가운데 처음으로 사람 이름을 쓴 역입니다. 2010년 경춘선 전철이 개통하고 새 역이 생기면서 옛 역은 문을 닫았습니다.' },
      { p: '역사 안은 옛 모습을 살려 두었고, 철로에 남은 무궁화호 열차는 북카페와 관광안내센터로 바뀌었습니다.' }
    ],
    brief: { time: '바깥 상시, 실내 월요일 쉼', fee: '무료', park: '무료', wc: '있음', tel: '033-261-7780' },
    info: [
      ['주소', '신동면 김유정로 1435'],
      ['시간', '바깥은 상시 개방', '실내는 월요일 쉼'],
      ['입장료', '무료'],
      ['가는 길', '경춘선 김유정역 옆'],
      ['주차', '무료'],
      ['화장실', '있음'],
      ['문의', { tel: '033-261-7780' }]
    ],
    stay: 40, walkLevel: 0,
    seasons: {}
  },
  {
    id: 'deungseon', name: '등선폭포', tags: ['nature', 'walk'], lat: 37.82861, lng: 127.65750, gate: 'deungseon',
    lead: '좁고 깊은 바위 협곡 안쪽의 폭포',
    photos: ['deungseon-gorge', 'deungseon-falls', 'deungseon-second'],
    body: [
      { p: '삼악산에는 협곡을 따라 크고 작은 폭포가 이어지는데, 그중 등선폭포가 가장 유명합니다. 산행로에 들어서면 규암이 갈라져 생긴 좁고 깊은 협곡이 나타납니다.' },
      { p: '주변의 승학폭포, 백련폭포, 비룡폭포 등과 함께 ‘등선 8경’을 이룹니다.' }
    ],
    brief: { time: '08:00~17:00', fee: '2,000원', park: '가능', wc: '주차장에 있음', tel: '033-262-2215' },
    info: [
      ['주소', '서면 덕두원리 118-2'],
      ['시간', '08:00~17:00', '연중무휴'],
      ['입장료', '2,000원', '입장하면 춘천사랑상품권 2,000원 제공 · 춘천시민, 경로, 장애인, 국가유공자 등 면제'],
      ['가는 길', '강촌유원지에서 동쪽으로 2km쯤'],
      ['주차', '가능', '경형 1,000원 · 소형 2,000원 · 대형 4,000원'],
      ['문의', { tel: '033-262-2215' }, '등선폭포 매표소']
    ],
    stay: 40, walkLevel: 1,
    seasons: { summer: '협곡과 폭포가 서늘해서 더위를 피하러 오는 사람이 많습니다' }
  },
  {
    id: 'samak', name: '삼악산', tags: ['nature', 'active', 'walk'], lat: 37.83972, lng: 127.66037, gate: 'deungseon',
    lead: '의암호와 북한강이 내려다보이는 세 봉우리의 산',
    photos: ['samak-peak', 'samak-lake', 'samak-autumn', 'samak-rock', 'samak-skywalk'],
    body: [
      { p: '용화봉(654m), 등선봉(632m), 청운봉(546m) 세 봉우리가 있어 삼악산이라 부릅니다. 이름에 ‘악산’이 들어가는 만큼 산세가 험하고 가파릅니다. 1973년 강원도 기념물로 지정됐습니다.' },
      { p: '산에 들어가는 주요 길은 등선폭포 매표소와 의암 매표소이고, 의암 쪽에서 오르는 길은 암벽이 있는 어려운 코스입니다. 정상에 오르면 의암호와 북한강, 춘천 시내가 한눈에 보입니다.' }
    ],
    brief: { time: '08:00~17:00', fee: '2,000원', park: '가능', wc: '주차장에 있음', tel: '033-262-2215' },
    info: [
      ['주소', '서면 경춘로 1401-25'],
      ['높이', '654m (용화봉)'],
      ['시간', '08:00~17:00', '연중무휴'],
      ['입장료', '2,000원'],
      ['가는 길', '등선폭포 매표소에서 협곡을 지나 오름', '용화봉까지 지도 거리 2.2km'],
      ['주차', '가능'],
      ['문의', { tel: '033-262-2215' }]
    ],
    stay: 180, walkLevel: 3, climb: true,
    seasons: { autumn: '능선이 갈색과 주황색으로 물듭니다' }
  },
  {
    id: 'elysian', name: '엘리시안 강촌', tags: ['active'], lat: 37.81666, lng: 127.58714, gate: 'elysian',
    lead: '전철로 갈 수 있는 스키장과 골프장, 콘도',
    photos: ['elysian-snow', 'elysian-night', 'elysian-golf', 'elysian-pool'],
    body: [
      { h: '스키장', p: '올겨울은 2026년 11월 28일에 문을 열었습니다. 슬로프 10개 가운데 8개가 초·중급자용이고, 눈썰매장도 있습니다.' },
      { h: '다른 시설', p: '27홀 골프장, 객실 222개의 콘도, 야외 수영장, 캠핑장이 있습니다.' }
    ],
    brief: { time: '시설마다 다름', fee: '누리집에서 확인', park: '가능', wc: '있음', tel: '033-260-2000' },
    info: [
      ['주소', '남산면 북한강변길 688'],
      ['가는 길', '경춘선 백양리역에서 무료 셔틀버스'],
      ['요금', { url: 'https://www.elysian.co.kr/', text: 'elysian.co.kr' }],
      ['주차', '가능'],
      ['화장실', '있음'],
      ['문의', { tel: '033-260-2000' }]
    ],
    stay: 240, walkLevel: 0,
    seasons: { winter: '스키장과 눈썰매장이 문을 엽니다' }
  }
];
export const place = (id) => PLACES.find((p) => p.id === id);

/* 경춘선 역. node: 길 계산에서 쓰는 자리 */
export const STATIONS = [
  { id: 'baekyang', name: '백양리역', lat: 37.83081, lng: 127.58918, node: 'baekyang', near: '엘리시안 강촌' },
  { id: 'gangchon', name: '강촌역', lat: 37.80572, lng: 127.63412, node: 'gangchon', near: '강촌유원지, 옛 강촌역, 구곡폭포' },
  { id: 'gimyuStation', name: '김유정역', lat: 37.81844, lng: 127.71408, node: 'railpark', near: '레일바이크 탑승장, 옛 김유정역' }
];
export const station = (id) => STATIONS.find((s) => s.id === id);

/* 주변 편의시설: OpenStreetMap에 등록된 곳 */
export const FACILITY_KINDS = { parking: '주차장', wc: '화장실', ticket: '매표소', bus: '버스 정류장', food: '카페·식당' };
export const FACILITIES = [
  { k: 'parking', n: '구곡폭포 주차장', lat: 37.79773, lng: 127.61693 },
  { k: 'parking', n: '강촌천 옆 주차장', lat: 37.81281, lng: 127.63679 },
  { k: 'parking', n: '등선폭포 앞 주차장', lat: 37.82486, lng: 127.65926 },
  { k: 'parking', n: '삼악산 주차장', lat: 37.82525, lng: 127.66190 },
  { k: 'parking', n: '엘리시안 강촌 주차장', lat: 37.81729, lng: 127.59124 },
  { k: 'parking', n: '김유정역 앞 주차장', lat: 37.81747, lng: 127.71387 },
  { k: 'wc', n: '삼악산 주차장 화장실', lat: 37.82545, lng: 127.66264 },
  { k: 'wc', n: '엘리시안 강촌 스키장 화장실', lat: 37.81541, lng: 127.59223 },
  { k: 'ticket', n: '등선폭포 매표소', lat: 37.82560, lng: 127.65937 },
  { k: 'ticket', n: '강촌레일바이크 매표소', lat: 37.81630, lng: 127.71286 },
  { k: 'bus', n: '강촌역', lat: 37.80627, lng: 127.63370 },
  { k: 'bus', n: '(구)강촌역', lat: 37.81540, lng: 127.63260 },
  { k: 'bus', n: '강촌유원지', lat: 37.81361, lng: 127.63361 },
  { k: 'bus', n: '강촌노래비', lat: 37.81372, lng: 127.63406 },
  { k: 'bus', n: '구곡폭포종점', lat: 37.79721, lng: 127.61657 },
  { k: 'bus', n: '삼악산', lat: 37.82491, lng: 127.66043 },
  { k: 'bus', n: '백양리역', lat: 37.83118, lng: 127.58876 },
  { k: 'bus', n: '김유정역', lat: 37.81720, lng: 127.71479 },
  { k: 'food', n: '1939 카페', lat: 37.81330, lng: 127.63407 },
  { k: 'food', n: '문광포차', lat: 37.81354, lng: 127.63347 },
  { k: 'food', n: '금병산숯불철판닭갈비', lat: 37.81643, lng: 127.71488 }
];

/* 포토 스팟: 사진과 안내 자료로 자리를 확인한 곳 */
export const PHOTO_SPOTS = [
  { id: 'deck', place: 'gugok', name: '폭포 앞 전망대', photo: 'gugok-deck', lat: 37.79263, lng: 127.60987, where: '매표소에서 15분쯤 올라간 길 끝의 나무 난간 전망대', how: '폭포가 길어서 세로로 찍으면 위에서 아래까지 담깁니다.' },
  { id: 'letters', place: 'gugok', name: '한 글자 이정표 길', photo: 'gugok-sign', lat: 37.79483, lng: 127.60950, where: '매표소에서 폭포로 가는 길의 굽이마다', how: '‘꿈’부터 ‘끝’까지 아홉 글자를 차례로 찍으면 한 벌이 됩니다.' },
  { id: 'ironbridge', place: 'yuwonji', name: '옛 철교를 건너는 낭만열차', photo: 'yuwonji-train', lat: 37.81540, lng: 127.63380, where: '강촌천 산책로에서 옛 철교 쪽', how: '레일바이크 손님을 태운 낭만열차가 옛 강촌역으로 들어올 때 다리를 건넙니다.' },
  { id: 'arches', place: 'oldstation', name: '아치 승강장과 북한강', photo: 'yuwonji-river', lat: 37.81568, lng: 127.63350, where: '옛 강촌역 아래 강변길', how: '축대 위의 초록 아치와 강이 한 장에 들어옵니다.' },
  { id: 'umbrella', place: 'railpark', name: '우산이 걸린 탑승장', photo: 'rail-umbrella', lat: 37.81681, lng: 127.71322, where: '김유정역 레일바이크 탑승장', how: '출발을 기다리는 레일바이크 줄과 우산이 함께 보입니다.' },
  { id: 'bookwall', place: 'railpark', name: 'Book Wall', photo: 'rail-books', lat: 37.81573, lng: 127.71273, where: '레일바이크 탑승장 옆 김유정 광장', how: '건물 벽이 책장처럼 꾸며져 있어서, 사람을 앞에 세우면 책이 얼마나 큰지 보입니다.' },
  { id: 'window', place: 'gimyu', name: '열차 창으로 본 옛 역', photo: 'gimyu-window', lat: 37.81946, lng: 127.71651, where: '옛 김유정역 무궁화호 북카페 안 (월요일 쉼)', how: '창틀을 액자로 삼으면 주황 지붕 역이 가운데에 들어옵니다.' },
  { id: 'skywalk', place: 'samak', name: '의암호가 보이는 스카이워크', photo: 'samak-skywalk', lat: 37.84271, lng: 127.65952, where: '삼악산 호수케이블카 위쪽 정류장에서 산책로로 10분쯤', how: '산비탈 위로 뻗은 길과 호수를 함께 담을 수 있습니다.' }
];

/* 구곡폭포 길의 한 글자 이정표 */
export const GUGOK_SIGNS = [['꿈', '희망'], ['끼', '재능'], ['꾀', '지혜'], ['깡', '용기'], ['꾼', '전문가'], ['끈', '관계'], ['꼴', '모습'], ['깔', '맵시'], ['끝', '마무리']];

export const SEASONS = [
  { id: 'spring', name: '봄', months: '3~5월', photo: 'samak-lake', items: [
    ['samak', '삼악산 정상에서 푸른 숲 너머로 의암호와 춘천 시내가 보입니다.'],
    ['oldstation', '봄내길 5코스 북한강 물새길이 옛 강촌역에서 백양리역까지 이어집니다. 2.1km, 한 시간쯤 걷는 쉬운 길입니다.']] },
  { id: 'summer', name: '여름', months: '6~8월', photo: 'gugok-falls', items: [
    ['gugok', '큰비가 내린 뒤에 구곡폭포 물줄기가 가장 웅장합니다.'],
    ['deungseon', '등선폭포 협곡은 서늘해서 더위를 피하러 오는 사람이 많습니다.']] },
  { id: 'autumn', name: '가을', months: '9~11월', photo: 'rail-autumn', items: [
    ['railpark', '레일바이크 철길 옆 산에 단풍이 들고, 김유정 광장에 핑크뮬리가 핍니다.'],
    ['gugok', '구곡폭포 주변에 단풍이 듭니다.'],
    ['samak', '삼악산 능선이 갈색과 주황색으로 물듭니다.']] },
  { id: 'winter', name: '겨울', months: '12~2월', photo: 'old-winter', items: [
    ['elysian', '엘리시안 강촌 스키장이 2026년 11월 28일에 문을 열었습니다.'],
    ['gugok', '구곡폭포가 얼어붙어 빙벽을 타는 사람들이 찾아옵니다.']] }
];
export function seasonNow(d = new Date()) {
  const m = d.getMonth() + 1;
  return m < 3 || m > 11 ? 'winter' : m < 6 ? 'spring' : m < 9 ? 'summer' : 'autumn';
}

/* 추천 코스. mode: car 자동차, foot 걷기 */
export const COURSES = [
  { id: 'rail', name: '옛 철길을 따라', start: 'gimyuStation', end: 'gangchon', mode: 'foot', photo: 'rail-umbrella', stops: ['gimyu', 'railpark', 'oldstation', 'yuwonji'], tags: ['history', 'active'],
    note: '김유정역에서 레일바이크와 낭만열차를 타고 옛 강촌역에 내려, 강촌유원지를 걷고 강촌역으로 갑니다.' },
  { id: 'falls', name: '폭포와 산마을', start: 'gangchon', end: 'gangchon', mode: 'foot', photo: 'gugok-path', stops: ['gugok', 'munbae'], tags: ['nature', 'walk'],
    note: '봄내길 2코스 물깨말구구리길이 지나는 두 곳입니다. 봄내길 2코스는 구곡폭포 주차장에서 문배마을을 지나 돌아오는 7.3km 길로, 2시간 30분쯤 걸립니다.' },
  { id: 'gorge', name: '협곡을 지나 정상까지', start: 'gangchon', end: 'gangchon', mode: 'car', photo: 'samak-rock', stops: ['deungseon', 'samak', 'yuwonji'], tags: ['nature', 'active'],
    note: '등선폭포 협곡을 지나 삼악산 용화봉에 오르고, 내려와서 강촌유원지를 걷습니다.' },
  { id: 'snow', name: '겨울 하루', start: 'baekyang', end: 'gangchon', mode: 'car', photo: 'elysian-snow', stops: ['elysian', 'oldstation', 'yuwonji'], tags: ['active', 'history'],
    note: '백양리역에서 가까운 스키장에서 놀고, 강가의 옛 역과 유원지를 들릅니다.' }
];

/* 강촌에 가서 할 수 있는 활동 */
export const ACTIVITIES = [
  ['railpark', '레일바이크', '김유정역에서 옛 강촌역까지, 레일바이크 6km와 낭만열차 2.5km', '09:00~17:30, 하루 9번 출발'],
  ['munbae', '봄내길 2코스 걷기', '물깨말구구리길. 구곡폭포 주차장에서 봉화산길과 문배마을을 지나 돌아오는 7.3km', '2시간 30분쯤'],
  ['oldstation', '봄내길 5코스 걷기', '북한강 물새길. 옛 강촌역에서 백양리역까지 2.1km, 쉬운 길', '1시간쯤'],
  ['samak', '삼악산 오르기', '등선폭포 매표소에서 협곡을 지나 654m 용화봉으로', '매표소 08:00~17:00'],
  ['gugok', '빙벽 등반', '얼어붙은 구곡폭포를 오르는 겨울 활동', '폭포가 어는 겨울'],
  ['elysian', '스키·스노보드', '백양리역에서 무료 셔틀버스로 가는 엘리시안 강촌 스키장', '올겨울 11월 28일 개장']
];

/* 지나온 길 */
export const HISTORY = [
  { era: '기차가 강가에 서던 때', years: '1939~2009', photo: 'old-1984-tongil', items: [
    ['1939', '경춘선 강촌역이 강촌리 강가에서 영업을 시작합니다.'],
    ['1969', '노래 ‘강촌에 살고 싶네’가 나옵니다.'],
    ['1972', '길이 277m의 옛 출렁다리가 놓입니다.'],
    ['1970~80년대', '강촌유원지 일대가 대학생 MT 명소로 이름을 알립니다.'],
    ['1985', '새 강촌교가 생긴 뒤 안전 문제로 옛 출렁다리를 철거합니다.'],
    ['2005', '‘강촌에 살고 싶네’ 노래비가 세워집니다.']] },
  { era: '역이 옮겨 간 뒤', years: '2010~', photo: 'station-now', items: [
    ['2010', '경춘선 복선전철이 개통하고 강촌역이 방곡리로 옮겨 갑니다. 역이 강가를 떠나고 젊은 여행객이 레포츠 시설 등으로 발길을 돌리면서 유원지 상권은 크게 줄어듭니다.'],
    ['2012', '8월, 옛 철길에서 레일바이크 운행이 시작됩니다.'],
    ['2016', '강촌천 위에 출렁다리가 다시 놓입니다.'],
    ['2026', '8월, 출렁다리 옆에 물깨말 정원이 문을 엽니다.']] }
];
