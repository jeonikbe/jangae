/* ---------- fighters, names and Korean particles ---------- */
const IDS = CHAR_IDS.slice(); // sorted strongest first once the balance data has loaded (core.js)
// (V77) 관리자 모드: the unreleased fighters stay locked until the code is entered; it is never saved, so it lasts until the page closes
let ADMIN = false;
const LOCKED = id => !ADMIN && UNRELEASED.includes(id);
const PLAY = () => IDS.filter(id => !LOCKED(id));             // who can be picked right now
// presentation per fighter: colors (main / highlight / deep), a hanja epithet and a win quote
const FX = {
  gojo:   { name: '한길', col: '#4d7bff', hi: '#aac1ff', ink: '#2343c4', jp: '마크왕', quoteKr: '“블록 하나면 충분해.”', face: '50% 50%' },
  yuta:   { name: '홍림', col: '#a66cff', hi: '#d8c4ff', ink: '#5b2bb8', jp: '163', quoteKr: '“키는 실력이랑 상관없어.”', face: '50% 8%' },
  nanami: { name: '야동', col: '#f5c518', hi: '#ffe27a', ink: '#8a6a00', jp: '화장', quoteKr: '“오늘 화장 잘 먹었네.”', face: '50% 6%' },
  nobara: { name: '제웅', col: '#ff7a2f', hi: '#ffb98a', ink: '#a8410a', jp: '광대뼈', quoteKr: '“내 광대는 아무도 못 막아.”', face: '50% 22%' },
  toji:   { name: '대도', col: '#35c46a', hi: '#a4efbf', ink: '#17703a', jp: '대도둑', quoteKr: '“네 거, 이제 내 거.”', face: '50% 7%' },
  megumi: { name: '익배', col: '#19b8c4', hi: '#9be8ee', ink: '#0b6b73', jp: '세뇌', quoteKr: '“네가 진 건 네 탓이야. 알지?”', face: '50% 6%' },
  panda:  { name: '조바오', col: '#ff5fa2', hi: '#ffb3d1', ink: '#b0245f', jp: '비만', quoteKr: '“배부르니까 졸리다.”', face: '50% 67%' },
  kashimo: { name: '예성', col: '#e8484f', hi: '#ffaaa8', ink: '#8f1a1f', jp: '사춘기', quoteKr: '“짜지 마. 내가 짤 거야.”', face: '50% 45%' },
  geto:   { name: '동연', col: '#c27a32', hi: '#ecb886', ink: '#6e3c10', jp: '상위호환', quoteKr: '“조바오보다 내가 위지.”', face: '50% 24%' },
  jogo:   { name: '주환', col: '#ff6a1f', hi: '#ffc06a', ink: '#7a2a08', jp: '근육', quoteKr: '“프로틴 마실 시간이다.”', face: '50% 6%' },
  hyungjin: { name: '앤드류', col: '#4f9dde', hi: '#b4d8f5', ink: '#1d4f7a', jp: '공부', quoteKr: '“오늘 공부한 게 시험에 나왔네.”', face: '50% 6%' },
  hochang: { name: '호창', col: '#7ac943', hi: '#c4eb9f', ink: '#3a6a14', jp: '농구', quoteKr: '“림이 너무 낮은데?”', face: '50% 6%' },
  hongchan: { name: '홍찬', col: '#e05ad8', hi: '#f5b3f0', ink: '#7a1a74', jp: '셀카', quoteKr: '“잠깐, 이 각도 좋다. 한 장만.”', face: '50% 7%' },
  chaeho: { name: '채호', col: '#1fbf9f', hi: '#a0ecdc', ink: '#0b6a56', jp: '재능', quoteKr: '“이거 어려워? 난 처음 해 봤는데.”', face: '50% 11%' },
  koyun: { name: '코윤', col: '#c2185b', hi: '#f48fb1', ink: '#6a0f33', jp: '좌파', quoteKr: '“네 기술, 이미 읽었어.”', face: '50% 100%' },
  jaegyu: { name: '규언', col: '#2457d6', hi: '#a8c0ff', ink: '#0e2a73', jp: 'AURA', quoteKr: '“AURA 느껴져?”', face: '50% 42%' },
  jaegyuJ: { name: '재원', col: '#2457d6', hi: '#a8c0ff', ink: '#0e2a73', jp: '축구', quoteKr: '“그냥 차니까 들어가던데.”', face: '50% 40%' }, // (V5.7) 재규 split in two
  jahom: { name: '자홈', col: '#b8742a', hi: '#ecc890', ink: '#5a3410', jp: '짜파게티', quoteKr: '“람자홈자홈자홈~”', face: '50% 70%' },
  // (V6.1) unreleased
  eunwoo: { name: '은우', col: '#1f3c88', hi: '#9db6ff', ink: '#0c1a40', jp: '우파', quoteKr: '“계엄령을 선포한다!”', face: '50% 35%' },
  gwanhyun: { name: '관현', col: '#9bdc00', hi: '#e0ff8a', ink: '#3f5c00', jp: '리듬 점프', quoteKr: '“시도 1024번째. 클리어!”', face: '30% 58%', cut: '50% 58%' }, // (V8)
  jungmin: { name: '중민', col: '#2457d6', hi: '#a8c0ff', ink: '#0e2a73', jp: '서포터', quoteKr: '“거봐, 패스가 좋았잖아.”', face: '50% 40%' }, // (V5.7)
  yongmin: { name: '용민', col: '#5cc4f5', hi: '#c2eaff', ink: '#14567a', jp: '학교째기', quoteKr: '“지금 3교시지? 난 집이야.”', face: '50% 44%', cut: '50% 56%' }, // (V7.5) cut: where the cut-in band looks (the rest: css)
  wonjai: { name: '원자이', col: '#3f8f6b', hi: '#bfeed6', ink: '#12382a', jp: '수학', quoteKr: '“이 싸움, 벌써 풀었어. 증명 끝.”', face: '50% 62%' } // (V8)
};
// 가스라이팅: who fights in 익배's place (engine id mahoraga)
const SH_NAME = { mahoraga: { kr: '최홍림', full: '홍씨 가문의 최홍림', jp: '' } }; // (V77) was 대하율
const shName = k => SH_NAME[k].kr;
const NAME_KEY = 'glasses-battle:names6', LINEUP_KEY = 'glasses-battle:lineup';
const names = {};
for (const id of IDS) names[id] = FX[id].name;
try {
  const saved = JSON.parse(localStorage.getItem(NAME_KEY) || 'null');
  const OLD = { hyungjin: '형진' }; // (V7) a default name that changed: an old save holds every name, so it would bring the old one back
  if (saved) for (const id of IDS) if (typeof saved[id] === 'string' && saved[id].trim() && saved[id].trim() !== OLD[id]) names[id] = saved[id].trim().slice(0, 10);
} catch (err) { /* storage unavailable */ }

// lineup: [[team 0 ids], [team 1 ids]], 1–3 per team (TEAM_MAX)
const TEAM_MAX = 3;
let lineup = [['gojo'], ['yuta']];
const validLineup = L => Array.isArray(L) && L.length === 2 && L.every(t => Array.isArray(t) && t.length >= 1 && t.length <= TEAM_MAX && t.every(id => IDS.includes(id) && !LOCKED(id))) &&
  new Set(L[0].concat(L[1])).size === L[0].length + L[1].length;
try {
  const saved = JSON.parse(localStorage.getItem(LINEUP_KEY) || 'null');
  if (validLineup(saved)) lineup = saved;
} catch (err) { /* storage unavailable */ }
const teamName = t => lineup[t].map(id => names[id]).join(' · ');
const nameOf = k => (k === 'T0' ? teamName(0) : k === 'T1' ? teamName(1) : names[k] || '');

function batchim(word) {
  const s = String(word).trim();
  if (!s) return false;
  const ch = s[s.length - 1], c = ch.charCodeAt(0);
  if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 !== 0;
  if (/[0-9]/.test(ch)) return '013678'.includes(ch);
  if (/[a-z]/i.test(ch)) return /[lmn]/i.test(ch);
  return false;
}
const JOSA = { '이': ['이', '가'], '은': ['은', '는'], '을': ['을', '를'], '와': ['과', '와'], '의': ['의', '의'], '으로': ['으로', '로'] };
function fmt(tpl, ctx) {
  return tpl.replace(/\{([ADWLB]|[a-z]\w+)(이|은|을|와|의)?\}/g, (_, k, j) => { // (V8.1: a fighter's id too, for one who is only spoken of)
    const w = nameOf(k.length > 1 ? k : ctx[k]);
    if (!j) return w;
    const pair = JOSA[j];
    return w + (batchim(w) ? pair[0] : pair[1]);
  });
}
const listNames = ids => ids.map(id => names[id]).join(', ');
const jo = (w, j) => w + (batchim(w) ? JOSA[j][0] : JOSA[j][1]);
// what 반전술식 is called for each fighter
const RCT_NAME = { gojo: '황금 사과', yuta: '우유 한 잔', jogo: '프로틴 원샷', chaeho: '이게 왜 되지?', nanami: '화장 고치기', panda: '치킨 한 마리', koyun: '해독제' }; // (V5.6) 야동·조바오·코윤 // (V66: 하율 has none)
const rctName = id => RCT_NAME[id] || '반전술식';

