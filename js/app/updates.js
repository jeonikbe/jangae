'use strict';
/* ---------- (V86) 업데이트: what each version changed, newest first, each with the keywords that sum it up ---------- */
// the kinds of update (the user's list): k is the keyword, d what it means, i its little picture (a 24×24 line drawing)
const UPD_KINDS = {
  bal: { k: '밸런스 패치', d: '캐릭터, 능력, 수치 같은 강약을 조정해요.', i: 'M12 4v16M8 20h8M4 7h16M4 7l-2.5 6a2.5 2.5 0 0 0 5 0zM20 7l-2.5 6a2.5 2.5 0 0 0 5 0z' },
  fix: { k: '버그 수정', d: '오류나 튕김을 급하게 고쳐요.', i: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z' },
  con: { k: '콘텐츠 업데이트', d: '새 맵, 캐릭터, 아이템, 스테이지를 추가해요.', i: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z' },
  sys: { k: '시스템 기능 업데이트', d: '새 모드, UI 개선, 랭킹이나 친구 같은 기능을 넣어요.', i: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6' },
  art: { k: '그래픽, 사운드 업데이트', d: '리마스터, 새 이펙트, 음악을 바꾸거나 추가해요.', i: 'M11 3l1.8 6.2L19 11l-6.2 1.8L11 19l-1.8-6.2L3 11l6.2-1.8zM19 15v6M16 18h6' },
  opt: { k: '최적화 패치', d: '렉, 로딩, 용량을 줄여요.', i: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z' },
  qol: { k: '편의성 패치', d: '설정이나 단축키처럼 플레이를 편하게 해 주는 작은 개선이에요.', i: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01' },
};
// v: the version (the home screen's label); d: the day it came out (Korean time, the first time it was published; none when no
// record has it); h: a big update's (or an early step's) name; old: the old V-numbers it gathers; c: what changed, by keyword (the
// keywords show in this order). Add the new version at the top.
// (V5.2, the user's rule) A big update adds 1, a small one 0.1; before the game took its present shape it is 베타 0.x (0.1 a step).
// 1.0 = V35 (3대3 팀전), 2.0 = V47 (연출 대개편), 3.0 = V66 (등급·체력·영역 재설계), 4.0 = V77 (관리자 모드와 미출시 탭), 5.0 = V88;
// small updates close to each other are gathered into one (old). V43 and before come from the user's notes and an earlier
// summary; the fighter removed in V67 is left out by name. (V8.1, the user) short: what changed in a few words, the numbers are in README.md.
const UPDATES = [
  // (V8.4 and V8.5 of 12.28 are folded into it, the user's wish. When a new V8.4 comes out, take it out of old)
  { v: 'V8.3', d: '2026.12.27', h: '수성고', old: ['V8.4', 'V8.5'], c: {
    bal: ['규언 AURA +무한: 500 → 400부터, 첫 턴은 안 깨져요. 방어력 +70% → +65%.', '규언: 리프팅 AURA +30·−15 → +20·−10, 공격력·방어력 1%는 AURA 10 → 20마다.', '중민: 자기 피해는 줄고, 어시스트와 쿨링 브레이크가 우리 팀 모두에게 가요.', '크리티컬 정지 확률 20% → 30%.'],
    con: ['무대 8곳을 모두 수성고로 바꿨어요: 교실, 급식실, 체육관, 옥상, 뒷마당, 복도, 교무실, 운동장.'],
    art: ['첫 화면은 해 질 녘 운동장, 도감은 교실, 토너먼트는 체육관이 배경이에요.', '원자이: 사진 초상과 얼굴을 넣고, 머리 모양을 사진에 맞췄어요.', '중민: 규언·재원과 같은 파란색.'],
    opt: ['새 무대는 전보다 물건이 훨씬 많은데도 더 가볍게 그려져요.'] } },
  { v: 'V8.2', d: '2026.12.27', h: '전체 최적화', c: {
    opt: ['전투 화면을 그리는 시간이 크게 줄었어요. 장면마다 하던 쓸모없는 복사를 없앴어요.', '1000판, 토너먼트 바로 결과, 도감 승률 계산이 훨씬 빨라졌어요.', '업데이트와 도감이 더 빨리 열리고, 캐릭터 고르기가 더 가벼워졌어요. 관리자 모드도요.', '게임이 더 빨리 켜지고, 메모리를 덜 써요.', '최적화 모드: 화면 여는 속도와 전투 계산이 빨라졌어요.'],
    qol: ['직접 싸울 때 기술을 누르면 더 빨리 반응해요.', '게임을 켜고 처음 누를 때, 첫 큰 기술이 나올 때 멈칫하던 끊김을 없앴어요.'],
    fix: ['도감에서 승률을 다시 계산하면 화질이 떨어진 채로 남던 문제.'] } },
  { v: 'V8.1', d: '2026.12.26', c: {
    bal: ['용민 부자: 확률 0.1% → 0.01%.', '은우 우익이 두 단계로: 체력 60% 이하 방어력 +25%, 35% 이하 +75%. 대신 확성기·계엄령 피해 감소.', '조바오: 드럼통 가두기 피해 증가, 드럼통 폭탄 피해 조금 감소.', '코윤 좌익: 원자이와 용민에게도 통하고, 증가량은 10% → 5%.', '특급 패시브 조금 약화: 한길 방패, 홍림 우유 원샷 방어력, 야동 여장 공격력.'],
    opt: ['전투 도중 화면이 멈칫하던 끊김을 크게 줄였어요.', '전투 계산이 훨씬 빨라졌어요.', '최적화 모드: 가만히 있는 캐릭터는 계산을 쉬어서 더 가벼워요.'],
    fix: ['드럼통 폭탄이 은우의 방어력을 뚫었다고 잘못 나오던 문제.', '거인이 아닌 홍림의 따라 하기가 거인처럼 나오던 문제.', '결정타가 「규언의 규언의 리프팅」으로 나오던 문제.', '이름을 바꿔도 전투 글에 옛 이름이 나오던 문제.', '탄핵된 한길의 영역 공격에 최강이 붙던 문제.', '팀전에서 캐릭터를 고른 순서에 따라 승률이 달라지던 문제. 이제 팀 안의 행동 순서는 판마다 무작위예요.', '판정에서 동점이면 늘 첫 번째 팀이 이기던 문제.'],
    sys: ['도감을 바뀐 능력에 맞추고, 업데이트 기록을 짧게 정리했어요.'] } },
  { v: 'V8', d: '2026.12.24', h: '용민·관현·원자이 공개', old: ['V7.5'], c: {
    con: ['용민(3급) 공개: 학교째기로 피하고, 저주파로 멈추고, 아주 가끔 상대를 매수해요.', '관현(4급) 공개: 네 번째 공격마다 비트 드롭, 맞을수록 세져요.', '원자이(4급) 공개: 소수 번째 턴에 세지고, 적분으로 몰아쳐요.'],
    bal: ['규언: AURA +무한이 자기 턴마다 10% 확률로 깨져요.', '재원: 콜파머 슛 피해 증가, 완벽한 패스 피해 감소.', '자홈·호창·은우 기술 조금씩 조정.', '중민: 혼자일 때 공격력 증가 감소.'],
    sys: ['모든 모드의 결과 화면에 이긴 팀 전원의 승리 멘트.', '중민 1인 2역은 도사병으로 이름 변경.'],
    fix: ['젖은 채로 쉬어도 상처가 아물었다고 나오던 문제.', '「한길는」처럼 조사가 틀리던 문제.', '캐릭터 비교에서 체력 막대가 모두 꽉 차 보이던 문제.', '최홍림이 거울에 쓰러지면 익배가 대신 찔리던 문제.', '폰에서 MVP 이름이 잘리던 문제.'] } },
  { v: 'V7.4', d: '2026.12.23', c: {
    bal: ['팀전에서도 정지에 걸리면 자기 차례를 꼭 한 번 놓쳐요.', '재원: 콜파머 슛 피해 증가, 슈슈슉 드리블 피해 감소.', '중민·코윤 조금 약화, 2급 이하 밸런스.'],
    sys: ['맞춤 AI: 컴퓨터가 캐릭터마다 다른 작전으로 싸워요.', '중민 기술 이름 변경: 쿨링 브레이크, 리프팅.'],
    art: ['은우 계엄령: 국회의사당이 솟아올라요.', '코윤 탄핵: 판사봉이 탕, 탕, 탕!'],
    fix: ['규언 AURA가 떨어져도 오른 것처럼 나오던 문제.', '끝난 효과와 지난 주력이 보이던 문제.', '작은 폰에서 글이 잘리던 문제.'] } },
  { v: 'V7.3', d: '2026.12.23', h: '중민 공개', c: {
    con: ['중민(4급) 공개: 어시스트와 회복으로 팀을 돕는 축구부 서포터.'],
    bal: ['1급 이하 등급·캐릭터 밸런스.'],
    fix: ['방어 무시 공격이 방어력이 마이너스인 상대에게 약하던 문제.', '기술 도중 결과로를 누르면 물건이나 자세가 이상하던 문제.', '결과 화면에서 근육통과 거울 피해가 빠지던 문제.'] } },
  { v: 'V7.2', d: '2026.12.22', h: '새 몸, 새 동작', c: {
    art: ['모든 캐릭터의 3D 모델과 동작을 새로 만들었어요.', '캐릭터마다 자세, 걸음, 승리 포즈가 달라요.', '맞은 방향과 세기에 따라 다르게 휘청여요.'],
    opt: ['캐릭터를 그리는 횟수를 절반 넘게 줄였어요.'],
    fix: ['왼손 공격이 가만히 서 있는 자세로 나오던 문제.'] } },
  { v: 'V7.1', d: '2026.12.22', c: {
    bal: ['자연회복은 쉬고 나면 4턴 못 써요.', '규언 AURA +무한 강화, 코윤 약화.', '조바오 드럼통 폭탄은 은우의 방어력을 못 뚫고, 최홍림의 공격은 방어력을 40% 무시해요.', '1급 이하 등급·캐릭터 밸런스.'],
    opt: ['최적화 모드: 그리는 양과 조명을 줄였어요.'],
    fix: ['두뇌 가속에 읽힌 기술이 바로 다시 나오던 문제.', '결과로를 누르면 캐릭터가 공중에 뜨거나 다음 판이 멈추던 문제.', '컴퓨터가 기술을 낭비하던 문제.'] } },
  { v: 'V7', d: '2026.12.20', h: '대청소', c: {
    bal: ['예성 여드름 폭탄은 사춘기 대폭발 중에만.', '규언 리프팅은 0개 또는 5개, AURA +무한은 500부터.', '코윤 탄핵 확률 감소, 1급 이하 밸런스.'],
    sys: ['도감과 캐릭터 선택창을 강한 순서로.', '업적은 대전 1인에서만.'],
    opt: ['안 쓰는 코드를 지우고 전투 계산을 약 20% 빠르게.', '최적화 모드를 더 가볍게.'],
    fix: ['점프 어퍼컷과 우유 원샷이 쉬는 턴을 같이 쓰던 문제.', '고함과 따라 하기가 블록슛과 거울을 무시하던 문제.', '동료가 쓰러지면 특급이 연달아 움직이던 문제.'] } },
  { v: 'V6.4', d: '2026.12.20', c: {
    con: ['예성 여드름 폭탄, 재원 세리머니, 자홈 중독성 추가.'],
    bal: ['특급 피해 크게 증가.', '1급 이하 공격력·방어력 증가 감소.', '2급 이하 정지 확률 감소, 그 기술 피해 증가.'],
    sys: ['도감 설명을 짧고 쉽게.'],
    art: ['규언 AURA +무한: 블랙홀과 회오리.'] } },
  { v: 'V6.3', d: '2026.12.19', c: {
    con: ['대전 2인(친구와) 추가.'],
    bal: ['밸런스는 공개 캐릭터끼리만 맞춰요.'],
    sys: ['결과와 기록에 어떤 모드인지 표시.'],
    fix: ['전투 글씨가 화면 가장자리에서 잘리던 문제.', '저장 기록이 망가지면 화면이 멈추던 문제.'] } },
  { v: 'V6.2', d: '2026.12.18', h: '은우 공개', c: {
    con: ['은우(4급) 공개.'],
    bal: ['코윤과 은우가 1대1이면 둘 다 극단주의자가 돼요.', '은우 우익: 체력 50% 이하에서 방어력 증가.', '코윤 피해 증가, 규언 피해 감소, 2급 이하 밸런스.'],
    art: ['재원 신남: 빙글빙글 돌며 점프.'] } },
  { v: 'V6.1', d: '2026.12.18', c: {
    con: ['미출시 캐릭터 은우, 관현, 중민 추가.'],
    bal: ['쉬는 턴: 정지 기술 4턴, 기본 공격만 기술 3턴, 나머지는 1턴 이상.', '코윤·재원 조정, 등급 밸런스.'],
    sys: ['결과로로 끝낸 판은 연승과 업적에 안 쳐요.'],
    art: ['메뉴와 전투에 음악 추가.'],
    fix: ['대폭발 두 번째 행동에서 쉴 수 없던 문제.'] } },
  { v: 'V6', d: '2026.12.17', h: '호창 공개', c: {
    con: ['호창 공개.'],
    bal: ['등급: 익배 4급, 자홈·조바오 3급.', '모든 캐릭터 피해와 등급별 최대 피해 감소.', '규언 AURA와 재원 신남 다시 조정.'],
    sys: ['전투 화면에 공격력·방어력이 보여요.'],
    art: ['규언 AURA +무한: 공중에 떠서 AURA를 뿜어요.'],
    fix: ['관리자 모드 코드를 넣으면 폰 화면이 밀리던 문제.'] } },
  { v: 'V5.9', d: '2026.12.17', c: {
    bal: ['코윤: 독 삭제, 새 기술 탄핵.', '재원: 콜파머 슛 강화.', '등급·캐릭터 밸런스.'],
    sys: ['코윤 브레인 악셀은 두뇌 가속으로 이름 변경.'],
    art: ['콜파머 슛과 규언 AURA 연출 강화.'] } },
  { v: 'V5.8', d: '2026.12.16', h: '자홈 공개', c: {
    con: ['자홈 공개.'],
    bal: ['안 쓰이거나 너무 센 기술 정리, 등급 밸런스.', '제웅·익배·코윤의 영역전개 잠금.'] } },
  { v: 'V5.7', d: '2026.12.16', h: '코윤 공개', c: {
    con: ['코윤 공개.', '재규가 규언과 재원 두 캐릭터로.', '미출시 캐릭터 자홈 추가.'],
    bal: ['모든 캐릭터 피해 증가, 주력 다시 조정.', '선공의 첫 공격 피해 −40%.'],
    sys: ['게임 속도 1.2배.'] } },
  { v: 'V5.6', d: '2026.12.14', c: {
    bal: ['한길: 방패 확률과 피해 감소.', '영역 공격 피해 +20% 삭제.', '30턴부터 주력이 15씩 차요.', '반전술식 횟수 조정, 야동·조바오·코윤에게도 추가.'] } },
  { v: 'V5.5', d: '2026.12.13', c: {
    bal: ['주력을 줄이고 기술 비용은 35까지로.', '등급 사이 승률 차이 감소.', '거의 안 쓰던 기술 강화.'],
    sys: ['선공 첫 공격 피해 감소, 후공 주력 +20.'] } },
  { v: 'V5.4', d: '2026.12.12', h: '익배 공개', c: {
    con: ['익배 공개.'],
    bal: ['행동마다 돌아오는 주력이 누구나 10.', '특급 피해 약 15% 감소, 등급 차이 정리.'] } },
  { v: 'V5.3', d: '2026.12.12', c: {
    art: ['가장자리가 매끈해지고 색이 또렷해졌어요.'],
    sys: ['난이도는 보통 하나로.'],
    qol: ['영역전개 부적에 대결 승률 표시.'],
    fix: ['영역전개와 가스라이팅 부적의 글자 수정.'] } },
  { v: 'V5.2', d: '2026.12.12', c: {
    bal: ['모든 캐릭터 피해 감소(센 기술일수록 많이).', '크리에이티브 모드: 영역을 더 빨리 다시 펼쳐요.'],
    sys: ['버전 번호 새로 정리.'],
    qol: ['공격 선택창은 내 차례에만 나와요.'],
    art: ['영역 대결 화면 변경.'] } },
  { v: 'V5.1', d: '2026.12.12', old: ['V89'], c: {
    sys: ['영역 대결이 즉시 판정으로. 이긴 영역만 열려요.'],
    bal: ['한길 방패가 특급의 공격도 똑같이 막아요.', '영역은 끝난 뒤 8턴을 기다려야 다시 펼쳐요.'],
    qol: ['미출시 캐릭터는 뒤쪽에 등급 순서로.'],
    fix: ['도감의 틀린 설명 수정.'] } },
  { v: 'V5.0', d: '2026.12.12', h: '개발 환경 이전', old: ['V88'], c: {
    sys: ['개발 환경 이전. 게임 내용은 그대로예요.'] } },
  { v: 'V4.6', d: '2026.12.11', old: ['V87'], c: {
    sys: ['상대가 영역을 펼치면 맞받아치기, 간이영역, 무시 중에 골라요.', '영역 대결이 줄다리기로.'],
    bal: ['호창 3급.', '영역 피해 증가, 특급이 아니면 영역 주력 40.'],
    fix: ['앤드류의 등급이 틀리게 보이던 문제.'] } },
  { v: 'V4.5', d: '2026.12.11', old: ['V86'], c: {
    sys: ['업데이트 화면 추가. 키워드별로 모아 볼 수 있어요.'] } },
  { v: 'V4.4', d: '2026.12.10', old: ['V82', 'V83', 'V84', 'V85'], c: {
    opt: ['프레임마다 하는 일이 약 30% 줄었어요.', '메모리와 용량을 줄였어요.', '기술을 쓸 때 멈칫하던 끊김 감소.'],
    fix: ['관리자 모드를 켜면 폰이 멈추던 문제.', '팀 정보가 깨지면 AI 매칭이 안 열리던 문제.'] } },
  { v: 'V4.3', d: '2026.12.10', old: ['V80', 'V81'], c: {
    con: ['익배가 미출시로.'],
    sys: ['업적을 어려운 8개로 정리, 한길잡기 추가.'],
    bal: ['앤드류 3급.'],
    fix: ['관리자 모드 비밀번호를 틀리면 멈추던 문제.', '폰에서 토너먼트 버튼이 깨지던 문제.'] } },
  { v: 'V4.2', d: '2026.12.09', old: ['V79'], c: {
    bal: ['돌아오는 주력이 등급마다 달라요.', '한길 방패가 막는 확률이 기술마다 달라요.'],
    sys: ['한자는 홈 화면에만.'],
    fix: ['관리자 모드 비밀번호를 틀리면 폰이 멈추던 문제.'] } },
  { v: 'V4.1', d: '2026.12.09', old: ['V78'], c: {
    con: ['코윤이 미출시로.'],
    bal: ['영역전개는 10턴부터.', '수적 열세, 영역전연, 후공 보정 규칙 삭제.'],
    sys: ['영역 대결 화면과 상태 칩 정리.'],
    qol: ['도감 창 크기를 끌어서 바꿔요.'],
    fix: ['콜파머 슛과 드럼통에서 게임이 멈추던 문제.'] } },
  { v: 'V4.0', d: '2026.12.08', h: '관리자 모드와 미출시 탭', old: ['V77'], c: {
    con: ['새 캐릭터 코윤, 재규.'],
    sys: ['관리자 모드와 미출시 탭 추가.', '도감을 새로 썼어요.'],
    bal: ['특급 주력 +30, 방어력은 최대 90%.', '익배가 최홍림을 불러요.'] } },
  { v: 'V3.4', d: '2026.11.30', old: ['V71', 'V72'], c: {
    bal: ['모든 캐릭터의 등급 확정.', '특급 강화, 한길은 더 강화.'],
    fix: ['팀전에서 야동의 여장이 너무 빨리 쌓이던 문제.'] } },
  { v: 'V3.3', d: '2026.11.28', old: ['V69', 'V70'], c: {
    bal: ['잘 안 쓰던 기술 강화, 한길 기술 강화.', '2~4급 실력 차이 감소.'],
    art: ['특급은 전투 중에 오라를 둘러요.'] } },
  { v: 'V3.2', d: '2026.11.28', old: ['V68'], c: {
    bal: ['한길의 공격은 막거나 피할 수 없어요.', '영역 피해 약 50% 증가, 영역 효과 변경.'] } },
  { v: 'V3.1', d: '2026.11.28', old: ['V67'], c: {
    con: ['캐릭터 한 명 삭제.'],
    fix: ['극단적인 능력의 야동·제웅 설명과 효과 수정.'] } },
  { v: 'V3.0', d: '2026.11.27', h: '등급·체력·영역 재설계', old: ['V66'], c: {
    bal: ['등급과 체력을 새로: 특급 1500, 1급 1250, 나머지 1000.', '야동과 제웅의 능력을 새로 만들었어요.', '영역전개, 간이영역, 영역 대결 규칙 변경.'],
    con: ['오줌받아라, 광대지옥 무대 추가.'],
    art: ['야동은 여장 단계마다 모습이 바뀌어요.'] } },
  { v: 'V2.8', d: '2026.11.27', old: ['V65'], c: {
    bal: ['영역전개는 20턴부터 4턴 동안.'],
    art: ['영역전개 연출 강화, 카메라가 부드러워졌어요.'] } },
  { v: 'V2.7', d: '2026.11.26', old: ['V60', 'V61', 'V62', 'V63', 'V64'], c: {
    opt: ['최적화 모드와 최적화 무대 추가.', '프레임 제한 삭제.'],
    sys: ['팀전에서 체력이 적은 적을 자주 노려요.'],
    fix: ['최적화 모드에서 기술 이름과 피해 숫자가 안 보이던 문제.', '나무가 홈 화면의 캐릭터를 가리던 문제.'] } },
  { v: 'V2.6', d: '2026.11.25', old: ['V58', 'V59'], c: {
    bal: ['같은 등급끼리 한쪽만 이기던 대진 감소.'],
    sys: ['저장한 경기에 버전 표시.'],
    qol: ['팀전에서 노릴 상대를 자동으로 골라요.'],
    fix: ['넉백 뒤 캐릭터가 굳어 있던 문제.'] } },
  { v: 'V2.5', d: '2026.11.24', old: ['V55', 'V56', 'V57'], c: {
    bal: ['홍찬의 거울이 팀원도 지켜 줘요.', '조바오 탱커는 체력이 절반 넘을 때만.', '낮은 등급이 높은 등급을 이기던 대진 수정.'],
    fix: ['도감과 상태 칩의 틀린 숫자 수정.'] } },
  { v: 'V2.4', d: '2026.11.22', old: ['V52', 'V53', 'V54'], c: {
    sys: ['결과 화면에 기록판과 MVP, 업적 추가.'],
    qol: ['부적을 길게 누르면 기술 설명이 나와요.'],
    opt: ['1000판을 돌려도 화면이 안 멈춰요.'],
    fix: ['날아가던 캐릭터가 끌려가던 문제.'] } },
  { v: 'V2.3', d: '2026.11.21', old: ['V50', 'V51'], c: {
    bal: ['특급 피해 약 5% 증가.'],
    art: ['움직임이 자연스러워지고 캐릭터마다 버릇이 생겼어요.'],
    fix: ['전투 불능 연출이 안 나오던 문제.'] } },
  { v: 'V2.2', d: '2026.11.11', old: ['V49'], c: {
    bal: ['홍림 새 패시브 미세한 틈새.', '예성 사춘기 대폭발은 주력을 절반만 써요.'] } },
  { v: 'V2.1', d: '2026.11.10', old: ['V48'], c: {
    sys: ['공격이 평타와 능력1~4로 나뉘었어요.'],
    bal: ['등급마다 기술 피해의 최대치 추가.', '크리티컬은 2.5배에 방어력 무시.'] } },
  { v: 'V2.0', d: '2026.11.10', h: '연출 대개편', old: ['V47'], c: {
    art: ['애니메이션을 더 멋지고 섬세하게.'],
    sys: ['UI를 새롭게.'],
    bal: ['밸런스 수정.'] } },
  { v: 'V1.4', d: '2026.11.07', old: ['V46'], c: {
    bal: ['특급 피해 증가, 영역 주력 감소.', '조바오: 때리면 회복해요.'],
    fix: ['오류 수정.'] } },
  { v: 'V1.3', d: '2026.11.04', old: ['V45'], c: {
    sys: ['메인 화면에 버전 표시.', '게임을 아티팩트로 바로 열어요.'] } },
  { v: 'V1.2', old: ['V44'], c: {
    sys: ['화면 위에 버전 표시.'],
    bal: ['조바오를 탱커에 맞게 조정.'] } },
  { v: 'V1.1', old: ['V43'], c: {
    bal: ['캐릭터마다 주력량이 달라요.', '등급마다 피해 제한 추가.', '복잡한 능력을 간단하게, 새 패시브 여러 개 추가.', '조바오가 탱커가 됐어요.'],
    sys: ['팀전에서 공격을 여러 명에게 나눠요.'],
    qol: ['도감 설명을 쉽게.'] } },
  { v: 'V1.0', h: '3대3 팀전', old: ['V35'], c: {
    sys: ['최대 3대3까지 싸워요.'],
    con: ['새 캐릭터 호창, 앤드류, 홍찬, 채호.'],
    bal: ['야동의 컨셉 변경.'] } },
  { v: '베타 0.8', old: ['V34'], c: {
    sys: ['특급, 1급~4급 등급 표시.'],
    qol: ['전투 속도를 조금 느리게.'] } },
  { v: '베타 0.7', old: ['V32', 'V33'], c: {
    bal: ['예성은 사춘기 대폭발 동안 주력 무제한.'],
    sys: ['공격·방어 증가를 칩 하나로 표시.'] } },
  { v: '베타 0.6', old: ['V31'], c: {
    bal: ['특급을 뺀 캐릭터의 피해 감소, 익배 강화.'] } },
  { v: '베타 0.5', old: ['V29', 'V30'], c: {
    con: ['익배의 영역전개 밤샘 피시방.'],
    bal: ['익배의 기술을 새로 만들고 가스라이팅 추가.'] } },
  { v: '베타 0.4', h: '장애대전 3D', c: {
    con: ['친구 컨셉으로 변경, 캐릭터 11명.'],
    sys: ['메뉴를 대전, AI 매칭, 토너먼트, 도감으로 정리.'],
    bal: ['체력은 1500, 1250, 1000 세 가지로, 수치는 5의 배수로.'] } },
  { v: '베타 0.3', h: '주술대전 3D', c: {
    art: ['게임이 3D가 되고 소리가 생겼어요.'],
    sys: ['커스텀 대전, 토너먼트, 실험실, 도감, 다시 보기 추가.', '기록, 명장면, 승률표, 캐릭터 비교 추가.'],
    con: ['새 무대 추가.'] } },
  { v: '베타 0.2', h: '주술 대전 · 2D', c: {
    con: ['캐릭터 8명, 무대 4곳.'],
    sys: ['난이도 선택 추가.'] } },
  { v: '베타 0.1', h: '최강 vs 저주의 왕 · 2D', c: {
    con: ['두 캐릭터가 싸우는 시뮬레이터로 시작했어요.'],
    sys: ['1000판 돌리기, 이름 바꾸기, 배속, 전투 기록.'],
    bal: ['두 캐릭터의 승률을 약 49:51로 맞췄어요.'] } },
];
// the home menu's line: the newest version
$('updSub').textContent = UPDATES[0].v + ' · 버전별로 바뀐 점'; // (V5.2) one short line (the keywords are on the screen itself)
let updKind = null; // the keyword picked to filter by (null: every version)
const updDay = d => { const [y, m, dd] = d.split('.').map(Number); return new Date(y, m - 1, dd); };
const updIcon = {}; // (V8.2) each keyword's icon is read from its text once, then copied (some 160 chips)
const updChip = (k, tag) => {
  const c = el(tag || 'span', 'ukc k-' + k, UPD_KINDS[k].k);
  if (!updIcon[k]) { const t = el('div'); t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + UPD_KINDS[k].i + '"/></svg>'; updIcon[k] = t.firstChild; }
  c.prepend(updIcon[k].cloneNode(true));
  return c;
};
// (V89) an update line: an unreleased fighter's name shows only in 관리자 모드 (CSS swaps it for ??? otherwise)
const UPD_UN = new RegExp('(' + UNRELEASED.flatMap(id => [FX[id].name, shortOf(id)]).filter((x, i, a) => x && a.indexOf(x) === i).sort((a, b) => b.length - a.length).join('|') + ')');
function updLine(line) {
  const li = el('li');
  line.split(UPD_UN).forEach((part, i) => {
    if (!(i % 2)) { if (part) li.append(part); return; }
    const s = el('span', 'un'); s.append(el('span', 'un-n', part), el('span', 'un-m', '???')); li.append(s);
  });
  return li;
}
// the timeline's groups: a month for a dated version, then the versions no record dates, then the steps before
const isBeta = u => u.v.startsWith('베타'), isMajor = u => /^V\d+(\.0)?$/.test(u.v);
const updGroup = u => u.d ? u.d.slice(0, 7) : isBeta(u) ? 'beta' : 'none';
const UPD_GROUP = { none: '날짜 기록 없음', beta: '베타' };
// (V5.2) an old V-number (saved games, replays) by its new name: V87 → V4.6; the old decimals went to the next whole number (V43.1 → V44 …)
const UPD_OLD = (() => {
  const m = {}; for (const u of UPDATES) for (const o of u.old || []) m[o] = u.v;
  const dec = { 'V43.1': 'V44', 'V43.2': 'V45', 'V50.1': 'V51', 'V50.2': 'V52', 'V50.3': 'V53', 'V50.4': 'V54', 'V50.5': 'V55', 'V56.1': 'V57', 'V58.1': 'V59', 'V58.2': 'V60', 'V66.1': 'V66' };
  for (const [o, w] of Object.entries(dec)) if (m[w]) m[o] = m[w];
  return m;
})();
const verName = v => UPD_OLD[v] || v;
// again: a keyword was tapped (the shown cards come in again); without it the screen was just opened
function renderUpd(again) {
  const keys = $('uKeys'), list = $('uList');
  if (!list.childElementCount) { // built once: the data never changes while the page is open
    // the numbers on top: how many versions, how many changes, the newest day
    const lines = UPDATES.reduce((a, u) => a + Object.values(u.c).reduce((b, l) => b + l.length, 0), 0);
    for (const [n, unit, label] of [[UPDATES.length, '개', '버전'], [lines, '개', '바뀐 점'], [UPDATES[0].d.slice(5), '', '최근 업데이트']]) {
      const c = el('div', 'upd-stat'), b = el('b', '', String(n)); if (unit) b.append(el('small', '', unit)); c.append(b, el('span', '', label)); $('uStats').append(c);
    }
    for (const k of Object.keys(UPD_KINDS)) {
      const b = updChip(k, 'button'); b.type = 'button'; b.dataset.k = k;
      b.append(el('small', '', String(UPDATES.filter(u => u.c[k]).length)));
      b.addEventListener('click', () => { updKind = updKind === k ? null : k; renderUpd(true); });
      keys.append(b);
    }
    // each version is a seal with its day (or the step's name), then what changed under each of its keywords
    let grp = null;
    UPDATES.forEach((u, i) => {
      const g = updGroup(u);
      if (!grp || grp.dataset.g !== g) {
        grp = el('section', 'upd-mon'); grp.dataset.g = g;
        const h = el('h3', 'upd-mh', UPD_GROUP[g] || +g.slice(0, 4) + '년 ' + +g.slice(5) + '월'); h.append(el('small'));
        grp.append(h, el('ol', 'upd-list')); list.append(grp);
      }
      const ks = Object.keys(u.c), li = el('li', 'upd k-' + ks[0] + (i ? '' : ' top') + (isMajor(u) ? ' major' : '') + (isBeta(u) ? ' beta' : '')); li.dataset.k = ks.join(' ');
      const meta = el('div', 'upd-meta');
      if (u.d) { const t = el('time', 'upd-d', u.d + ' (' + '일월화수목금토'[updDay(u.d).getDay()] + ')'); t.dateTime = u.d.replace(/\./g, '-'); meta.append(t); }
      if (u.h) meta.append(el('span', 'upd-t', u.h));
      if (!i) meta.append(el('span', 'upd-new', '최신'));
      const h = el('div', 'upd-h'); h.append(el('h4', 'upd-v seal', u.v)); if (meta.childElementCount) h.append(meta);
      li.append(h);
      for (const k of ks) {
        const box = el('div', 'upd-g k-' + k), ul = el('ul', 'upd-n'); box.dataset.k = k;
        for (const line of u.c[k]) ul.append(updLine(line));
        box.append(updChip(k), ul); li.append(box);
      }
      grp.lastChild.append(li);
    });
  }
  keys.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === updKind)));
  let shown = 0; const far = []; // (V8.2) the cards further down that have to be laid out: all of them when the screen opens, those with something back in view after a keyword
  for (const grp of list.children) { // a group with nothing shown hides, and its count is what is shown
    let n = 0; if (!again && shown > 1) far.push(grp);
    for (const li of grp.lastChild.children) {
      const on = !updKind || li.dataset.k.split(' ').includes(updKind); let lay = !again || li.hidden; li.hidden = !on;
      if (!on) continue;
      for (const box of li.querySelectorAll('.upd-g')) { const off = !!updKind && box.dataset.k !== updKind; if (box.hidden && !off) lay = true; box.hidden = off; } // only the picked kind's changes
      if (lay && shown + n > 1) far.push(li);
      li.style.setProperty('--i', Math.min(shown + n++, 8));
    }
    grp.hidden = !n; grp.firstChild.lastChild.textContent = n + '번'; shown += n;
  }
  layLater(far, 4);
  list.classList.toggle('re', !!again); list.classList.toggle('b'); // (V8.2) the same entrance under two names in turn: another name starts it afresh by itself (it took a style pass of its own)
  $('uDesc').textContent = updKind ? UPD_KINDS[updKind].d + ' · ' + shown + '개' : '키워드를 누르면 그 종류의 업데이트만 모아 봐요.';
}