/* ---------- words ---------- */
const META = {
  strike: { kr: '곡괭이질', jp: '', ko: '곡괭이질' },
  blackflash: { kr: '크리티컬', jp: '', ko: '크리티컬' },
  blue: { kr: '용암 양동이', jp: '', ko: '용암 양동이' },
  red: { kr: '피스톤 펀치', jp: '', ko: '피스톤 펀치' },
  purple: { kr: '다이아 검', jp: '', ko: '다이아 검' },
  selfPurple: { kr: '폭탄 블록', jp: '', ko: '폭탄 블록' },
  angying: { kr: '큰 놈 사냥 · 앙잉', jp: '', ko: '앙잉' },
  slash: { kr: '정강이 차기', jp: '', ko: '정강이 차기' },
  speech: { kr: '「내려다보지 마」', jp: '', ko: '내려다보지 마' },
  rika: { kr: '점프 어퍼컷', jp: '', ko: '점프 어퍼컷' },
  beam: { kr: '163의 분노', jp: '', ko: '163의 분노' },
  blunt: { kr: '립스틱 바르기', jp: '', ko: '립스틱 바르기' },
  copy: { kr: '따라 하기', jp: '', ko: '따라 하기' },
  // (V66) 야동: 여장 → 여장괴물
  heel: { kr: '하이힐 찍기', jp: '', ko: '하이힐 찍기' },
  kiss: { kr: '뽀뽀 세례', jp: '', ko: '뽀뽀 세례' },
  twirl: { kr: '드레스 회오리', jp: '', ko: '드레스 회오리' },
  monster: { kr: '여장괴물 강림', jp: '', ko: '여장괴물 강림' },
  // (V66) 제웅: 뾰족한 광대
  butt: { kr: '광대 박치기', jp: '', ko: '광대 박치기' },
  poke: { kr: '뾰족 광대 찌르기', jp: '', ko: '뾰족 광대 찌르기' },
  drill: { kr: '광대 드릴', jp: '', ko: '광대 드릴' },
  rise: { kr: '광대 승천', jp: '', ko: '광대 승천' },
  missile: { kr: '광대 미사일', jp: '', ko: '광대 미사일' },
  fist: { kr: '돌진', jp: '', ko: '돌진' },
  cloud: { kr: '학폭 보내기', jp: '', ko: '학폭 보내기' },
  soul: { kr: '돈 훔치기', jp: '', ko: '돈 훔치기' },
  spear: { kr: '이어폰 훔치기', jp: '', ko: '이어폰 훔치기' },
  mstrike: { kr: '아으', jp: '', ko: '아으' },
  nocare: { kr: '안궁금해', jp: '', ko: '안궁금해' },
  pcbang: { kr: '스카ㄱㄱ', jp: '', ko: '스카ㄱㄱ' },
  gaslight: { kr: '가스라이팅', jp: '', ko: '가스라이팅' },
  mahoraga: { kr: '최홍림 「앙잉」', jp: '', ko: '앙잉' },
  paw: { kr: '드럼통 던지기', jp: '', ko: '드럼통 던지기' },
  belly: { kr: '드럼통 가두기', jp: '', ko: '드럼통 가두기' },
  drum: { kr: '드럼통 폭탄', jp: '', ko: '드럼통 폭탄' },
  gorilla: { kr: '폭식 모드', jp: '', ko: '폭식 모드' },
  rod: { kr: '기름 손 펀치', jp: '', ko: '기름 손 펀치' },
  bolt: { kr: '여드름 짜기', jp: '', ko: '여드름 짜기' },
  pimple: { kr: '여드름 폭탄', jp: '', ko: '여드름 폭탄' }, // (V6.4)
  amber: { kr: '사춘기 대폭발', jp: '', ko: '사춘기 대폭발' },
  thunder: { kr: '고름 레이저', jp: '', ko: '고름 레이저' },
  wave: { kr: '피지 폭풍', jp: '', ko: '피지 폭풍' },
  gfist: { kr: '뱃살 펀치', jp: '', ko: '뱃살 펀치' },
  curse: { kr: '토해 내기', jp: '', ko: '토해 내기' },
  bite: { kr: '덩어리의 공격', jp: '', ko: '덩어리' },
  horde: { kr: '폭풍 구토', jp: '', ko: '폭풍 구토' },
  uzumaki: { kr: '「역류」', jp: '', ko: '역류' },
  jfist: { kr: '근육 펀치', jp: '', ko: '근육 펀치' },
  insects: { kr: '드롭킥', jp: '', ko: '드롭킥' },
  erupt: { kr: '바닥 내려찍기', jp: '', ko: '바닥 내려찍기' },
  meteor: { kr: '바벨 낙하', jp: '', ko: '바벨 낙하' },
  pen: { kr: '샤프 찌르기', jp: '', ko: '샤프 찌르기' },
  quiz: { kr: '쪽지 시험', jp: '', ko: '쪽지 시험' },
  book: { kr: '문제집 내려치기', jp: '', ko: '문제집 내려치기' },
  exam: { kr: '수능 한 방', jp: '', ko: '수능 한 방' },
  dribble: { kr: '드리블 돌파', jp: '', ko: '드리블 돌파' },
  cross: { kr: '크로스오버', jp: '', ko: '크로스오버' },
  three: { kr: '3점슛', jp: '', ko: '3점슛' },
  dunk: { kr: '덩크', jp: '', ko: '덩크' },
  stick: { kr: '셀카봉 휘두르기', jp: '', ko: '셀카봉' },
  flash: { kr: '플래시 셀카', jp: '', ko: '플래시 셀카' },
  mirror: { kr: '거울 셀카', jp: '', ko: '거울 셀카' },
  shot: { kr: '인생샷', jp: '', ko: '인생샷' },
  tap: { kr: '대충 툭', jp: '', ko: '대충 툭' },
  copycat: { kr: '한 번 보고 따라 하기', jp: '', ko: '따라 하기' },
  // (V5.7) 자홈
  hairWhip: { kr: '짜파게티 채찍', jp: '', ko: '짜파게티 채찍' },
  sauce: { kr: '짜장 범벅', jp: '', ko: '짜장 범벅' },
  ramja: { kr: '람자홈자홈자홈', jp: '', ko: '람자홈자홈자홈' },
  zerotwo: { kr: '제로투', jp: '', ko: '제로투' },
  megaphone: { kr: '확성기', jp: '', ko: '확성기' },
  anticom: { kr: '멸공', jp: '', ko: '멸공' },
  march: { kr: '애국 행진', jp: '', ko: '애국 행진' },
  martial: { kr: '계엄령', jp: '', ko: '계엄령' },
  gdCube: { kr: '큐브 점프', jp: '', ko: '큐브 점프' }, gdRing: { kr: '점프 링', jp: '', ko: '점프 링' }, gdFlip: { kr: '중력 포탈', jp: '', ko: '중력 포탈' }, gdShip: { kr: '로켓 모드', jp: '', ko: '로켓 모드' }, // (V8) 관현
  wjSet: { kr: '삼각자 찌르기', jp: '', ko: '삼각자 찌르기' }, wjFactor: { kr: '인수분해', jp: '', ko: '인수분해' }, wjZero: { kr: '0으로 나누기', jp: '', ko: '0으로 나누기' }, wjInt: { kr: '적분', jp: '', ko: '적분' }, // (V8) 원자이
  jmToe: { kr: '리프팅', jp: '', ko: '리프팅' }, jmPass: { kr: '스루패스', jp: '', ko: '스루패스' }, spray: { kr: '쿨링 브레이크', jp: '', ko: '쿨링 브레이크' }, jmCross: { kr: '택배 크로스', jp: '', ko: '택배 크로스' }, // (V7.3)
  ymBag: { kr: '빠따 후리기', jp: '', ko: '빠따 후리기' }, ymEarly: { kr: '조퇴', jp: '', ko: '조퇴' }, ymSick: { kr: '병결', jp: '', ko: '병결' }, ymMin: { kr: '최소성취보장', jp: '', ko: '최소성취보장' }, // (V7.5) 용민
  first: { kr: '공부 안 해도 1등', jp: '', ko: '공부 안 해도 1등' },
  prodigy: { kr: '재능 폭발', jp: '', ko: '재능 폭발' },
  // (V77) 코윤
  jab: { kr: '왼손 잽', jp: '', ko: '왼손 잽' },
  seize: { kr: '재산몰수', jp: '', ko: '재산몰수' },
  lefthook: { kr: '좌파 드래프트', jp: '', ko: '좌파 드래프트' },
  impeach: { kr: '탄핵', jp: '', ko: '탄핵' }, // (V5.9)
  counter: { kr: '두뇌 가속 · 왼손 반격', jp: '', ko: '왼손 반격' },
  // (V77) 규언 (G) / 재원 (J); (V5.7) two fighters
  liftG: { kr: '리프팅', jp: '', ko: '리프팅' },
  liftJ: { kr: '리프팅', jp: '', ko: '리프팅' },
  passG: { kr: '패스 · 삑사리', jp: '', ko: '삑사리 패스' },
  passJ: { kr: '패스 · 완벽', jp: '', ko: '완벽한 패스' },
  dribG: { kr: '드리블 · 어어?', jp: '', ko: '어어? 드리블' },
  dribJ: { kr: '드리블 · 슈슈슉', jp: '', ko: '슈슈슉 드리블' },
  shootG: { kr: '소녀 슛', jp: '', ko: '소녀 슛' },
  shootJ: { kr: '콜파머 슛', jp: '', ko: '콜파머 슛' }
};
const LINES = {
  blackflash: ['타격과 주력이 한순간에 겹쳤다. 정확히 급소에 꽂힌다!', '제대로 들어갔다. {A의} 크리티컬 적중!'],
  // 한길
  strike: ['{A}, 곡괭이로 {D의} 머리를 캔다.', '{A의} 곡괭이가 {D의} 어깨에 꽂힌다. 블록 캐듯 한 번 더.', '{A}, 곡괭이를 고쳐 쥐고 연타한다.', '퍽! 곡괭이 손잡이가 {D의} 턱을 올려친다.'],
  blue: ['{A}, 용암 양동이를 {D} 발밑에 쏟는다. 바닥이 순식간에 시뻘겋게 끓는다.', '“앗 뜨거!” 쏟아진 용암에 {D이} 펄쩍 뛴다.'],
  red: ['피스톤이 튀어나와 {D을} 그대로 밀어 날린다.', '철컥! 블록에서 튀어나온 피스톤이 {D을} 날려 보낸다.'],
  purple: ['다이아몬드로 만든 검이 번쩍인다. 한 번 휘두르자 {D의} 몸이 블록처럼 쪼개질 듯 흔들린다.', '{A}, 인벤토리에서 다이아 검을 꺼낸다. 푸른 칼날이 {D을} 베고 지나간다.'],
  selfPurple: ['{A}, {D} 코앞에 폭탄 블록을 놓고 불을 붙인다. 치익… 피할 틈은 없다.', '“같이 터지자.” 폭탄 블록이 사방을 날려 버린다.'],
  angying: ['“앙잉..” {A}, 발끝으로 서서 {D의} 정강이를 한 번 더 걷어찬다.', '“앙잉..” 분이 덜 풀린 {A}, {D}에게 한 대 더 꽂는다.'],
  // 홍림
  slash: ['{A}, 키가 닿는 곳은 거기뿐이라는 듯 {D의} 정강이를 걷어찬다.', '빠악! {A의} 발끝이 {D의} 정강이에 꽂힌다.', '{A}, 낮게 파고들어 정강이를 연달아 찬다.'],
  speech: ['“내려다보지 마!” {A의} 고함이 쩌렁쩌렁 울린다.', '“키 얘기 하지 마!” 기세에 눌린 {D의} 몸이 굳는다.'],
  rika: ['{A}, 바닥을 박차고 뛰어올라 {D의} 턱에 어퍼컷을 꽂는다.', '작은 몸이 용수철처럼 튀어 오른다. {A의} 어퍼컷이 {D을} 띄운다.'],
  beam: ['“163이 어때서!” 거인이 된 {A}, 쌓인 분노를 실어 땅을 밟는다. 충격파가 {D을} 집어삼킨다.', '한 맺힌 163cm의 분노. 거대한 발이 {D} 위로 떨어진다. 방패도 버티지 못한다.'],
  copy: ['{A}, 방금 {D이} 쓴 기술을 더 세게 따라 한다.', '“그거, 나도 할 수 있어.” {A}, 방금 본 기술을 그대로 되돌려준다.'],
  copyG: ['거인이 된 {A}, 방금 {D이} 쓴 기술을 훨씬 크게 따라 한다.', '“그거, 나도 할 수 있어. 이제 키도 크거든.” {A}, 방금 본 기술을 그대로 되돌려준다.'], // (V8.1) as a giant (he can copy without the milk too)
  // 야동
  blunt: ['{A}, 립스틱을 쓱 바르고 “음파” 한 번. 그 손으로 {D의} 뺨을 철썩 친다.', '{A}, 거울도 안 보고 립스틱을 바른다. 남은 손이 {D의} 옆구리에 꽂힌다.', '“색 예쁘지?” {A}, 립스틱 뚜껑을 닫으며 {D을} 후려친다.'],
  // 제웅
  // (V66) 야동
  heel: ['{A}, 하이힐 굽으로 {D의} 발등을 콱 찍는다.', '뾰족한 하이힐 굽이 {D}에게 내리꽂힌다. 비명이 터진다.'],
  kiss: ['“쪽, 쪽, 쪽!” {A의} 뽀뽀 세례가 {D}에게 쏟아진다. 빨아들인 기운만큼 {A의} 상처가 아문다.', '{A}, 입술을 쭉 내밀고 {D}에게 달려든다. 뽀뽀를 당할 때마다 기운이 빠져나간다.'],
  twirl: ['{A}, 드레스 자락을 펄럭이며 빙글빙글 돈다. 회오리가 적 모두를 휘감는다.', '“빙글빙글~” 드레스 회오리에 휘말린 적들이 사방으로 날아간다.'],
  monster: ['더 이상 사람이 아니다. 거대해진 여장괴물 {A}, {D}에게 덮쳐 온다! 어떤 피해 감소도 통하지 않는다.', '“나 예뻐?” 여장괴물이 된 {A}, 뿔 달린 머리를 숙이고 {D}에게 돌진한다!'],
  stunHeel: ['하이힐에 찍힌 발이 너무 아파서 {A은} 한 턴을 놓친다.', '{A}, 발을 부여잡고 깡충깡충 뛴다. 움직이지 못한다.'],
  stunTwirl: ['드레스 회오리에 어지러워진 {A}, 눈이 핑핑 돈다. 한 턴을 놓친다.', '{A은} 아직 빙글빙글 도는 중이다.'],
  // (V66) 제웅
  butt: ['{A}, 고개를 홱 돌려 뾰족한 광대뼈로 {D을} 들이받는다.', '“어딜 봐?” 뾰족하게 솟은 {A의} 광대뼈가 {D의} 옆구리에 꽂힌다.', '쾅! {A의} 광대 박치기에 {D이} 휘청인다.'],
  poke: ['{A}, 바늘처럼 뾰족해진 광대뼈로 {D을} 쿡 찌른다. 방어 틈으로 그대로 들어간다.', '뾰족한 광대가 {D의} 방어를 비집고 찔러 들어간다.'],
  drill: ['{A}, 고개를 미친 듯이 돌린다. 드릴처럼 회전하는 광대가 {D을} 파고든다!', '위이이잉! 광대 드릴이 {D}에게 박힌다. 상처가 쉽게 아물지 않는다.'],
  rise: ['{A}, 활짝 웃는다. 커다랗게 부푼 광대뼈를 앞세워 날아올라 {D을} 그대로 올려친다.', '“내 광대는 하늘까지 닿거든.” 웃음과 함께 솟은 광대뼈가 {D}에게 꽂힌다.'],
  missile: ['“광대 미사일, 발사!” {A의} 광대뼈에서 뾰족한 광대들이 미사일처럼 쏟아져 {D}에게 꽂힌다!', '{A}, 광대에 힘을 모은다. 날아간 광대 미사일들이 {D} 주변을 연달아 터뜨린다!'],
  stunRise: ['광대에 얻어맞은 충격이 남아 {A은} 한 턴을 놓친다.', '{A은} 아직 하늘을 보고 누워 있다.'],
  // 대도
  fist: ['{A}, 눈에 보이지 않는 속도로 돌진해 {D을} 들이받는다.', '자루를 멘 {A}, 단숨에 거리를 좁혀 몸통 박치기!', '{A}, 맨몸 하나로 {D을} 밀어붙인다.'],
  cloud: ['「학폭 보내기」 {A}, 휘파람을 분다. 어디선가 일진들이 몰려와 {D을} 둘러싼다. 퍽, 퍽, 퍽!', '“얘들아, 저기야.” {A의} 손짓 한 번에 일진 무리가 {D을} 덮친다. 방패도 소용없다.'],
  soul: ['「돈 훔치기」 {A}, 스치듯 지나가며 {D의} 주머니를 턴다. 아무리 단단해도 주머니는 털린다.', '“이건 수수료.” {A의} 손이 {D의} 주머니를 훑고 지나간다. 동전이 우수수 쏟아진다.'],
  spear: ['「이어폰 훔치기」 {A}, {D의} 귀에서 이어폰을 쏙 빼 간다! 노래가 끊긴 {D은} 집중이 깨졌다.', '눈 깜짝할 새 {A}, {D의} 이어폰을 낚아채 자루에 넣는다. 노래가 끊기자 기술이 꼬였다.'],
  block: ['캉! {D} 앞에 방패가 튀어나와 공격을 막았다.', '{D와} {A} 사이에 방패가 있다.', '들어 올린 방패에 막혀 닿지 않는다.'],
  rct: ['음의 에너지를 곱해 양으로 바꾼다. 상처가 빠르게 아문다.', '{A}, 반전술식으로 상처를 메운다.'],
  stun: ['모루에 깔린 {A은} 손가락 하나 움직이지 못한다.', '{A은} 아직 모루 밑에 납작하게 깔려 있다.'],
  stunBf: ['크리티컬의 충격이 남아 {A은} 한 턴을 놓친다.', '급소를 얻어맞은 {A}, 아직 정신을 차리지 못했다.'],
  stunCross: ['발목이 꺾인 {A}, 바닥에 주저앉아 한 턴을 놓친다.', '크로스오버에 넘어진 {A은} 아직 일어나지 못했다.'],
  stunFlash: ['플래시에 눈이 먼 {A}, 앞이 안 보여 한 턴을 놓친다.', '{A}, 아직 눈앞이 하얗다.'],
  stunBolt: ['여드름이 한꺼번에 터진 {A}, 너무 아파서 한 턴을 놓친다.', '{A}, 터진 여드름을 부여잡고 한 턴을 놓친다.'],
  stunErupt: ['바닥이 터지며 공중에 뜬 {A}, 내려오느라 한 턴을 놓친다.', '{A}, 아직 공중에서 허우적거린다.'],
  // 익배
  mstrike: ['“아으.” {A}, 귀찮다는 듯 {D의} 뒤통수를 찰싹 때린다.', '“아으, 진짜.” 한숨과 함께 {A의} 손바닥이 {D}에게 날아간다.', '{A}, “아으” 소리를 내며 {D을} 툭 친다.'],
  nocare: ['“안궁금해.” {A}, 고개를 돌린 채 손바닥을 내민다. 날아간 한마디가 {D의} 얼굴을 때린다.', '“어, 그래. 안궁금해.” {A의} 한마디에 {D}, 김이 확 샌다.'],
  pcbang: ['“스카 ㄱㄱ.” {A}, {D을} 스터디카페로 데려간다. 그런데 간판을 돌려 보니 PC방이다!', '“공부하러 가자.” {A}, {D의} 손을 끌고 간다. 도착한 곳은 24시 PC방. “한 판만 하고 가자.”'],
  mahoraga: ['{A의} 말만 믿은 홍씨 가문의 최홍림, “앙잉!” 하며 {D의} 정강이를 걷어찬다.', '“앙잉..” {yuta의} 반만 한 최홍림이 발끝으로 서서 {D}에게 주먹을 꽂는다. 작아도 아프다.'],
  stunPcbang: ['PC방에 들어간 {A}, “한 판만 더”를 외치느라 한 턴을 날린다.', '{A}, 아직 PC방이다. 모니터 앞에서 일어날 생각이 없다.'],
  trance: ['{A}, 뒤로 빠져서 폰을 본다. 싸우는 건 최홍림뿐.', '“열심히 해~” {A은} 뒤에서 구경만 한다. 최홍림이 대신 싸운다.'],
  wake: ['{A}, 폰을 집어넣고 다시 앞으로 나선다. “수고했어~”'],
  gaslightEnd: ['최홍림, 머리를 긁적인다. “앙잉… 근데 내가 왜 싸우고 있지?” 제정신이 든 최홍림이 집에 간다.'],
  // 조바오
  paw: ['{A}, 어디선가 드럼통을 꺼내 {D}에게 던진다. 쾅! 생각보다 훨씬 묵직하다.', '{A}, 웃는 얼굴 그대로 드럼통을 집어 던진다.', '날아온 드럼통이 {D의} 옆구리에 꽂힌다.'],
  pawG: ['폭식 모드의 힘으로 던진 드럼통이 {D을} 짓뭉갠다.', '{A}, 입가를 닦고는 드럼통을 힘껏 내던진다.'],
  belly: ['{A}, 드럼통을 번쩍 들어 {D}에게 위에서 씌운다. 꼼짝 마!', '“들어가 있어.” 떨어진 드럼통이 {D을} 통째로 덮어 버린다.'],
  drum: ['폭식 모드 「드럼통 폭탄」 불붙은 드럼통이 {D} 앞에서 터진다! 폭발이 방어를 그대로 통과한다.', '치익… 쾅! {A의} 드럼통 폭탄이 {D의} 가드 너머에서 터진다.'],
  drumK: ['폭식 모드 「드럼통 폭탄」 불붙은 드럼통이 {D} 앞에서 터진다! 하지만 굳게 버틴 {D의} 방어는 뚫지 못한다.', '치익… 쾅! {A의} 드럼통 폭탄이 터졌지만, {D의} 방어는 뚫지 못했다.'],
  stunBelly: ['드럼통에 갇힌 {A은} 아직 빠져나오지 못했다. 한 턴을 놓친다.', '드럼통 속에서 버둥대던 {A}, 겨우 빠져나오느라 한 턴을 놓친다.'],
  // 예성
  rod: ['{A의} 기름진 손이 {D의} 얼굴을 친다. 맞은 자리에 여드름이 옮는다.', '번들거리는 손바닥이 {D의} 턱을 올려친다.', '{A}, 기름 손으로 {D의} 볼을 문지른다. 여드름이 하나 생겼다.'],
  bolt: ['{A}, {D의} 여드름을 꾹 짠다. 「여드름 짜기」', '{A의} 손가락이 여드름을 쫓아가 하나씩 터뜨린다.'],
  pimple: ['{A}, 얼굴의 여드름을 모아 {D}에게 던진다. 「여드름 폭탄」', '퍽! {A의} 여드름 폭탄이 {D}에게 터진다. 여기저기 여드름이 돋는다.'],
  thunder: ['빛과 같은 속도. 짜낸 고름이 레이저처럼 날아가 {D을} 꿰뚫는다.', '얼굴에서 뿜어진 고름 레이저가 {D}에게 떨어진다.'],
  wave: ['{A의} 온몸에서 피지가 폭풍처럼 터져 나와 적 모두를 덮친다.', '{A}, 몸속 피지를 한꺼번에 뿜어낸다. 끈적한 파도가 사방을 덮친다.'],
  // 주환
  jfist: ['펌핑된 {A의} 주먹이 {D의} 복부에 꽂힌다.', '{A}, 이를 드러내고 웃으며 근육 펀치로 몰아붙인다.', '{A의} 팔뚝이 터질 듯 부풀더니 {D을} 날려 보낸다.'],
  insects: ['{A}, 도움닫기 후 날아올라 두 발로 {D을} 걷어찬다. 「드롭킥」', '공중에서 날아든 {A의} 드롭킥이 {D의} 가슴에 꽂힌다!'],
  erupt: ['{A}, 주먹으로 바닥을 내려찍는다. {D}의 발밑이 갈라지며 튀어 오른다.', '“하체 운동이다.” {A}의 발구르기에 {D}의 발밑이 터진다!'],
  meteor: ['“바벨 낙하.” 하늘에서 거대한 바벨이 {D} 위로 떨어진다!', '{A}, 바벨을 머리 위로 들어 올렸다가 그대로 {D}에게 내던진다!'],
  // 동연
  gfist: ['{A의} 뱃살 펀치가 {D의} 복부에 꽂힌다. {panda}보다 한 수 위다.', '{A}, 배를 앞세워 {D을} 몰아붙인다.', '{A의} 묵직한 주먹이 {D의} 옆머리를 노린다.'],
  curse: ['{A}, 먹어 둔 덩어리 하나를 토해 낸다. 끈적한 덩어리가 {D}에게 달려든다.', '“우웩.” {A}의 입에서 튀어나온 덩어리가 {D을} 덮친다.'],
  bite: ['뱉어 낸 덩어리가 {D}에게 철썩 달라붙는다.', '{A의} 덩어리가 {D}에게 덤벼든다.'],
  horde: ['{A}, 뱃속의 덩어리를 한꺼번에 토해 낸다. 적 모두가 휩쓸린다.', '폭풍 같은 구토가 쏟아져 적에게 달려든다.'],
  uzumaki: ['“「역류」.” 뱃속의 모든 걸 하나로 뭉쳐 {D}에게 뿜어낸다.', '{A}, 먹은 걸 전부 역류시킨다. 소용돌이치는 덩어리가 {D을} 삼킨다.'],
  sum_mahoraga: ['“기억 안 나? 네가 대신 싸워 준다며.” {A의} 말에 하늘에서 홍씨 가문의 최홍림이 톡 떨어진다. “앙잉… 그랬나?” {A은} 뒤로 빠진다.'],
  // 앤드류
  pen: ['{A}, 샤프심을 딸깍딸깍 빼서 {D을} 콕콕 찌른다.', '공부하던 손 그대로 {A의} 샤프가 {D의} 옆구리를 찌른다.', '“잠깐, 이것만 풀고.” {A}, 문제를 풀면서 {D을} 찌른다.'],
  quiz: ['“쪽지 시험 본다.” {A}, {D} 앞에 시험지를 철썩 붙인다.', '{A}, 갑자기 쪽지 시험지를 날린다. 하나도 모르는 {D}, 머리가 하얘진다.'],
  book: ['{A}, 두꺼운 문제집을 머리 위로 들었다가 {D}에게 그대로 내려친다.', '몇 년 치 기출문제가 담긴 문제집이 {D의} 정수리에 떨어진다.'],
  exam: ['“수능 한 방.” {A}, 그동안 공부한 모든 걸 한 번에 쏟아낸다. 답안지가 폭풍처럼 {D을} 덮친다!', '{A}, OMR 카드를 꺼내 들고 단숨에 마킹한다. 만점짜리 한 방이 {D}에게 꽂힌다!'],
  // 호창
  dribble: ['{A}, 낮게 드리블하며 파고들어 어깨로 {D을} 밀친다.', '퉁, 퉁, 퉁. {A의} 드리블이 {D을} 지나치며 팔꿈치가 들어간다.', '{A}, 공을 다리 사이로 넣으며 {D을} 돌파한다.'],
  cross: ['{A}, 왼쪽, 오른쪽, 다시 왼쪽. 크로스오버 한 번에 {D의} 발목이 돌아간다.', '“어디 봐?” {A의} 크로스오버에 {D}, 중심을 잃는다.'],
  three: ['{A}, 멀리서 3점슛을 던진다. 공이 높게 날아가 {D}에게 떨어진다.', '깨끗한 포물선. {A의} 3점슛이 {D의} 머리를 맞히고 튕겨 나간다.'],
  dunk: ['{A}, 하늘 높이 뛰어올라 {D을} 골대 삼아 덩크를 꽂는다!', '“림 대신 너다.” {A의} 덩크가 {D을} 바닥에 처박는다!'],
  // 홍찬
  stick: ['{A}, 셀카봉을 쭉 늘려 {D}에게 휘두른다.', '찰칵. 셀카를 찍으면서 {A의} 셀카봉이 {D의} 뺨을 때린다.', '{A}, 셀카봉을 접었다 펴며 {D을} 연달아 친다.'],
  flash: ['{A}, 플래시를 켜고 {D}의 눈앞에서 셀카를 찍는다. 펑!', '“하나, 둘, 셋.” 터진 플래시에 {D}, 눈앞이 하얘진다.'],
  shot: ['{A}, 최고의 각도를 찾았다. 인생샷 한 장이 {D을} 날려 버린다!', '“이게 바로 인생샷이지.” {A}, 셔터를 누르는 순간 {D}에게 거대한 섬광이 쏟아진다!'],
  // 채호
  tap: ['{A}, 하품하며 대충 손을 뻗는다. 그런데 {D이} 날아간다.', '{A의} 대충 친 한 방이 {D의} 명치에 꽂힌다.', '{A}, 별 생각 없이 툭 친다. 이상하게 아프다.'],
  hairWhip: ['{A}, 고개를 휙 돌린다. 짜파게티 같은 머리카락이 {D의} 얼굴을 철썩 때린다.', '{A의} 꼬불꼬불한 머리가 채찍처럼 {D을} 후려친다.'],
  sauce: ['{A}, 짜장 소스를 한 국자 퍼서 {D}에게 끼얹는다.', '“짜장 먹을래?” {A}, 소스 범벅이 된 손으로 {D의} 얼굴을 친다.'],
  ramja: ['“람자홈자홈자홈~” {A의} 노래가 {D의} 귀에 파고든다.', '{A}, 주먹을 마이크 삼아 람자홈자홈자홈을 부른다. {D}, 머리가 울린다.'],
  zerotwo: ['{A}, 갑자기 제로투를 춘다. 좌우로 흔들흔들, 그 흐름 그대로 {D}에게 꽂힌다.', '음악이 바뀐다. {A의} 제로투가 시작되고, {D은} 피할 틈이 없다.'],
  // (V6.1) 은우 (극우청년), 중민
  megaphone: ['{A}, 확성기를 들고 “여러분!” 외치더니, 그 확성기로 {D을} 툭 친다.', '{A의} 확성기가 {D의} 귀에 대고 울린다. 귀가 멍하다.'],
  anticom: ['“멸공!” {A}, 주먹을 불끈 쥐고 {D}에게 내지른다.', '{A}, 멸공을 외치며 {D을} 향해 돌진한다.'],
  march: ['어디선가 행진 대열이 나타난다. {A}, 앞장서서 {D을} 밀고 지나간다.', '{A}, 깃발을 흔들며 행진한다. {D}, 대열에 휩쓸린다.'],
  martial: ['“지금부터 계엄령을 선포한다!” {A의} 한마디에 {D}의 몸이 굳는다.', '{A}, 엄숙하게 계엄령을 읽어 내려간다. 확성기 소리에 {D}, 꼼짝도 못 한다.'],
  stunMartial: ['계엄령이 내려진 {A}, 통행 금지라 한 턴 동안 움직이지 못한다.', '{A}, 계엄령 때문에 꼼짝도 못 한다.'],
  // (V8) 관현 (지오메트리 대시)
  gdCube: ['{A}, 네모난 큐브가 되어 폴짝 뛰더니 {D의} 머리 위로 떨어진다.', '박자에 맞춰 점프! {A의} 큐브가 {D을} 콕 찍는다.', '{A}, 가시를 훌쩍 넘어 그대로 {D을} 들이받는다.'],
  gdRing: ['띠링! {A}, 공중의 점프 링을 밟고 한 번 더 튀어 올라 {D을} 덮친다.', '{A}, 점프 링을 타고 한 박자 빠르게 {D}에게 날아든다.'],
  gdFlip: ['{A}, {D의} 발밑에 중력 포탈을 연다. {D}, 천장으로 떨어졌다가 바닥에 처박힌다.', '위아래가 뒤집힌다! {A의} 중력 포탈에 걸린 {D}, 거꾸로 떨어진다.'],
  gdShip: ['“로켓 모드!” {A}, 로켓에 올라타 가시 사이를 뚫고 {D}에게 들이받는다!', '{A}, 로켓을 타고 아슬아슬하게 날아오르더니 그대로 {D}에게 꽂힌다!'],
  // (V8) 원자이 (수학)
  wjSet: ['{A}, 삼각자 모서리로 {D을} 콕 찌른다. 정확히 30도.', '“직각보다 예각이 아파.” {A의} 삼각자가 {D의} 옆구리를 찌른다.', '{A}, 각도를 재더니 {D의} 가장 아픈 곳을 찌른다.'],
  wjFactor: ['{A}, {D의} 방어를 괄호로 묶어 인수분해한다. 방어가 조각조각 나뉜다.', '“공통인수부터 묶고.” {A의} 인수분해에 {D의} 방어가 스르르 풀린다.'],
  wjZero: ['{A}, {D을} 0으로 나눈다. 세상에 없는 계산이 {D을} 덮친다.', '“나누기 0은?” {A의} 질문에 {D의} 머리에서 연기가 난다.'],
  wjInt: ['{A}, 커다란 적분 기호를 뽑아 든다. 지금까지의 피해가 모두 더해져 {D}에게 쏟아진다!', '“넓이를 구해 볼까.” {A의} 적분이 {D의} 발밑부터 꽉 채워 올라온다!'],
  stunZero: ['계산 오류! {A은} 0으로 나눈 값을 구하느라 한 턴을 놓친다.', '{A}, 답이 없는 문제를 붙잡고 한 턴 동안 멈춘다.'],
  // (V7.3) 중민
  jmToe: ['{A}, 공을 양발로 톡톡 띄운다. 떨어지는 공을 그대로 {D}에게 찬다.', '“받아!” {A}, 리프팅하던 공을 {D}에게 툭 차 준다.'],
  jmPass: ['{A}, 빈 공간을 보고 스루패스를 찌른다. 공이 {D을} 맞고 흐른다.', '“뛰어!” {A의} 스루패스가 {D을} 맞고 굴러간다.'],
  jmCross: ['“택배 왔습니다!” {A의} 크로스가 {D의} 머리 위로 정확히 배달된다.', '{A}, 공을 높이 감아 올린다. 택배 크로스가 {D의} 머리에 떨어진다.'],
  // (V7.5) 용민
  ymBag: ['{A}, 빠따를 어깨에 걸쳤다가 {D을} 시원하게 후린다. 깡!', '풀스윙! {A의} 빠따에 {D이} 제대로 걸렸다.', '{A}, 침 한 번 뱉고 빠따를 크게 돌려 {D을} 후려친다.'], // (V8; was 책가방 휘두르기)
  stunLow: ['저주파에 찌릿찌릿! {A은} 몸이 말을 안 들어 한 턴을 놓친다.', '{A}, 저주파에 근육이 제멋대로 움찔거린다. 한 턴을 놓친다.'], // (V8) 저주파
  ymEarly: ['“저 조퇴할게요.” {A}, 가는 길에 {D을} 한 대 치고 교문을 나선다.', '{A}, 조퇴증을 {D} 얼굴에 척 붙이고 집에 간다.'],
  ymSick: ['“콜록콜록.” {A}, 병결인데 굳이 나와서 {D}에게 기침을 한다.', '{A}, 진단서를 내민다. 같이 튀어나온 기침이 {D}에게 날아간다.'],
  ymMin: ['“최소성취는 보장이거든.” {A}, 밀린 보충 과제를 {D} 위로 몽땅 쏟아붓는다!', '보충 과제가 산처럼 쌓였다가 무너진다. {A의} 밀린 과제가 {D을} 덮친다!'],
  stunRamja: ['람자홈자홈자홈이 머리에서 떠나지 않는다. {A}, 한 턴 동안 멍하니 따라 부른다.', '{A}, 노래가 귀에 박혀 아무것도 못 한다.'],
  copycat: ['{A}, 방금 본 동작을 그대로 따라 한다. 처음 해 보는데 완벽하다.', '“이렇게 하는 거야?” {A}, 한 번 보고 따라 한 기술로 {D을} 친다.'],
  first: ['“나 공부 하나도 안 했는데 1등이네.” {A의} 한마디에 {D}, 멘탈이 무너진다.', '{A}, 1등 성적표를 {D} 얼굴에 들이민다. 밤새 공부한 {D}, 할 말을 잃는다.'],
  // (V77) 코윤
  jab: ['{A}, 왼손 잽을 툭 날린다. 오른손은 주머니에 넣은 채다.', '“왼손으로 충분해.” {A의} 왼손 잽이 {D의} 턱을 친다.', '{A}, 왼손으로만 {D을} 콕콕 찌른다.'],
  seize: ['“이건 이제 다 같이 나눠 쓰는 거야.” {A}, {D의} 주머니를 뒤져 재산을 몰수한다!', '{A}, 서류 한 장을 내민다. 「재산몰수」. {D의} 주력이 빠져나간다.'],
  lefthook: ['{A}, 몸을 크게 비틀어 왼손 훅을 꽂는다. 「좌파 드래프트」! 바람이 {D의} 방어를 뚫고 지나간다.', '“왼쪽으로 기울어라.” {A의} 드래프트가 {D의} 옆구리를 파고든다!'],
  impeach: ['“탄핵합니다.” {A}, 판사봉을 {D의} 머리 위로 내리친다. 탕! 탕! 탕!', '{A}, 판결문을 읽는다. “주문, {D을} 파면한다.” 탕! 탕! 탕!'],
  counter: ['읽어 둔 그대로다. {A의} 왼손이 빈틈으로 바로 꽂힌다.', '“거기로 올 줄 알았어.” {A}, 왼손으로 받아친다.'],
  // (V77) 규언 · 재원
  liftG: ['{A}, 공을 차올린다. 리프팅하던 공을 {D}에게 걷어찬다.', '“봐, 리프팅.” {A}, 공을 튕기다 {D}에게 그대로 찬다.'],
  liftJ: ['{A}, 공을 발등에 올려 툭툭 튕긴다. 끝없이 이어지는 리프팅 끝에 공이 {D}에게 꽂힌다.', '{A의} 리프팅은 멈출 줄 모른다. 마지막 한 번을 {D}에게 차 넣는다.'],
  passG: ['{A}, 패스를 한다. 삑! 공이 엉뚱하게 날아가 {D}에게 맞는다.', '“받아!” {A의} 패스가 빗나간다. 다행히 빗나간 곳에 {D이} 있었다.'],
  passJ: ['{A의} 완벽한 패스가 자로 잰 듯 {D}에게 꽂힌다.', '“지금!” {A}, 한 번에 {D을} 꿰뚫는 패스를 찔러 넣는다.'],
  dribG: ['“어어?” {A}, 드리블하다 공이 발에 걸린다. 같이 넘어지며 {D을} 덮친다.', '{A의} 드리블이 꼬인다. “어어?” 당황한 {D}도 같이 허둥댄다.'],
  dribJ: ['슈슈슉! {A}, 공을 좌우로 굴리며 {D을} 순식간에 제친다. 지나가며 어깨로 친다.', '{A의} 발재간에 {D의} 다리가 꼬인다. 슈슈슉!'],
  shootG: ['{A}, 있는 힘껏 슛을 찬다. 소녀 슛이다. 공이 데굴데굴 {D}에게 굴러간다.', '“슛!” {A의} 소녀 슛이 생각보다 아프게 {D}에게 맞는다.'],
  shootJ: ['{A}, 표정 하나 안 바꾸고 감아 찬다. 콜파머 슛이 {D}에게 꽂힌다!', '침착하게 한 번 보고, 감아 찬다. {A의} 콜파머 슛!'],
  prodigy: ['{A}의 재능이 폭발한다. 노력 없이 터진 한 방이 {D을} 집어삼킨다!', '“이게 그렇게 어려워?” {A}, 아무렇지 않게 최고의 한 방을 날린다!']
};
// domains: card text, narration, arena mood
const DOM = {
  gojo:   { jp: '', kr: '영역전개 「모루 지옥」', short: '모루 지옥', open: '하늘이 모루로 뒤덮인다. 떨어지는 모루가 적을 깔아뭉갠다.', end: '모루들이 땅속으로 가라앉는다.', mood: 'void', frame: 'neg' },
  yuta:   { jp: '', kr: '영역전개 「소인국」', short: '소인국', open: '모든 게 작아진 나라. 여기서는 {A이} 제일 크다.', end: '소인국이 원래 크기로 돌아간다.', mood: 'swords', frame: 'neg' },
  megumi: { jp: '', kr: '영역전개 「밤샘 피시방」', short: '밤샘 피시방', open: '“오늘 밤샘 ㄱㄱ.” 사방이 24시 PC방으로 바뀐다. 끌려 들어온 적은 밤을 새우고 비틀거린다.', end: 'PC방 불이 켜진다. 아침이다.', mood: 'garden', frame: 'neg' },
  nanami: { jp: '', kr: '영역전개 「오줌받아라」', short: '오줌받아라', open: '사방이 공중화장실로 바뀐다. 지린내가 진동한다. “오줌받아라~”', end: '물 내리는 소리와 함께 화장실이 사라진다.', mood: 'toilet', frame: 'neg' },
  koyun:  { jp: '', kr: '영역전개 「사회주의」', short: '사회주의', open: '사방에 붉은 깃발이 오른다. “모두 평등하다.” 적의 힘이 모두 몰수된다. {A}만 조금 더 평등하다.', end: '깃발이 내려간다. 몰수했던 것들이 주인에게 돌아간다.', mood: 'social', frame: 'red' },
  nobara: { jp: '', kr: '영역전개 「광대지옥」', short: '광대지옥', open: '바닥이 갈라지고 거대한 광대뼈들이 가시처럼 솟아오른다. 여기서 때리면 자기 몸이 찔린다.', end: '광대뼈들이 땅속으로 가라앉는다.', mood: 'hell', frame: 'red' }
};
const FIN = { strike: '곡괭이질', claw: '겨드랑이 펀치', blackflash: '크리티컬', blue: '용암 양동이', red: '피스톤 펀치', purple: '다이아 검', selfPurple: '폭탄 블록', dismantle: '방귀', cleave: '발냄새', fuga: '양말 투척', world: '한 달 안 씻은 몸', shrine: '쓰레기장', void: '모루 지옥', swords: '소인국', tool: '코딱지', rope: '손키스', amp: '영역전연', copy: '따라 하기', slash: '정강이 차기', speech: '「내려다보지 마」', rika: '점프 어퍼컷', beam: '163의 분노', blunt: '립스틱 바르기', ratio: '여장하기', collapse: '러시아형 부르기', hammer: '광대뼈 치기', nail: '광대 연타', hairpin: '광대 폭발', resonance: '광대 승천', fist: '돌진', cloud: '학폭 보내기', soul: '돈 훔치기', spear: '이어폰 훔치기', bleed: '출혈', mstrike: '아으', nocare: '안궁금해', pcbang: '스카ㄱㄱ', mahoraga: '최홍림', garden: '밤샘 피시방', paw: '드럼통 던지기', belly: '드럼통 가두기', drum: '드럼통 폭탄', gorilla: '폭식 모드', decision: '판정', rod: '기름 손 펀치', bolt: '여드름 짜기', pimple: '여드름 폭탄', thunder: '고름 레이저', wave: '피지 폭풍', amber: '사춘기 대폭발의 대가', gfist: '뱃살 펀치', curse: '토해 내기', bite: '덩어리의 공격', horde: '폭풍 구토', uzumaki: '「역류」', jfist: '근육 펀치', insects: '드롭킥', erupt: '바닥 내려찍기', meteor: '바벨 낙하', volcano: '헬스장', scald: '근육통',
  angying: '앙잉 추가타', pen: '샤프 찌르기', quiz: '쪽지 시험', book: '문제집 내려치기', exam: '수능 한 방', dribble: '드리블 돌파', cross: '크로스오버', three: '3점슛', dunk: '덩크', court: '농구 코트',
  stick: '셀카봉', flash: '플래시 셀카', shot: '인생샷', mirror: '거울에 반사된 자기 공격', tap: '대충 툭', copycat: '한 번 보고 따라 하기', first: '공부 안 해도 1등', prodigy: '재능 폭발', hairWhip: '짜파게티 채찍', sauce: '짜장 범벅', ramja: '람자홈자홈자홈', zerotwo: '제로투', megaphone: '확성기', anticom: '멸공', march: '애국 행진', martial: '계엄령', gdCube: '큐브 점프', gdRing: '점프 링', gdFlip: '중력 포탈', gdShip: '로켓 모드', wjSet: '삼각자 찌르기', wjFactor: '인수분해', wjZero: '0으로 나누기', wjInt: '적분', bribe: '돈다발', jmToe: '리프팅', jmPass: '스루패스', jmCross: '택배 크로스', ymBag: '빠따 후리기', ymEarly: '조퇴', ymSick: '병결', ymMin: '최소성취보장',
  bag: '핸드백 후리기', heel: '하이힐 찍기', kiss: '뽀뽀 세례', twirl: '드레스 회오리', monster: '여장괴물 강림', toilet: '오줌받아라',
  butt: '광대 박치기', poke: '뾰족 광대 찌르기', drill: '광대 드릴', rise: '광대 승천', missile: '광대 미사일', hell: '광대지옥',
  jab: '왼손 잽', poison: '독 바르기', seize: '재산몰수', lefthook: '좌파 드래프트', impeach: '탄핵', counter: '두뇌 가속 반격', poisonTick: '독',
  liftG: '리프팅', liftJ: '리프팅', passG: '삑사리 패스', passJ: '완벽한 패스', dribG: '어어? 드리블', dribJ: '슈슈슉 드리블', shootG: '소녀 슛', shootJ: '콜파머 슛' };
const line = (key, v, ctx) => { const arr = LINES[key]; return fmt(arr[v % arr.length], ctx); };

// who a hit landed on: 대하율 takes everything aimed at 익배 while it is out
const hitName = h => (h.sub ? shName(h.sub) : names[h.d]);
// 대하율 caught by an area attack or a domain: ' (대하율 −40 · 쓰러짐)'
function shNote(sh) {
  if (!sh || !sh.length) return '';
  return ' (' + sh.map(h => shName(h.k) + (h.n ? ' 자국 ' + h.n + '개' : '') + ' −' + h.dmg + (h.broke ? ' · 쓰러짐' : '')).join(', ') + ')';
}
// (V7.5) an area attack that touched nobody: why, instead of −0
const noHit = (hits, tot, sh) => (tot || (sh && sh.length) ? '' : hits.every(h => h.goalSave) ? '무적' : hits.some(h => h.evaded) ? '회피' : '무효');
// 광역 분산: an area attack or a domain spread over several enemies
const splitNote = e => (e.split ? ' (광역 분산: 한 명당 ' + Math.round(e.split * 100) + '%)' : '');
// what made a hit bigger or smaller: ' (공격 숙성 +18% · 특급 +12% / 방어 방패 +40%)'
const boostPct = v => Math.round(Math.abs(v) * 100) + '%';
function boostNote(e) {
  const parts = [];
  const some = q => (q || []).filter(x => Math.round(Math.abs(x[1]) * 100) > 0), ups = some(e.up), dns = some(e.dn); // (V8.3) nothing is said of a +0% (AURA 5)
  if (ups.length) parts.push('공격력 ' + ups.map(([n, v]) => n + ' ' + (v >= 0 ? '+' : '−') + boostPct(v)).join(' · '));
  if (dns.length) parts.push('방어력 ' + dns.map(([n, v]) => n + ' +' + boostPct(v)).join(' · '));
  return parts.length ? ' (' + parts.join(' / ') + ')' : '';
}
// (V66) the owner's +15% while it is open, and how long it stays open
const domNote = (e, ctx) => (e.turns ? fmt('{A}, 영역이 열린 ' + e.turns + '턴 동안 피해 +' + Math.round((TUNE.domBuffDmg - 1) * 100) + '%.', ctx) : fmt('하지만 {A}도 쓰러져 영역은 열리지 않았다.', ctx));
// what the one being hit did about a blow (블록슛, 재능, the mirror, a 덩어리), and what came back at the thrower
function replyNote(e, ctx) {
  let text = '';
  if (e.swat) text += fmt(' 하지만 {D의} 블록슛에 걸려 피해가 ' + Math.round(TUNE.swatCut * 100) + '% 줄었다.', ctx);
  if (e.natural) text += fmt(' {D}, 대충 막았는데 막아졌다. 피해 ' + Math.round(TUNE.talentDefCut * 100) + '% 감소.', ctx);
  if (e.mirror) text += fmt(' 하지만 ' + (e.mirrorBy ? jo(names[e.mirrorBy], '의') + ' 거울이 대신 받아' : '{D의} 거울에 비쳐') + ' 피해가 ' + Math.round(TUNE.mirrorCut * (e.mirrorK || 1) * 100) + '% 줄고, ' + (e.mirrorSub ? '최홍림' : '{A}') + '에게 ' + e.mirror + '의 피해가 되돌아갔다!' + (e.mirrorCe ? ' {D}, 인생 각을 건졌다. (주력 +' + e.mirrorCe + ')' : '') + (e.mirrorKo ? ' {A}, 자기 공격에 쓰러졌다!' : ''), ctx);
  if (e.shield !== undefined) text += fmt(' 하지만 {D의} 뱃속 덩어리 하나가 튀어나와 막아 피해가 ' + Math.round(TUNE.getoCut * 100) + '% 줄었다. (뱃속 ' + e.shield + ')', ctx);
  if (e.back) text += fmt(e.d === 'nobara' && !e.sub ? ' 하지만 뾰족한 광대에 찔려 ' + (e.backSub ? '최홍림' : '{A}') + '도 ' + e.back + '의 피해를 입었다.' : ' 하지만 광대지옥 안이라 ' + (e.backSub ? '최홍림' : '{A}') + '도 ' + e.back + '의 피해를 입었다.', ctx);
  return text;
}
function describe(e) {
  const ctx = { A: e.a, D: e.d, B: e.b, W: typeof e.w === 'number' ? 'T' + e.w : e.w };
  switch (e.t) {
    case 'intro':
      return { who: e.a, title: '결전 개시', line: fmt('선공은 {A}.', ctx) + (e.cut ? ' 첫 공격 피해 −' + e.cut + '%.' : '') + (e.ce ? ' 후공 ' + listNames(e.second) + '에게 주력 +' + e.ce + '.' : '') };
    case 'act': {
      const key = e.crit ? 'blackflash' : e.mv;
      let text;
      if (e.mv === 'speech') {
        const fell = e.s && e.s[e.d] && e.s[e.d].hp <= 0;
        text = line('speech', e.v, ctx) + (e.blocked ? fmt(' 하지만 고함은 {D의} 방패에 막혔다.', ctx) : e.evaded ? fmt(' 하지만 {D은} 귀를 막고 빠져나갔다.', ctx) : e.bound ? fmt(' {D}, ' + e.bound + '턴 동안 기본 공격과 반전술식만 쓸 수 있다!', ctx) : fell ? fmt(' {D}, 고함에 그대로 쓰러졌다!', ctx) : e.sub ? ' 최홍림이 대신 맞았다.' : fmt(' 하지만 {D은} 버텨 냈다.', ctx));
        if (e.gap) text += ' 미세한 틈새를 찔러 방어·방패·회피를 모두 무시했다.';
        return { who: e.a, title: META.speech.kr, line: text + replyNote(e, ctx) + boostNote(e), amt: e.blocked ? '무효' : e.evaded ? (e.goalSave ? '무적' : '회피') : '−' + e.dmg, amtKind: e.blocked || e.evaded ? 'block' : '' };
      }
      if (e.evaded && e.goalSave) {
        text = fmt('{A의} 공격이 닿았지만, 세리머니 중인 {D은} 끄떡없다. (무적)', ctx); // (V6.4)
      } else if (e.evaded && e.d === 'yongmin') { // (V7.5) 학교째기
        text = fmt(e.s && e.s.yongmin && e.s.yongmin.early ? '{A의} 공격이 빈 책상을 친다. {D은} 벌써 조퇴했다.' : '{A의} 공격이 닿은 곳엔 아무도 없다. {D}, 오늘도 학교를 쨌다.', ctx);
      } else if (e.evaded) {
        text = fmt('{A의} 공격이 허공을 가른다. {D}, 도둑의 빠른 발로 빠져나갔다.', ctx);
      } else if (e.blocked) {
        text = line('block', e.v, ctx);
      } else {
        const k2 = key === 'paw' && e.s && e.s[e.a] && e.s[e.a].gorilla > 0 ? 'pawG' : key === 'drum' && DRUM_PROOF.has(e.d) && e.dn && !e.sub ? 'drumK' : key === 'copy' && e.s && e.s[e.a] && e.s[e.a].rika > 0 ? 'copyG' : key; // (V5.7) 좌익: the bomb doesn't pass 코윤's defence, (V8.1) nor 은우's 우익 (V7.1: told as if it did)
        text = line(k2, e.v, ctx);
        if (e.swish) text += ' 링도 안 건드린 클린슛! (×' + TUNE.threeMult + ')';
        if (e.talent) text += ' 재능 발휘! (×' + TUNE.talentMult + ')';
        if (e.copied) text += ' 방금 본 기술이라 더 잘 나왔다! (×' + TUNE.copycatMult + ')';
        if (e.study) text += ' (공부 +' + e.study + ')';
        if (e.impeach) text += fmt(' {D}, 탄핵됐다! 자기 턴 ' + e.impeach + '번 동안 공격력·방어력 증가가 사라진다.', ctx); // (V5.9)
        if (e.drain) text += e.a === 'panda' ? fmt(' 먹방! {D의} 체력 ' + Math.round(TUNE.pandaEat * 100) + '%만큼 먹어 치워 {A}의 체력 +' + e.drain + '.', ctx) : e.mv === 'kiss' ? fmt(' 뽀뽀로 빨아들인 기운에 {A}의 체력 +' + e.drain + '.', ctx) : fmt(' 털어 온 간식으로 {A}의 체력 +' + e.drain + '.', ctx);
        if (e.wound) text += fmt(' {D}, 광대 드릴 상처: ' + e.wound + '턴 동안 받는 피해 +' + Math.round(TUNE.drillCut * 100) + '%.', ctx);
        if (e.mv === 'poke' || e.mv === 'wjFactor') text += ' (상대의 방어 무시)';
        if (e.drop) text += ' 비트 드롭!'; // (V8) 관현
        if (e.area) text += ' (쌓아 둔 피해 +' + e.area + ')'; // (V8) 원자이's 적분
        if (e.floor) text += fmt(' {D}, 나머지는 버렸다. (버림 −' + e.floor + ')', ctx);
        if (e.low) text += ' 저주파가 찌릿!'; // (V8) 용민
        if (e.mv === 'monster') text += ' (모든 피해 감소 무시)';
        if (e.twice) text += ' (힘힘힘: 상대 방어가 ' + TUNE.jogoDefK + '배로 막았다)';
        if (e.ceGain) text += ' (속공 · 주력 +' + e.ceGain + ')';
        if (e.selfDmg) text += fmt(' 폭발에 휘말려 {A}도 ' + e.selfDmg + '의 피해를 입었다!', ctx);
        if (e.sure && e.a !== 'gojo') text += ' 영역 안이라 반드시 맞는다.';
        if (e.mv === 'liftG') text += ' (리프팅 ' + e.lift + '개)';
        if (e.liftAura) text += (e.lift ? ' 다섯 개 성공! AURA +' : ' 하나도 못 띄웠다. AURA −') + Math.abs(e.liftAura) + '.';
        if (e.seize) text += fmt(' 재산몰수! {D의} 주력 −' + e.seize + ', 그만큼 {A이} 가져갔다.', ctx);
        if (e.aura !== undefined) text += ' 완벽한 패스를 받은 ' + names.jaegyu + ', AURA +' + TUNE.passAura + '. (지금 AURA ' + e.aura + ')';
        if (e.assistTo) text += (e.assistTo.length < 2 ? fmt(' 흐른 공은 {A이} 직접 다시 잡는다. 어시스트!', ctx) : ' 흐른 공이 우리 팀 모두에게 이어진다. 모두 어시스트!') + ' 다음 공격력 +' + Math.round(TUNE.assistAtk * 100) + '%.'; // (V7.3) 중민
        if (e.assistAura !== undefined) text += ' ' + names.jaegyu + ', AURA +' + TUNE.assistAura + '. (지금 AURA ' + e.assistAura + ')';
        if (e.assistHype) text += ' ' + names.jaegyuJ + ', 바로 신났다!';
        if (e.teamCe && e.teamCe.length) text += ' (주력 ' + e.teamCe.map(([id, g]) => names[id] + ' +' + g).join(' · ') + ')';
        if (e.cold) text += fmt(' {D}, 감기가 옮았다! 자기 턴 ' + e.cold + '번 동안 공격력 −' + Math.round(TUNE.coldAtk * 100) + '%.', ctx); // (V7.5) 용민
        if (e.defCap) text += ' (방어력은 최대 ' + Math.round(TUNE.defCap * 100) + '%까지만 통한다)';
        if (e.crit) text += ' (크리티컬 · 방어 무시 · 주력 +' + TUNE.bfCe + ')';
        if (e.burn > 1) text += fmt(' 김이 샌 {D}, 앞으로 ' + e.burn + '번은 기본 공격뿐이다!', ctx); // (V8.1) 안궁금해 lasts two actions
        else if (e.burn) text += fmt(e.mv === 'dribG' ? ' 같이 넘어진 {D}, 다음 행동은 기본 공격뿐이다!' : e.mv === 'quiz' ? ' 머리가 하얘진 {D}, 다음 행동은 기본 공격뿐이다!' : e.mv === 'first' ? ' 멘탈이 나간 {D}, 다음 행동은 기본 공격뿐이다!' : ' 허둥대는 {D}, 다음 행동은 기본 공격뿐이다!', ctx);
      }
      if (!e.blocked && !e.evaded) text += boostNote(e);
      if (e.early) text += fmt(' {A은} 이제 집에 있다. 다음 자기 턴까지 회피 ' + Math.round((TUNE.skipP + TUNE.earlyP) * 100) + '%.', ctx); // (V7.5) whether it landed or not
      if (e.reach) text += fmt(' 성취율 ' + Math.round(TUNE.reachAt * 100) + '% 보장! {A의} 체력 +' + e.reach + '. (한 판에 한 번)', ctx);
      text += replyNote(e, ctx);
      if (e.mv === 'drum' && e.pierceDef && !e.blocked && !e.evaded) text += ' (방패·방어 관통)';
      if (e.gap && !e.blocked && !e.evaded) text += ' 미세한 틈새를 찔렀다! (방어·방패·회피 무시)';
      if (e.mv === 'bolt' && !e.blocked) text += e.used ? ' (여드름 ' + e.used + '개 짜기 · +' + TUNE.boltPer * e.used + ')' : ' (짤 여드름 없음)';
      if (e.charge) text += fmt(' {D}에게 여드름 ' + e.charge + '개.', ctx);
      if (e.scald) text += fmt(' {D}에게 근육통 ' + e.scald + '턴 (매 턴 −' + TUNE.scaldDmg + ').', ctx);
      if (e.mv === 'curse') text += ' (뱃속 ' + e.left + ' · 뱉은 덩어리 ' + e.out + ')';
      if (e.mv === 'uzumaki') text += ' (덩어리 ' + e.used + '개 · +' + TUNE.uzuPer * e.used + ')';
      if (e.unInf === 'spear' && !e.evaded) text += fmt(' {D의} 방패까지 훔쳐 갔다.', ctx);
      else if (e.unInf === 'breach' && !e.evaded) text += ' 방패를 훔쳐 간 빈자리로 파고든다.';
      if (e.mv === 'copy') text += ' (' + META[e.src].kr + ' ×' + TUNE.copyMult + (e.capped ? ' · 최대 ' + TUNE.copyMax : '') + ')';
      if (e.counter) text = '두뇌 가속! ' + text;
      if (e.burnt) text = '허둥대느라 맨손으로 싸운다. ' + text;
      else if (e.bindAct) text = '고함에 눌려 기술을 쓸 수 없다. ' + text;
      if (e.stunned) text += fmt(e.mv === 'pcbang' ? ' {D}, PC방에 붙잡혀 다음 턴을 날린다!' : ' {D}, 1턴 정지!', ctx);
      if (e.rikaCe) text += ' (우유 기운 · 주력 +' + e.rikaCe + ')';
      if (e.sub) {
        const nm = shName(e.sub);
        text += ' ' + names[e.d] + ' 대신 ' + jo(nm, '이') + ' 맞았다.';
        text += e.subBroke ? ' ' + jo(nm, '이') + ' 쓰러졌다! ' + jo(names[e.d], '이') + ' 다시 앞으로 나선다. (가스라이팅은 이번 판에 다시 못 쓴다)' : ' (' + nm + ' 남은 체력 ' + e.subHp + ')';
      }
      if (e.broke) text += ' ' + jo(META[e.mv].ko, '은') + ' 이번 판에서는 더 쓸 수 없다.';
      if (e.shk && !e.crit) return { who: e.a, title: META.mahoraga.kr, line: text, amt: e.blocked ? '무효' : e.evaded ? (e.goalSave ? '무적' : '회피') : '−' + e.dmg, amtKind: e.blocked || e.evaded ? 'block' : '' };
      if (e.sub) return { who: e.a, title: META[key].kr + ' → ' + shName(e.sub), line: text, amt: '−' + e.dmg, amtKind: e.subBroke ? 'crit' : '' };
      return { who: e.a, title: e.mv === 'copy' ? '따라 하기 · ' + META[e.src].kr : META[key].kr, line: text, amt: e.blocked ? '무효' : e.evaded ? (e.goalSave ? '무적' : '회피') : '−' + e.dmg, amtKind: e.blocked || e.evaded ? 'block' : '' };
    }
    case 'aoe': {
      const tot = e.hits.reduce((s, h) => s + h.dmg, 0), back = e.hits.reduce((s, h) => s + (h.back || 0), 0);
      const parts = e.hits.map(h => hitName(h) + (h.n ? ' 자국 ' + h.n + '개' : '') + (h.blocked ? ' 방패에 막힘' : h.evaded ? (h.goalSave ? ' 무적' : ' 회피') : ' −' + h.dmg + (h.stunned ? ' · 정지' : ''))).join(', ');
      return { who: e.a, title: (e.crit ? '크리티컬 · ' : '') + META[e.mv].kr, line: line(e.mv, e.v, ctx) + (e.crit ? ' 크리티컬이 터졌다!' : '') + ' (' + parts + ')' + (back ? fmt(' 광대지옥 안이라 {A}도 ' + back + '의 피해를 입었다.', ctx) : '') + (e.mv === 'horde' ? ' (뱃속 ' + e.left + ' · 뱉은 덩어리 ' + e.out + ')' : '') + splitNote(e) + (e.crit ? ' (크리티컬 존 진입)' : '') + shNote(e.sh) + (e.hits.some(h => h.sub) ? ' ' + jo(names.megumi, '을') + ' 노린 공격은 모두 최홍림이 받아 냈다.' : ''), amt: noHit(e.hits, tot, e.sh) || '−' + tot, amtKind: noHit(e.hits, tot, e.sh) ? 'block' : e.crit ? 'crit' : '' };
    }
    case 'rct': {
      const nm = rctName(e.a);
      if (e.d && e.d !== e.a) return { who: e.a, title: nm, line: fmt('{A}, ' + jo(nm, '으로') + ' {D의} 상처를 메워 준다.', ctx), amt: '+' + e.heal, amtKind: 'heal' };
      const RCT_LINE = { nanami: '{A}, 콤팩트를 꺼내 화장을 고친다. 무너진 얼굴이 되살아난다.', panda: '{A}, 치킨 한 마리를 뼈째 먹어 치운다. 살이 차오른다.', koyun: '{A}, 왼손으로 해독제를 들이켠다. 독기가 빠지며 상처가 아문다.', jogo: '{A}, 프로틴을 원샷한다. 찢어진 근육이 더 크게 붙는다.', yuta: '{A}, 우유를 벌컥벌컥 마신다. 상처가 빠르게 아문다.', gojo: '{A}, 황금 사과를 와작 베어 문다. 체력이 차오른다.', sukuna: '{A}, 음식물 쓰레기를 맛있게 먹어 치운다. 이상하게 상처가 아문다.', chaeho: '“이게 왜 되지?” {A}, 대충 문질렀을 뿐인데 상처가 나았다.' };
      return { who: e.a, title: nm, line: RCT_LINE[e.a] ? fmt(RCT_LINE[e.a], ctx) : line('rct', e.v, ctx), amt: '+' + e.heal, amtKind: 'heal' };
    }
    case 'spray': // (V7.3) 중민
      return { who: e.a, title: '쿨링 브레이크', line: (e.d === e.a ? fmt(e.v % 2 ? '“잠깐, 쿨링 브레이크!” {A}, 아픈 곳에 스프레이를 칙 뿌린다.' : '{A}, 잠깐 숨을 돌리며 스프레이를 칙 뿌린다. 다시 뛸 수 있다.', ctx) : fmt(e.v % 2 ? '“쿨링 브레이크!” {A}, {D}에게 달려가 스프레이를 칙 뿌린다.' : '“괜찮아, 뛸 수 있어!” {A}, {D의} 다친 곳을 스프레이로 식혀 준다.', ctx)) + (e.all.length > 1 ? ' 우리 팀 모두가 식는다. (' + e.all.map(([id, h, c]) => names[id] + (h ? ' +' + h : ' 상태 해제')).join(' · ') + ')' : '') + (e.clear ? ' 나쁜 상태도 모두 사라졌다.' : ''), amt: '+' + e.heal, amtKind: 'heal' };
    case 'stun':
      return { who: e.a, title: '행동 불가', line: line(e.by === 'void' ? 'stun' : e.by === 'blackflash' ? 'stunBf' : e.by === 'pcbang' ? 'stunPcbang' : e.by === 'belly' ? 'stunBelly' : e.by === 'cross' ? 'stunCross' : e.by === 'flash' ? 'stunFlash' : e.by === 'bolt' ? 'stunBolt' : e.by === 'erupt' ? 'stunErupt' : e.by === 'heel' ? 'stunHeel' : e.by === 'twirl' ? 'stunTwirl' : e.by === 'rise' ? 'stunRise' : e.by === 'shootJ' ? 'stunShoot' : e.by === 'ramja' ? 'stunRamja' : e.by === 'martial' ? 'stunMartial' : e.by === 'lowfreq' ? 'stunLow' : e.by === 'wjZero' ? 'stunZero' : 'stunTool', e.v, ctx) };
    case 'summon':
      return { who: e.a, title: '가스라이팅 · ' + SH_NAME.mahoraga.full, line: line('sum_mahoraga', 0, ctx) + (e.turns < 99 ? ' (' + e.turns + '턴 동안 최홍림이 대신 싸운다 · ' + jo(names[e.a], '은') + ' 공격받지 않는다 · 한 판에 한 번)' : ' (한 판에 한 번)'), amt: 'HP ' + e.hp, amtKind: 'crit' };
    case 'rest':
      return { who: e.a, title: '자연회복 · 휴식', line: fmt('{A}, 공격을 멈추고 숨을 고른다. 다음 턴에 몸이 회복된다.', ctx), amt: '휴식', amtKind: 'block' };
    case 'restHeal':
      if (e.wet) return { who: e.a, title: '자연회복', line: fmt('{A}, 한 턴 쉬었지만 젖어 있어서 회복하지 못했다.', ctx), amt: '회복 불가', amtKind: 'block' }; // (V7.5) it used to say the wounds had closed, and +0
      if (!e.heal) return { who: e.a, title: '자연회복', line: fmt('{A}, 한 턴 푹 쉬었다. 체력은 이미 가득하다.', ctx), amt: '가득', amtKind: 'heal' };
      return { who: e.a, title: '자연회복', line: fmt('한 턴 쉬어 간 {A의} 상처가 아물었다.', ctx), amt: '+' + e.heal, amtKind: 'heal' };
    case 'trance':
      return { who: e.a, title: '뒤로 빠짐', line: line('trance', e.v, ctx) };
    case 'gaslightEnd':
      return { who: e.a, title: '최홍림 정신 차림', line: line('gaslightEnd', 0, ctx) + ' (가스라이팅은 이번 판에 다시 못 쓴다)' };
    case 'wake':
      return { who: e.a, title: names[e.a] + ' 복귀', line: line('wake', 0, ctx), amt: '복귀', amtKind: 'heal' };
    case 'domain':
      return { who: e.a, title: DOM[e.a].kr, line: fmt(DOM[e.a].open, ctx) };
    case 'clash': // (V66) both domains rise at once; (V89) 즉시 판정 — the odds settle it on the spot (clashWin)
      return { who: e.a, title: '영역 대결', line: fmt('두 영역이 정면으로 부딪친다! {A의} 영역과 받아친 {B의} 영역, 승부는 한순간에 갈린다. (이길 확률 {A} ' + e.p + '% : {B} ' + (100 - e.p) + '%)', ctx) };
    case 'clashWin':
      return { who: e.w, title: '영역 대결 승리', line: fmt('{A의} 영역이 {D의} 영역을 깨부쉈다! {D}, 주력만 쓰고 영역은 열리지 않았다. 이긴 영역만 펼쳐진다.', { A: e.w, D: e.l }), amt: '승리', amtKind: 'crit' };
    case 'void': {
      const tot = e.hits.reduce((s, h) => s + (h.dmg || 0), 0), who = e.hits.filter(h => !h.sub).map(h => names[h.d]).join(', ');
      const simple = e.hits.filter(h => h.simple).map(h => names[h.d]);
      const mg = e.hits.some(h => h.sub) ? ' 최홍림이 ' + names.megumi + ' 대신 깔렸다.' : '';
      return { who: e.a, title: '모루 지옥', line: (who ? '모루가 ' + who + ' 위로 떨어져 납작하게 깔아뭉갠다.' + (e.stun ? ' 행동 불가 ' + e.stun + '턴, 영역 안에서의 공격은 반드시 맞는다.' : '') : '모루가 쏟아져 내린다.') + mg + ' ' + domNote(e, ctx) + (simple.length ? ' ' + jo(simple.join(', '), '은') + ' 간이영역으로 영역 피해를 ' + Math.round((1 - TUNE.simpleDmg) * 100) + '% 줄였다.' : '') + (e.ignored ? ' ' + jo(listNames(e.ignored), '은') + ' 주력이 없어 영역이 찾지 못했다.' : '') + splitNote(e) + shNote(e.sh), amt: noHit(e.hits, tot, e.sh) || '−' + tot };
    }
    case 'swords': case 'garden': case 'toilet': case 'hell': case 'social': {
      const tot = e.hits.reduce((s, h) => s + (h.dmg || 0), 0), who = e.hits.map(hitName).join(', ');
      const title = DOM[e.a].short;
      const lead = { swords: fmt('소인국의 거인 {A이} ', ctx), garden: '날아드는 키보드와 컵라면이 ', toilet: '하늘에서 쏟아지는 오줌이 ', hell: '바닥에서 솟은 거대한 광대뼈가 ', social: '하늘에서 떨어지는 「평등」 도장이 ' }[e.t];
      let extra = {
        swords: ' 영역이 열린 동안 ' + names[e.a] + ' 방어력 +' + Math.round(TUNE.swordSelfDef * 100) + '%, 공격력 +' + Math.round(TUNE.swordSelfAtk * 100) + '%.',
        garden: ' 영역이 열린 동안 밤을 새운 적은 주력이 ' + TUNE.gardenCost + '배로 든다.',
        toilet: fmt(' 영역이 열린 동안 {A}, 공격하기 전마다 오줌을 발사한다. 맞을 때마다 공격력 −' + Math.round(TUNE.peeAtk * 100) + '%, 방어력 −' + Math.round(TUNE.peeDef * 100) + '%가 함께 쌓이고 (최대 ' + TUNE.peeMax + '겹), 젖은 동안은 체력을 회복할 수 없다.', ctx),
        hell: ' 영역이 열린 동안 적은 준 피해의 ' + Math.round(TUNE.hellBack * 100) + '%를 자기가 입는다.'
      }[e.t] || '';
      if (!e.turns) extra = '';
      return { who: e.a, title, line: (who ? lead + jo(who, '을') + ' 덮친다.' : '영역이 펼쳐진다.') + extra + ' ' + domNote(e, ctx) + (e.hits.some(h => h.simple) ? ' ' + jo(e.hits.filter(h => h.simple).map(h => names[h.d]).join(', '), '은') + ' 간이영역으로 영역 피해를 ' + Math.round((1 - TUNE.simpleDmg) * 100) + '% 줄였다.' : '') + (e.ignored ? ' ' + jo(listNames(e.ignored), '은') + ' 주력이 없어 영역이 찾지 못했다.' : '') + splitNote(e) + shNote(e.sh), amt: noHit(e.hits, tot, e.sh) || '−' + tot };
    }
    case 'domEnd':
      return { who: e.a, title: '영역 해제', line: fmt('{A의} 영역이 닫혔다. ', ctx) + DOM[e.a].end + (e.simple ? ' ' + jo(listNames(e.simple), '의') + ' 간이영역도 바로 풀렸다.' : '') };
    case 'dress': { // (V66) 야동, a stage further every few turns
      const lv = e.lvl, k = Math.round(TUNE.dressAtk * lv * 100), d = Math.round(TUNE.dressDef * lv * 100);
      const DRESS_LINE = ['', '{A}, 볼에 몰래 블러셔를 칠했다.', '{A}, 긴 가발을 쓰고 리본을 달았다. 거울 속 자기가 마음에 든다.', '{A}, 드레스를 입었다! 이제 누가 봐도 여장이다.', '{A의} 몸이 조금씩 부풀기 시작한다. 드레스가 터질 것 같다.', '{A의} 눈이 번뜩인다. 더 이상 사람 같지 않다.', '머리에 뿔이 돋았다. {A}, 완전한 여장괴물이 됐다!'];
      return { who: e.a, title: lv >= TUNE.dressMax ? '여장괴물 완성' : '여장 ' + lv + '단계', line: fmt(DRESS_LINE[Math.min(lv, 6)] || DRESS_LINE[6], ctx) + ' (공격력 +' + k + '% · 방어력 +' + d + '%' + (lv === TUNE.monsterAt ? ' · 여장괴물 강림 사용 가능' : '') + (lv >= TUNE.dressMax && TUNE.dressHeal ? ' · 매 턴 체력 +' + TUNE.dressHeal : '') + ')', amt: '여장', amtKind: lv >= TUNE.dressMax ? 'crit' : 'heal' };
    }
    case 'pee': { // (V66) 오줌받아라: before each blow of hers while her domain is open
      const k = e.k === 'both' ? '공격력 −' + Math.round(TUNE.peeAtk * 100) + '% · 방어력 −' + Math.round(TUNE.peeDef * 100) + '% 한 겹 더 (젖은 동안 회복 불가)' : (e.k === 'atk' ? '공격력' : '방어력') + ' −' + Math.round((e.k === 'atk' ? TUNE.peeAtk : TUNE.peeDef) * 100) + '% 한 겹 더';
      return { who: e.a, title: '오줌받아라', line: fmt('“오줌받아라~” {A}, 공격하기 전에 {D}에게 오줌을 발사한다! {D}, ' + k + '. (지금 ' + (e.atk ? '공격력 −' + Math.round(TUNE.peeAtk * e.atk * 100) + '%' : '') + (e.atk && e.def ? ' · ' : '') + (e.def ? '방어력 −' + Math.round(TUNE.peeDef * e.def * 100) + '%' : '') + ')', ctx), amt: '젖음', amtKind: 'block' };
    }
    case 'regen':
      if (e.why === 'monster') return { who: e.a, title: '여장괴물 · 재생', line: fmt('완전한 여장괴물이 된 {A}, 상처가 저절로 아문다.', ctx), amt: '+' + e.heal, amtKind: 'heal' };
      return { who: e.a, title: '숙성 · 재생', line: '숙성된 몸이 저절로 아문다. 세균도 친구다.', amt: '+' + e.heal, amtKind: 'heal' };
    case 'filter':
      return { who: e.a, title: '보정 필터', line: fmt('{A}, 셀카에 보정 필터를 씌운다. 상처가 감쪽같이 사라졌다. (한 판에 한 번)', ctx), amt: '+' + e.heal, amtKind: 'heal' };
    case 'eyesOff':
      return { who: e.a, title: '서바이벌 모드', line: fmt('체력이 ' + TUNE.eyesLostAt + ' 이하로 떨어졌다. {A의} 크리에이티브 모드가 풀려 서바이벌 모드가 된다. 재료가 원래대로 든다.', ctx) };
    case 'rika':
      return { who: e.a, title: '우유 원샷', line: fmt('“키 크는 우유다!” {A}, 우유를 원샷하자 몸이 쑥쑥 자라 거인이 됐다! ' + TUNE.rikaTurns + '턴 동안 공격력 +' + Math.round((TUNE.rikaDmg - 1) * 100) + '%, 방어력 +' + Math.round(TUNE.rikaDef * 100) + '%, 기본 공격마다 주력 +' + TUNE.rikaStrikeCe + '. 163의 분노가 열린다. (주력 +' + (e.ce || TUNE.rikaCe) + ')', ctx) };
    case 'simple':
      return { who: e.a, title: '간이영역', line: fmt('{A}, 발밑에 원을 그어 간이영역을 펼쳤다. {B의} 영역 피해를 줄인다. (주력 −' + TUNE.simpleCost + ' · 영역 피해 −' + Math.round((1 - TUNE.simpleDmg) * 100) + '%)', { A: e.a, B: e.vs }) };
    case 'rikaEnd':
      return { who: e.a, title: '우유 효과 끝', line: '우유 효과가 끝나 원래 키로 돌아왔다. (다시 마실 수 있을 때까지 ' + (e.cd || TUNE.rikaCd) + '턴)' };
    case 'study':
      return { who: e.a, title: '공부 ' + e.lvl + '단계', line: fmt(e.lvl >= TUNE.studyMax ? '{A}, 공부를 끝까지 마쳤다. 이제 모르는 게 없다. (공격력 +' + Math.round(TUNE.studyAtk * e.lvl * 1000) / 10 + '% · 방어력 +' + Math.round(Math.min(0.9, TUNE.studyDef * e.lvl) * 1000) / 10 + '%)' : '{A}, 공부가 쌓일수록 강해진다. 공부 ' + e.lvl + '/' + TUNE.studyMax + ' — 공격력 +' + Math.round(TUNE.studyAtk * e.lvl * 1000) / 10 + '%, 방어력 +' + Math.round(Math.min(0.9, TUNE.studyDef * e.lvl) * 1000) / 10 + '%.', ctx), amt: '공부', amtKind: 'heal' };
    case 'mirror':
      return { who: e.a, title: '거울 셀카', line: fmt('{A}, 거울을 세워 두고 셀카를 찍으며 셀카봉을 휘두른다. 다음에 날아오는 공격은 거울에 비쳐 피해가 ' + Math.round(TUNE.mirrorCut * 100) + '% 줄고, 기술이면 ' + Math.round(TUNE.mirrorBack * 100) + '%, 기본 공격이면 ' + Math.round(TUNE.mirrorBackBasic * 100) + '%가 되돌아간다. (최대 ' + e.turns + '턴)', ctx), amt: '거울', amtKind: 'block' };
    case 'mirrorEnd':
      return { who: e.a, title: '거울 치움', line: fmt('아무도 거울에 비치지 않았다. {A}, 거울을 접는다.', ctx) };
    case 'scald':
      return { who: e.a, title: '근육통', line: fmt('{jogo}에게 맞은 자리가 아직 욱신거린다. {A}, 근육통에 몸을 떤다.' + (e.left ? ' (남은 근육통 ' + e.left + '턴)' : ' 근육통이 가라앉는다.'), ctx), amt: '−' + e.dmg };
    case 'guts':
      return { who: e.a, title: '단단한 광대', line: fmt('“내 광대는 안 부러져.” 쓰러질 만큼 맞고도 {A은} 광대로 버텨 냈다. 체력 ' + jo(String(TUNE.gutsHp), '으로') + ' 다시 일어선다. (주력 +' + e.ce + ')', ctx), amt: 'HP ' + TUNE.gutsHp, amtKind: 'heal' };
    case 'core':
      return { who: e.a, title: '폭식 모드', line: fmt('“잠깐 먹고 올게.” {A}, 보이는 걸 다 먹어 치운다. 배가 빵빵해지고 팔뚝이 부풀어 오른다. 폭식 모드! (' + (e.turns + 1) + '턴 동안 주는 피해 ×' + TUNE.gorillaDmg + ', 받는 피해 감소 없음, 드럼통 폭탄 사용 가능)', ctx), amt: '폭식', amtKind: 'crit' };
    case 'coreBack':
      return { who: e.a, title: '소화 완료', line: fmt('{A}, 트림을 하고 원래대로 돌아온다. (폭식 모드 재사용까지 ' + e.cd + '턴)', ctx) };
    case 'amber':
      return { who: e.a, title: '사춘기 대폭발', line: fmt((e.passive ? '체력이 ' + Math.round(TUNE.amberAt * 100) + '% 아래로 떨어지자 참아 온 사춘기가 저절로 터진다! ' : '') + '{A}, 단 한 번뿐인 사춘기를 터뜨린다. 온몸의 여드름이 한꺼번에 폭발한다! (' + e.turns + '턴 동안 한 턴에 ' + TUNE.amberActs + '번 행동, 주력 ' + Math.round((1 - TUNE.amberRate) * 100) + '% 절약, 행동 불가 무시' + (e.heal ? ' · 체력 +' + e.heal : '') + ') 끝나면 몸이 버티지 못한다.', ctx), amt: '폭발', amtKind: 'crit' };
    case 'again':
      return { who: e.a, title: '사춘기 대폭발 · 연속 행동', line: fmt('호르몬이 폭주하는 {A의} 몸은 멈출 틈이 없다. 한 번 더 움직인다!', ctx), amt: '×2', amtKind: 'crit' };
    case 'amberEnd':
      return { who: e.a, title: '대폭발 끝', line: fmt('여드름이 다 터졌다. 한계를 넘어선 {A의} 몸이 무너져 내린다.', ctx), amt: '붕괴', amtKind: 'crit' };
    case 'liz':
      return { who: e.a, title: '예성이 리즈시절', line: fmt('“내가 왕년에는…” {A}, 리즈시절로 돌아가 상대를 마구 때린다! 이번 턴 공격은 ' + TUNE.lizMult + '배.', ctx), amt: '×' + TUNE.lizMult, amtKind: 'crit' };
    case 'pcroom':
      return { who: e.a, title: 'PC방 도피', line: fmt('정신이 나간 {A}, 그대로 PC방으로 도망쳤다. ' + e.turns + '턴 동안 받는 피해 −' + Math.round(TUNE.pcroomCut * 100) + '%.', ctx), amt: 'PC방', amtKind: 'block' };
    case 'spirit':
      return { who: e.a, title: '꿀꺽', line: fmt('{A}, 주변에 굴러다니는 걸 하나 꿀꺽 삼킨다. (뱃속 ' + e.stock + (e.heal ? ' · 소화 체력 +' + e.heal : '') + ')', ctx), amt: e.heal ? '+' + e.heal : '+1', amtKind: 'heal' };
    case 'outEnd':
      return { who: e.a, title: '덩어리 회수', line: fmt('뱉어 놨던 덩어리를 {A}, 다시 주워 먹는다. (뱃속 ' + e.stock + ')', ctx) };
    case 'brain': // (V77) 코윤 read the technique: it never happens
      return { who: e.a, title: '두뇌 가속', line: fmt('{A}, ' + (e.shk ? '최홍림의' : '{D의}') + ' 「' + META[e.mv].ko + '」' + (batchim(META[e.mv].ko) ? '을' : '를') + ' 미리 읽었다! 기술은 나오지 않고' + (e.shk || !MOVES[e.mv].cost ? '' : ' (주력은 그대로 쓰였다)') + ', {A의} 왼손이 바로 받아친다.', ctx), amt: '읽음', amtKind: 'block' };
    case 'aura': { // (V77) 규언's turn: AURA up or down
      const pa = wholePct(e.aura * TUNE.auraAtkK), pd = wholePct(e.aura * TUNE.auraDefK), sg = v => (v >= 0 ? '+' : '−') + Math.abs(v); // (V6) 20 = ±1% atk, ±1% def (V8.3)
      return { who: e.a, title: 'AURA ' + (e.step ? (e.step > 0 ? '+' : '−') + Math.abs(e.step) : '그대로'), line: names[e.a] + (!e.step ? ', 눈을 감고 AURA를 느껴 본다. 아무 변화도 없다.' : e.step > 0 ? ', 눈을 감고 AURA를 느낀다. 뭔가 차오른다.' : ', AURA를 느끼려다 현타가 온다. AURA가 빠져나간다.') + ' (AURA ' + e.aura + (pa || pd ? ' · 공격력 ' + sg(pa) + '% · 방어력 ' + sg(pd) + '%' : '') + ')', amt: e.step ? (e.step > 0 ? '+' : '−') + Math.abs(e.step) : '±0', amtKind: e.step >= 0 ? 'crit' : 'block' };
    }
    case 'auraInf':
      return { who: e.a, title: 'AURA +무한', line: names[e.a] + '의 AURA가 ' + TUNE.auraInf + '에 닿았다. AURA +무한! 이제부터 ' + jo(names[e.a], '은') + ' 공격력 +' + Math.round(TUNE.auraInfAtk * 100) + '%, 방어력 +' + Math.round(TUNE.auraInfDef * 100) + '%. 하지만 첫 턴이 지나면 자기 턴마다 ' + Math.round(TUNE.auraBreakP * 100) + '% 확률로 깨진다.', amt: '∞', amtKind: 'crit' };
    case 'auraBreak': // (V7.5)
      return { who: e.a, title: 'AURA +무한 깨짐', line: '쨍그랑! ' + names[e.a] + '의 AURA +무한이 깨졌다. AURA가 0이 됐다. 다시 ' + TUNE.auraInf + '까지 모아야 한다.', amt: 'AURA 0', amtKind: 'block' };
    case 'goal': // (V6.4)
      return { who: e.a, title: '세리머니', line: fmt('골~! {A이} 콜파머 세리머니를 한다. 다음 자기 턴까지 {A은} 무적이다.', ctx) };
    case 'goalEnd':
      return { who: e.a, title: '', line: '' };
    case 'sing': // (V6.4)
      return { who: e.by, title: '중독성', line: fmt('{A}, 자기도 모르게 「람자홈자홈자홈」을 흥얼거린다. 이번 차례는 기본 공격만!', ctx) };
    case 'hype':
      return { who: e.a, title: '신남', line: fmt('골 넣는 상상만으로 {A이} 신났다! ', ctx) + e.turns + '턴 동안 공격력 +' + Math.round(TUNE.hypeAtk * 100) + '%, 방어력 +' + Math.round(TUNE.hypeDef * 100) + '%.', amt: '↑', amtKind: 'crit' };
    case 'bribe': // (V8) 용민's 부자
      return { who: e.a, title: '부자', line: fmt(e.v % 2 ? '“이 정도면 되지?” {A}, {D}에게 돈다발을 쥐여 준다. {D}, 돈을 세어 보더니 기권한다!' : '{A}, 말없이 돈다발을 꺼낸다. {D}, 냉큼 받고 싸움을 그만둔다!', ctx), amt: '매수', amtKind: 'crit' };
    case 'ko':
      if (e.paid) return { who: e.a, title: '기권', line: fmt('{A}, 돈을 챙겨 기권했다.', ctx) + (e.simple ? ' 영역이 사라지면서 ' + jo(listNames(e.simple), '의') + ' 간이영역도 풀렸다.' : '') };
      return { who: e.a, title: '전투 불능', line: fmt('{A}, 쓰러졌다.', ctx) + (e.simple ? ' 영역이 사라지면서 ' + jo(listNames(e.simple), '의') + ' 간이영역도 풀렸다.' : '') };
    case 'end': {
      // both sides fell to the same blow (a mirror sending it back, 폭탄 블록's blast, a shout too loud): it counts for whoever threw it
      const both = e.fin !== 'decision' && e.s && !Object.keys(e.s).some(id => e.s[id].team === e.w && e.s[id].hp > 0);
      return {
        who: 'T' + e.w, title: fmt('{W} 승리', ctx),
        line: e.fin === 'decision' ? (e.s && !Object.keys(e.s).some(id => e.s[id].hp > 0) ? '양쪽이 한꺼번에 쓰러져서, 판정으로 마지막에 공격한 쪽의 승리로 쳤다. (' + e.turns + '턴)' : e.turns + '턴 동안 결판이 나지 않아 남은 체력으로 판정했다.') : '결정타는 ' + (e.by ? names[e.by] + '의 ' : '') + FIN[e.fin] + '. ' + e.turns + '턴 만에 끝났다.' + (both ? ' 양쪽이 같은 공격에 함께 쓰러져서, 그 공격을 한 쪽의 승리로 쳤다.' : '')
      };
    }
  }
  return { who: null, title: '', line: '' };
}
