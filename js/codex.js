'use strict';
/* ---------- 캐릭터 도감: the text, with every {{number}} read from the engine itself, so text and rules never drift ----------
   d(move) damage range · c(move) cost · six(n) cost under 크리에이티브 모드 · t(key) a TUNE value · p(key) a TUNE share in %
   r(key) a TUNE range · ch(id, key) a CHAR value · sk(kind, key) a SHIKI value
   (V6.4, the user: short, easy, the same pattern everywhere) the grey line holds every number: slot · 주력 · 피해 · effect · wait;
   the sentence under it says in plain words what it does, in one or two lines */
const CODEX_T = `      <article class="fighter-card" id="card-gojo" aria-labelledby="codexName-gojo">
        <p class="eyebrow">마크왕</p>
        <h3 id="codexName-gojo">한길</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>최강</b><span class="ab-meta">못 막고 못 피함 · 적의 공격력 증가만큼 공격력 +</span></div><p>한길의 공격은 막거나 피할 수 없어요(방어력은 적용돼요). 적 가운데 공격력 증가가 가장 큰 만큼 한길의 공격력도 올라요.</p></li>
          <li><div class="ab-head"><b>방패</b><span class="ab-meta">막기 {{BLOCK_BY_SLOT.map(x => round(x * 100)).join('/')}}% · 못 막으면 방어력 +{{100 - p('infinityGuard')}}%</span></div><p>공격을 막아 피해를 0으로 만들어요. 막을 확률은 상대 기술 칸(평타/능력1~4)마다 달라요. 영역의 공격은 못 막아요.</p></li>
          <li><div class="ab-head"><b>크리에이티브 모드</b><span class="ab-meta">주력 −{{100 - p('sixEyesRate')}}% · 방어력 +{{p('sixEyesCut')}}% · 영역 다시 펼치기 {{t('sixEyesDomCd')}}턴 · 체력 {{t('eyesLostAt')}} 이하면 꺼짐</span></div><p>재료가 무한이라 주력이 덜 들고 더 단단해요. 체력이 {{t('eyesLostAt')}} 이하가 되면 꺼져요.</p></li>
          <li><div class="ab-head"><b>허둥지둥</b><span class="ab-meta">기술에 맞으면 {{p('gojoBurn')}}% · 다음 행동 기본 공격만</span></div><p>한길의 기술에 맞은 상대는 허둥대서 다음에 기본 공격만 해요. 대도에게는 안 통해요.</p></li>
        </ul>
        <h4>영역전개</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>「모루 지옥」</b><span class="ab-meta">주력 {{t('domCost')}} (크리에이티브 {{six(t('domCost'))}}) · 피해 {{dr('voidDmg')}} · 적 정지 (최대 {{t('voidStun')}}턴)</span></div><p>모루가 쏟아져 적 모두를 깔아뭉개요. 영역이 열린 동안 맞은 적은 아무것도 못 해요. 팀전에서는 적 팀의 차례 {{t('voidStun')}}번까지예요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>곡괭이질</b><span class="ab-meta">평타 · 피해 {{d('strike')}}</span></div><p>곡괭이로 캐듯이 때려요.</p></li>
          <li><div class="ab-head"><b>용암 양동이</b><span class="ab-meta">능력1 · 주력 {{c('blue')}} (크리에이티브 {{six(c('blue'))}}) · 피해 {{d('blue')}} · {{t('minCd')}}턴 쉼</span></div><p>상대 발밑에 용암을 쏟아요.</p></li>
          <li><div class="ab-head"><b>피스톤 펀치</b><span class="ab-meta">능력2 · 주력 {{c('red')}} (크리에이티브 {{six(c('red'))}}) · 피해 {{d('red')}} · {{t('minCd')}}턴 쉼</span></div><p>블록에서 피스톤이 튀어나와 밀어 날려요.</p></li>
          <li><div class="ab-head"><b>다이아 검</b><span class="ab-meta">능력3 · 주력 {{c('purple')}} (크리에이티브 {{six(c('purple'))}}) · 피해 {{d('purple')}} · {{t('purpleCd')}}턴 쉼</span></div><p>강력한 한 방. 폭탄 블록과 쉬는 턴을 같이 써요.</p></li>
          <li><div class="ab-head"><b>폭탄 블록</b><span class="ab-meta">능력4 · 주력 {{c('selfPurple')}} (크리에이티브 {{six(c('selfPurple'))}}) · 피해 {{d('selfPurple')}} · 자기 피해 {{p('selfHitChance')}}% · {{t('purpleCd')}}턴 쉼</span></div><p>코앞에서 터뜨려요. {{p('selfHitChance')}}% 확률로 한길도 준 피해의 절반을 입어요.</p></li>
          <li><div class="ab-head"><b>황금 사과</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} (크리에이티브 {{six(RCT_COST)}}) · 회복 {{r('rctHeal')}} · 한 판에 {{ch('gojo', 'rctMax')}}번</span></div><p>황금 사과를 먹고 체력을 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-yuta" aria-labelledby="codexName-yuta">
        <p class="eyebrow">163</p>
        <h3 id="codexName-yuta">홍림</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>우유 원샷</b><span class="ab-meta">{{t('rikaFrom') + 1}}턴부터 · {{t('rikaTurns')}}턴 · 공격력 +{{round((TUNE.rikaDmg - 1) * 100)}}% · 방어력 +{{p('rikaDef')}}% · 끝나고 {{t('rikaCd')}}턴 뒤 다시</span></div><p>우유를 원샷하고 거인이 돼요. 거인일 때는 주력이 더 차고(마실 때 +{{t('rikaCe')}}, 기본 공격마다 +{{t('rikaStrikeCe')}}), 163의 분노를 쓸 수 있어요.</p></li>
          <li><div class="ab-head"><b>미세한 틈새</b><span class="ab-meta">{{TUNE.gapAt[0]}}턴 {{round(TUNE.gapP[0] * 100)}}% · {{TUNE.gapAt[1]}}턴 {{round(TUNE.gapP[1] * 100)}}% · {{TUNE.gapAt[2]}}턴 {{round(TUNE.gapP[2] * 100)}}%</span></div><p>싸움이 길어질수록 홍림의 공격이 상대의 방어력·방패·회피를 모두 무시할 확률이 올라요.</p></li>
          <li><div class="ab-head"><b>큰 놈 사냥</b><span class="ab-meta">거인이 아닐 때 · 추가타 {{d('angying')}}</span></div><p>공격한 뒤 “앙잉..” 하며 같은 상대를 한 번 더 때려요.</p></li>
        </ul>
        <h4>영역전개</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>「소인국」</b><span class="ab-meta">주력 {{t('domCost')}} · {{t('swordHits')}}번 × {{dr('swordDmg')}} · 홍림 공격력 +{{p('swordSelfAtk')}}% · 방어력 +{{p('swordSelfDef')}}%</span></div><p>작아진 적 모두를 밟아요. 열린 동안 홍림 혼자 거대해져요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>정강이 차기</b><span class="ab-meta">평타 · 피해 {{d('slash')}}</span></div><p>키가 닿는 곳을 노려요.</p></li>
          <li><div class="ab-head"><b>「내려다보지 마」</b><span class="ab-meta">능력1 · 주력 {{c('speech')}} · 피해 {{d('speech')}} · 고함 {{p('speechBind')}}% {{t('speechTurns')}}턴 · {{t('speechCd')}}턴 쉼</span></div><p>고함을 질러요. 걸린 상대는 그동안 기본 공격과 반전술식만 써요.</p></li>
          <li><div class="ab-head"><b>점프 어퍼컷</b><span class="ab-meta">능력2 · 주력 {{c('rika')}} · 피해 {{d('rika')}} · {{t('minCd')}}턴 쉼</span></div><p>용수철처럼 뛰어올라 턱을 쳐요.</p></li>
          <li><div class="ab-head"><b>163의 분노</b><span class="ab-meta">능력3 · 거인 전용 · 주력 {{c('beam')}} · 피해 {{d('beam')}} · {{t('beamCd')}}턴 쉼</span></div><p>거인이 된 채로 땅을 내려밟아요.</p></li>
          <li><div class="ab-head"><b>따라 하기</b><span class="ab-meta">능력4 · 주력 {{c('copy')}} · {{t('copyMult')}}배 (최대 {{t('copyMax')}}) · {{t('minCd')}}턴 쉼</span></div><p>상대가 방금 쓴 기술을 더 세게 따라 해요.</p></li>
          <li><div class="ab-head"><b>우유 한 잔</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('yutaHeal')}} · 한 판에 {{ch('yuta', 'rctMax')}}번</span></div><p>자신이나 가장 다친 아군을 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-nanami" aria-labelledby="codexName-nanami">
        <p class="eyebrow">여장괴물</p>
        <h3 id="codexName-nanami">야동</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>여장</b><span class="ab-meta">{{t('dressEvery')}}턴마다 1단계 (최대 {{t('dressMax')}}) · 단계마다 공격력 +{{p('dressAtk')}}% · 방어력 +{{p('dressDef')}}%</span></div><p>점점 여장괴물로 변해요(팀전에서는 2:2 {{t('dressEvery') * 2}}턴, 3:3 {{t('dressEvery') * 3}}턴마다). {{t('monsterAt')}}단계부터 여장괴물 강림을 쓰고, {{t('dressMax')}}단계에서는 자기 턴마다 체력 +{{t('dressHeal')}}.</p></li>
          <li><div class="ab-head"><b>치명적인 매력</b><span class="ab-meta">크리티컬 {{p('nanamiBf')}}% (보통 {{p('bfBase')}}%)</span></div><p>립스틱 바르기가 크리티컬로 잘 터져요.</p></li>
        </ul>
        <h4>영역전개</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>「오줌받아라」</b><span class="ab-meta">주력 {{t('domCost')}} · 피해 {{dr('toiletDmg')}} · 젖음 겹마다 공격력 −{{p('peeAtk')}}% · 방어력 −{{p('peeDef')}}% (최대 {{t('peeMax')}}겹)</span></div><p>적 모두에게 오줌이 쏟아져요. 열린 동안 야동이 때릴 때마다 한 겹씩 젖고, 젖은 상대는 회복하지 못해요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>립스틱 바르기</b><span class="ab-meta">평타 · 피해 {{d('blunt')}}</span></div><p>립스틱을 바른 손으로 뺨을 쳐요.</p></li>
          <li><div class="ab-head"><b>하이힐 찍기</b><span class="ab-meta">능력1 · 주력 {{c('heel')}} · 피해 {{d('heel')}} · 정지 {{p('heelStun')}}% · {{t('stopCd')}}턴 쉼</span></div><p>하이힐 굽으로 발등을 찍어요.</p></li>
          <li><div class="ab-head"><b>뽀뽀 세례</b><span class="ab-meta">능력2 · 주력 {{c('kiss')}} · 피해 {{d('kiss')}} · 흡수 {{p('kissDrain')}}% · {{t('kissCd')}}턴 쉼</span></div><p>뽀뽀를 퍼붓고, 준 피해만큼 조금 회복해요.</p></li>
          <li><div class="ab-head"><b>드레스 회오리</b><span class="ab-meta">능력3 · 주력 {{c('twirl')}} · 적 모두 {{d('twirl')}} · 정지 {{p('twirlStun')}}% · {{t('twirlCd')}}턴 쉼</span></div><p>빙글빙글 돌아 적 모두를 휘감아요.</p></li>
          <li><div class="ab-head"><b>여장괴물 강림</b><span class="ab-meta">능력4 · 여장 {{t('monsterAt')}}단계부터 · 주력 {{c('monster')}} · 피해 {{d('monster')}} · 방어력 무시 · {{t('monsterCd')}}턴 쉼</span></div><p>여장괴물이 되어 덮쳐요.</p></li>
          <li><div class="ab-head"><b>화장 고치기</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('rctHeal')}} · 한 판에 {{ch('nanami', 'rctMax')}}번</span></div><p>무너진 화장을 고치며 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-nobara" aria-labelledby="codexName-nobara">
        <p class="eyebrow">뾰족 광대</p>
        <h3 id="codexName-nobara">제웅</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>뾰족한 광대</b><span class="ab-meta">때린 상대가 준 피해의 {{p('thorns')}}%를 입음</span></div><p>제웅 한 명을 노려 때리면 때린 쪽도 다쳐요(광역기는 빼고). 이걸로는 쓰러지지 않아요.</p></li>
          <li><div class="ab-head"><b>단단한 광대</b><span class="ab-meta">방어력 +{{p('nobaraArmor')}}% · 한 판에 1번 체력 {{t('gutsHp')}}으로 버팀 · 주력 +{{t('gutsCe')}}</span></div><p>쓰러질 만큼 맞아도 한 번은 버텨요.</p></li>
        </ul>
        <h4>영역전개 <small>(잠금)</small></h4>
        <p>지금은 잠겨 있어서 쓸 수 없어요.</p>
        <ul class="abil">
          <li><div class="ab-head"><b>「광대지옥」</b><span class="ab-meta">잠금 · 주력 {{t('domCostLow')}} · {{t('hellHits')}}번 × {{dr('hellDmg')}} · 반사 {{p('hellBack')}}%</span></div><p>광대뼈들이 솟아 적 모두를 찔러요. 열린 동안 적은 때릴 때마다 조금씩 다쳐요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>광대 박치기</b><span class="ab-meta">평타 · 피해 {{d('butt')}}</span></div><p>뾰족한 광대뼈로 들이받아요.</p></li>
          <li><div class="ab-head"><b>뾰족 광대 찌르기</b><span class="ab-meta">능력1 · 주력 {{c('poke')}} · 피해 {{d('poke')}} · 방어력 무시 · {{t('minCd')}}턴 쉼</span></div><p>바늘 같은 광대로 찔러요.</p></li>
          <li><div class="ab-head"><b>광대 드릴</b><span class="ab-meta">능력2 · 주력 {{c('drill')}} · 피해 {{d('drill')}} · 상대 방어력 −{{p('drillCut')}}% {{t('drillTurns')}}턴 · {{t('minCd')}}턴 쉼</span></div><p>드릴처럼 돌아가는 광대로 파고들어요.</p></li>
          <li><div class="ab-head"><b>광대 승천</b><span class="ab-meta">능력3 · 주력 {{c('rise')}} · 피해 {{d('rise')}} · 정지 {{p('riseStun')}}% · {{t('stopCd')}}턴 쉼</span></div><p>부푼 광대로 날아올라 올려쳐요.</p></li>
          <li><div class="ab-head"><b>광대 미사일</b><span class="ab-meta">능력4 · 주력 {{c('missile')}} · 피해 {{d('missile')}} · {{t('missileCd')}}턴 쉼</span></div><p>광대들을 미사일처럼 쏟아부어요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-toji" aria-labelledby="codexName-toji">
        <p class="eyebrow">대도둑</p>
        <h3 id="codexName-toji">대도</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>도둑 체질</b><span class="ab-meta">주력 없음 · 회피 {{p('hrEvade')}}% · 기본 공격만에 안 걸림</span></div><p>주력이 없어서 반전술식·영역·크리티컬은 없고, 기술은 쉬는 턴으로 써요. 한길의 공격, 영역을 펼친 쪽의 공격<span class="ur">, 수능 한 방</span>은 못 피해요.</p></li>
          <li><div class="ab-head"><b>훔친 간식</b><span class="ab-meta">준 피해의 {{p('tojiDrain')}}% 회복</span></div><p>때릴 때마다 간식을 털어 먹어요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>돌진</b><span class="ab-meta">평타 · 피해 {{d('fist')}}</span></div><p>순식간에 달려들어 들이받아요.</p></li>
          <li><div class="ab-head"><b>돈 훔치기</b><span class="ab-meta">능력1 · 피해 {{d('soul')}} · 방패·방어력 뚫음 · {{t('soulCd')}}턴 쉼</span></div><p>스치듯 지나가며 주머니를 털어요.</p></li>
          <li><div class="ab-head"><b>이어폰 훔치기</b><span class="ab-meta">능력2 · 피해 {{d('spear')}} · 방어력 뚫음 · 상대 다음 행동 기술 봉인 · {{t('spearCd')}}턴 쉼</span></div><p>이어폰을 빼 가요. 방패까지 훔쳐서 다음 공격도 방패를 뚫어요.</p></li>
          <li><div class="ab-head"><b>학폭 보내기</b><span class="ab-meta">능력3 · 피해 {{d('cloud')}} · 방패·방어력 뚫음 · {{t('cloudCd')}}턴 쉼</span></div><p>일진들을 불러 대신 패 줘요.</p></li>
        </ul>
        <p class="note">훔치기 기술은 쓸 때마다 {{p('toolBreak')}}% 확률로 들통나서 그 판에 다시 못 써요.</p>
      </article>
      <article class="fighter-card" id="card-megumi" aria-labelledby="codexName-megumi">
        <p class="eyebrow">세뇌</p>
        <h3 id="codexName-megumi">익배</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>PC방</b><span class="ab-meta">정지·기본 공격만·고함에 걸리면 · {{t('pcroomTurns')}}턴 · 방어력 +{{p('pcroomCut')}}%</span></div><p>멘탈이 나가면 PC방으로 도망가서 단단해져요(영역의 피해에는 안 통해요).</p></li>
        </ul>
        <h4>영역전개 <small>(잠금)</small></h4>
        <p>지금은 잠겨 있어서 쓸 수 없어요.</p>
        <ul class="abil">
          <li><div class="ab-head"><b>「밤샘 피시방」</b><span class="ab-meta">잠금 · 주력 {{t('domCostLow')}} · {{t('gardenHits')}}번 × {{dr('gardenDmg')}} · 적 주력 {{t('gardenCost')}}배</span></div><p>적 모두에게 키보드와 컵라면이 날아들고, 열린 동안 적의 주력이 더 들어요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>아으</b><span class="ab-meta">평타 · 피해 {{d('mstrike')}}</span></div><p>귀찮다는 듯 손바닥으로 때려요.</p></li>
          <li><div class="ab-head"><b>안궁금해</b><span class="ab-meta">능력1 · 주력 {{c('nocare')}} · 피해 {{d('nocare')}} · {{p('nocareP')}}% 기본 공격만 {{t('nocareBurn')}}번 · {{t('nocareCd')}}턴 쉼</span></div><p>“안궁금해.” 한마디로 상대의 기운을 빼요. 대도에게는 안 통해요.</p></li>
          <li><div class="ab-head"><b>스카ㄱㄱ</b><span class="ab-meta">능력2 · 주력 {{c('pcbang')}} · 피해 {{d('pcbang')}} · 정지 {{p('pcbangP')}}% · {{t('pcbangCd')}}턴 쉼</span></div><p>스터디카페에 가자며 PC방으로 데려가요.</p></li>
          <li><div class="ab-head"><b>가스라이팅</b><span class="ab-meta">능력3 · 주력 {{c('gaslight')}} · 체력 {{t('gaslightAt')}} 이하 · 한 판에 1번 · {{t('gaslightTurns')}}턴</span></div><p>최홍림(체력 {{sk('mahoraga', 'hp')}}, 피해 {{d('mahoraga')}})을 불러 대신 싸우게 해요. 그동안 익배는 쉬고, 익배를 노린 공격은 모두 최홍림이 받아요. 최홍림의 공격은 상대 방어력을 {{p('mahoPierce')}}% 무시해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-panda" aria-labelledby="codexName-panda">
        <p class="eyebrow">비만</p>
        <h3 id="codexName-panda">조바오</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>탱커</b><span class="ab-meta">팀전 · 체력 {{p('tankAt')}}% 넘게 남았을 때 대신 맞음 · 행동 불가에 안 걸림</span></div><p>팀전에서 한 명을 노린 공격은 조바오가 대신 맞아요. 정지·기본 공격만·고함에도 안 걸려요. 스카ㄱㄱ에는 끌려가요(영역의 효과는 받아요).</p></li>
          <li><div class="ab-head"><b>먹방</b><span class="ab-meta">때리면 상대 남은 체력의 {{p('pandaEat')}}% 회복 · 최대 {{t('pandaEatMax')}}</span></div><p>때릴 때마다 먹어 치워 회복해요. 최홍림은 못 먹어요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>드럼통 던지기</b><span class="ab-meta">평타 · 피해 {{d('paw')}}</span></div><p>드럼통을 던져요.</p></li>
          <li><div class="ab-head"><b>드럼통 가두기</b><span class="ab-meta">능력1 · 주력 {{c('belly')}} · 피해 {{d('belly')}} · 정지 {{p('bellyStun')}}% · {{t('bellyCd')}}턴 쉼</span></div><p>드럼통을 씌워 가둬요.</p></li>
          <li><div class="ab-head"><b>폭식 모드</b><span class="ab-meta">능력2 · 주력 {{c('gorilla')}} · {{t('gorillaTurns') + 1}}턴 · 공격력 +{{round((TUNE.gorillaDmg - 1) * 100)}}% · 끝나고 {{t('gorillaCd')}}턴 쉼</span></div><p>다 먹어 치우고 바로 드럼통을 던져요. 그동안 드럼통 폭탄을 쓸 수 있어요.</p></li>
          <li><div class="ab-head"><b>드럼통 폭탄</b><span class="ab-meta">능력3 · 폭식 모드 전용 · 주력 {{c('drum')}} · 피해 {{d('drum')}} · 방어력 무시 · {{t('drumCd')}}턴 쉼</span></div><p>불붙인 드럼통을 터뜨려요. 코윤과 은우의 방어력은 못 뚫어요.</p></li>
          <li><div class="ab-head"><b>치킨 한 마리</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('rctHeal')}} · 한 판에 {{ch('panda', 'rctMax')}}번</span></div><p>치킨을 뼈째 먹고 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-kashimo" aria-labelledby="codexName-kashimo">
        <p class="eyebrow">사춘기</p>
        <h3 id="codexName-kashimo">예성</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>사춘기 대폭발</b><span class="ab-meta">체력 {{p('amberAt')}}% 이하 · 한 판에 1번 · {{t('amberTurns')}}턴 · 한 턴 {{t('amberActs')}}번 · 주력 −{{100 - p('amberRate')}}% · 끝나면 쓰러짐</span></div><p>호르몬이 폭주해요. 체력 +{{t('amberHeal')}}, 행동 불가가 풀리고 걸리지도 않아요. 고름 레이저와 여드름 폭탄을 쓸 수 있어요. 시간이 다 되면 쓰러져요.</p></li>
          <li><div class="ab-head"><b>여드름</b><span class="ab-meta">한 몸에 최대 {{t('chargeMax')}}개</span></div><p>기름 손 펀치·피지 폭풍·고름 레이저에 맞으면 1개, 여드름 폭탄에 맞으면 {{t('pimpleCharge')}}개가 생겨요. 여드름 짜기로 한꺼번에 터뜨려요.</p></li>
          <li><div class="ab-head"><b>예성이 리즈시절</b><span class="ab-meta">자기 턴마다 {{p('lizP')}}% · 그 턴 공격력 +{{round((TUNE.lizMult - 1) * 100)}}%</span></div><p>가끔 리즈시절로 돌아가 세게 때려요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>기름 손 펀치</b><span class="ab-meta">평타 · 피해 {{d('rod')}} · 여드름 +1</span></div><p>번들거리는 손으로 때려요.</p></li>
          <li><div class="ab-head"><b>여드름 짜기</b><span class="ab-meta">능력1 · 주력 {{c('bolt')}} · 피해 {{d('bolt')}} + 여드름당 {{t('boltPer')}} · {{t('boltStunAt')}}개 이상이면 정지 {{p('boltStunP')}}% · {{t('stopCd')}}턴 쉼</span></div><p>상대의 여드름을 모두 짜서 터뜨려요.</p></li>
          <li><div class="ab-head"><b>피지 폭풍</b><span class="ab-meta">능력2 · 주력 {{c('wave')}} · 적 모두 {{d('wave')}} · 여드름 +1 · {{t('waveCd')}}턴 쉼</span></div><p>피지를 폭풍처럼 뿜어 적 모두를 쳐요.</p></li>
          <li><div class="ab-head"><b>고름 레이저</b><span class="ab-meta">능력3 · 대폭발 전용 · 주력 {{c('thunder')}} · 피해 {{d('thunder')}} · 여드름 +1 · {{t('thunderCd')}}턴 쉼</span></div><p>짜낸 고름이 레이저처럼 꿰뚫어요.</p></li>
          <li><div class="ab-head"><b>여드름 폭탄</b><span class="ab-meta">능력4 · 대폭발 전용 · 주력 {{c('pimple')}} · 피해 {{d('pimple')}} · 여드름 +{{t('pimpleCharge')}} · {{t('pimpleCd')}}턴 쉼</span></div><p>얼굴의 여드름을 뭉쳐 던져요. 여드름 짜기와 이어 쓰면 세요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-koyun" aria-labelledby="codexName-koyun">
        <p class="eyebrow">좌파</p>
        <h3 id="codexName-koyun">코윤</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>두뇌 가속</b><span class="ab-meta">적 행동 {{t('brainEvery')}}번마다 충전(팀전은 적 한 명당 {{t('brainEvery')}}번) · 기술 1번 취소 · 카운터 {{d('counter')}}</span></div><p>코윤을 노린 기술을 미리 읽고 없앤 뒤 왼손으로 받아쳐요. 최홍림의 공격도 읽어요. 기본 공격, 한길의 공격, 영역을 펼친 쪽의 공격은 못 읽어요.</p></li>
          <li><div class="ab-head"><b>좌익</b><span class="ab-meta">우파 상대 · 공격력 +{{p('leftAtk')}}% · 방어력 +{{p('leftDef')}}%</span></div><p>우파(한길·홍림·조바오·은우·관현·원자이·용민<span class="ur">·채호·앤드류</span>)와 싸울 때 강해져요. 드럼통 가두기에 안 갇히고, 드럼통 폭탄도 코윤의 방어력을 못 뚫어요.</p></li>
          <li><div class="ab-head"><b>극단주의자</b><span class="ab-meta">은우와 1대1 · 피해 +{{p('extremeAtk')}}% · 방어력 −{{p('extremeDef')}}% · 좌익·우익 꺼짐</span></div><p>은우와 1대1이면 둘 다 극단으로 치달아요.</p></li>
        </ul>
        <h4>영역전개 <small>(잠금)</small></h4>
        <p>지금은 잠겨 있어서 쓸 수 없어요.</p>
        <ul class="abil">
          <li><div class="ab-head"><b>「사회주의」</b><span class="ab-meta">잠금 · 주력 {{t('domCostLow')}} · {{t('socialHits')}}번 × {{dr('socialDmg')}} · 적 공격력·방어력 증가 없앰 · 코윤 방어력 +{{p('socialSelfDef')}}%</span></div><p>“모두 평등!” 열린 동안 적의 공격력·방어력 증가가 사라져요. 코윤만 조금 더 평등해요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>왼손 잽</b><span class="ab-meta">평타 · 피해 {{d('jab')}}</span></div><p>왼손으로 빠르게 잽을 날려요.</p></li>
          <li><div class="ab-head"><b>재산몰수</b><span class="ab-meta">능력1 · 주력 {{c('seize')}} · 피해 {{d('seize')}} · 상대 주력 −{{t('seizeCe')}} (코윤이 가져감) · {{t('minCd')}}턴 쉼</span></div><p>“재산몰수!” 후려치고 주력을 빼앗아요.</p></li>
          <li><div class="ab-head"><b>좌파 드래프트</b><span class="ab-meta">능력2 · 주력 {{c('lefthook')}} · 피해 {{d('lefthook')}} · 방어력 무시 · {{t('hookCd')}}턴 쉼</span></div><p>크게 휘두르는 레프트 훅이에요.</p></li>
          <li><div class="ab-head"><b>탄핵</b><span class="ab-meta">능력3 · 주력 {{c('impeach')}} · 피해 {{d('impeach')}} · {{p('impeachP')}}% 증가 무효 {{t('impeachTurns')}}턴 · {{t('impeachCd')}}턴 쉼</span></div><p>판사봉을 탕, 탕, 탕! 맞은 상대의 공격력·방어력 증가가 잠시 사라져요.</p></li>
          <li><div class="ab-head"><b>해독제</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('rctHeal')}} · 한 판에 {{ch('koyun', 'rctMax')}}번</span></div><p>해독제를 들이켜 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-jaegyu" aria-labelledby="codexName-jaegyu">
        <p class="eyebrow">축구 · 안경</p>
        <h3 id="codexName-jaegyu">규언</h3>
        <p>열정은 넘치는데 실력은 아직이에요. 대신 AURA가 쌓이면 누구보다 무서워져요.</p>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>AURA</b><span class="ab-meta">자기 턴마다 {{p('auraUpP')}}% +0~{{t('auraStep')}} · {{100 - p('auraUpP')}}% −0~{{t('auraDownStep')}} · ±20마다 공격력·방어력 ±{{round(TUNE.auraAtkK * 20000) / 10}}% · {{t('auraInf')}}부터 무한</span></div><p>AURA가 오르내리며 공격력과 방어력이 바뀌어요. 재원의 완벽한 패스를 받으면 +{{t('passAura')}}. <b>{{t('auraInf')}}에 닿으면 AURA +무한</b>: 공격력 +{{round(TUNE.auraInfAtk * 100)}}%, 방어력 +{{p('auraInfDef')}}%. 첫 턴은 깨지지 않고, 그다음부터 자기 턴마다 {{p('auraBreakP')}}% 확률로 깨져서 AURA가 0이 돼요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>리프팅</b><span class="ab-meta">평타 · 피해 {{d('liftG')}} · {{p('liftP')}}% 0개 AURA −{{t('liftLow')}} · {{100 - p('liftP')}}% 5개 AURA +{{t('liftHigh')}}</span></div><p>하나도 못 띄우면 AURA가 깎이고, 다섯 개를 띄우면 올라요.</p></li>
          <li><div class="ab-head"><b>삑사리 패스</b><span class="ab-meta">능력1 · 주력 {{c('passG')}} · 피해 {{d('passG')}} · {{t('minCd')}}턴 쉼</span></div><p>엉뚱하게 찬 공이 튕겨서 맞아요.</p></li>
          <li><div class="ab-head"><b>「어어?」 드리블</b><span class="ab-meta">능력2 · 주력 {{c('dribG')}} · 피해 {{d('dribG')}} · {{p('dribGBurn')}}% 기본 공격만 · {{t('basicOnlyCd')}}턴 쉼</span></div><p>공에 걸려 상대에게 넘어져요.</p></li>
          <li><div class="ab-head"><b>소녀 슛</b><span class="ab-meta">능력3 · 주력 {{c('shootG')}} · 피해 {{d('shootG')}} · {{t('shootGCd')}}턴 쉼</span></div><p>힘없이 데굴데굴 굴러가는 슛이에요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-jaegyuJ" aria-labelledby="codexName-jaegyuJ">
        <p class="eyebrow">축구</p>
        <h3 id="codexName-jaegyuJ">재원</h3>
        <p>그냥 잘해요. 표정 하나 안 바꾸고 공을 다뤄요.</p>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>신남</b><span class="ab-meta">자기 턴마다 {{p('hypeP')}}% · 다음 자기 턴까지 · 공격력 +{{p('hypeAtk')}}% · 방어력 +{{p('hypeDef')}}%</span></div><p>신이 나서 잠깐 강해져요.</p></li>
          <li><div class="ab-head"><b>세리머니</b><span class="ab-meta">공격 뒤 {{p('goalP')}}% · 다음 자기 턴까지 무적</span></div><p>골을 넣고 콜파머 세리머니를 해요. 파랗게 빛나는 동안 어떤 공격에도 다치지 않아요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>리프팅</b><span class="ab-meta">평타 · 피해 {{d('liftJ')}}</span></div><p>공을 계속 띄우다 그대로 차 넣어요.</p></li>
          <li><div class="ab-head"><b>완벽한 패스</b><span class="ab-meta">능력1 · 주력 {{c('passJ')}} · 피해 {{d('passJ')}} · 같은 팀 규언 AURA +{{t('passAura')}} · {{t('minCd')}}턴 쉼</span></div><p>상대를 맞히고, 튕긴 공이 규언에게 가요.</p></li>
          <li><div class="ab-head"><b>슈슈슉 드리블</b><span class="ab-meta">능력2 · 주력 {{c('dribJ')}} · 피해 {{d('dribJ')}} · 방어력 무시 · {{t('minCd')}}턴 쉼</span></div><p>좌우로 제치고 들어가요.</p></li>
          <li><div class="ab-head"><b>콜파머 슛</b><span class="ab-meta">능력4 · 주력 {{c('shootJ')}} · 피해 {{d('shootJ')}} · {{t('shootCd')}}턴 쉼</span></div><p>침착하게 감아 차는 필살 슛이에요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-geto" aria-labelledby="codexName-geto">
        <p class="eyebrow">상위호환</p>
        <h3 id="codexName-geto">동연</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>뱃속 덩어리</b><span class="ab-meta">처음 {{t('getoStart')}}개 · 최대 {{t('getoMax')}}개 · {{t('getoEvery')}}턴마다 1개 (체력 +{{t('getoFeed')}}) · 방패 {{p('getoShield')}}% · 피해 −{{p('getoCut')}}%</span></div><p>삼킨 덩어리가 한 명을 노린 공격을 막아 줘요. 막은 덩어리는 사라져요. 한길의 공격·영역을 펼친 쪽의 공격·미세한 틈새는 못 막아요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>뱃살 펀치</b><span class="ab-meta">평타 · 피해 {{d('gfist')}}</span></div><p>뱃살을 실은 주먹이에요.</p></li>
          <li><div class="ab-head"><b>토해 내기</b><span class="ab-meta">능력1 · 주력 {{c('curse')}} · 피해 {{d('curse')}} · 덩어리 1개 {{t('outTurns')}}턴 (물기 {{d('bite')}}, 최대 {{t('outMax')}}개) · {{t('minCd')}}턴 쉼</span></div><p>뱉은 덩어리가 곁에 남아 동연이 행동할 때마다 따로 달려들어요.</p></li>
          <li><div class="ab-head"><b>폭풍 구토</b><span class="ab-meta">능력2 · 주력 {{c('horde')}} · 적 모두 {{d('horde')}} · 덩어리 2개 · {{t('hordeCd')}}턴 쉼</span></div><p>덩어리 둘을 토해 적 모두를 덮쳐요.</p></li>
          <li><div class="ab-head"><b>「역류」</b><span class="ab-meta">능력3 · 주력 {{c('uzumaki')}} · 피해 {{d('uzumaki')}} + 덩어리당 {{t('uzuPer')}} · {{t('uzuMin')}}개 이상 · {{t('uzumakiCd')}}턴 쉼</span></div><p>덩어리를 전부 뭉쳐 뿜는 마무리 기술이에요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-jogo" aria-labelledby="codexName-jogo">
        <p class="eyebrow">근육</p>
        <h3 id="codexName-jogo">주환</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>힘힘힘</b><span class="ab-meta">공격력 +{{p('jogoPower')}}% · 상대 방어 {{t('jogoDefK')}}배</span></div><p>힘이 세지만 힘만 믿어서, 상대의 방패와 방어력이 더 잘 통해요.</p></li>
          <li><div class="ab-head"><b>근육통</b><span class="ab-meta">{{t('scaldTurns')}}턴 · 상대 턴마다 체력 −{{t('scaldDmg')}}</span></div><p>드롭킥·바닥 내려찍기·바벨 낙하에 맞으면 근육통이 남아요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>근육 펀치</b><span class="ab-meta">평타 · 피해 {{d('jfist')}}</span></div><p>펌핑된 팔로 때려요.</p></li>
          <li><div class="ab-head"><b>드롭킥</b><span class="ab-meta">능력1 · 주력 {{c('insects')}} · 피해 {{d('insects')}} · 근육통 +{{t('insectAdd')}}턴 (최대 {{t('scaldMax')}}) · {{t('minCd')}}턴 쉼</span></div><p>두 발로 걷어차요.</p></li>
          <li><div class="ab-head"><b>바닥 내려찍기</b><span class="ab-meta">능력2 · 주력 {{c('erupt')}} · 피해 {{d('erupt')}} · 근육통 · 정지 {{p('eruptStun')}}% · {{t('stopCd')}}턴 쉼</span></div><p>바닥을 찍어 발밑을 터뜨려요.</p></li>
          <li><div class="ab-head"><b>바벨 낙하</b><span class="ab-meta">능력3 · 주력 {{c('meteor')}} · 피해 {{d('meteor')}} · 근육통 · {{t('meteorCd')}}턴 쉼</span></div><p>거대한 바벨을 떨어뜨려요.</p></li>
          <li><div class="ab-head"><b>프로틴 원샷</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('rctHeal')}} · 한 판에 {{ch('jogo', 'rctMax')}}번</span></div><p>프로틴을 원샷해 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-hyungjin" aria-labelledby="codexName-hyungjin">
        <p class="eyebrow">공부</p>
        <h3 id="codexName-hyungjin">앤드류</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>공부</b><span class="ab-meta">{{t('studyStart')}}단계에서 시작 · 기술마다 +{{r('studySkill')}} · 최대 {{t('studyMax')}} · 단계마다 공격력 +{{round(TUNE.studyAtk * 10000) / 100}}% · 방어력 +{{round(TUNE.studyDef * 10000) / 100}}%</span></div><p>기술을 쓸수록 강해져요. 처음엔 약해도 뒤로 갈수록 무서워져요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>샤프 찌르기</b><span class="ab-meta">평타 · 피해 {{d('pen')}}</span></div><p>샤프로 콕콕 찔러요.</p></li>
          <li><div class="ab-head"><b>쪽지 시험</b><span class="ab-meta">능력1 · 주력 {{c('quiz')}} · 피해 {{d('quiz')}} · {{p('quizBurn')}}% 기본 공격만 · {{t('basicOnlyCd')}}턴 쉼</span></div><p>갑자기 쪽지 시험을 내요.</p></li>
          <li><div class="ab-head"><b>문제집 내려치기</b><span class="ab-meta">능력2 · 주력 {{c('book')}} · 피해 {{d('book')}} · {{t('minCd')}}턴 쉼</span></div><p>두꺼운 문제집으로 내려쳐요.</p></li>
          <li><div class="ab-head"><b>수능 한 방</b><span class="ab-meta">능력3 · 주력 {{c('exam')}} · 피해 {{d('exam')}} · 피할 수 없음 · {{t('examCd')}}턴 쉼</span></div><p>공부한 모든 걸 쏟아내요. 대도도 못 피해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-hochang" aria-labelledby="codexName-hochang">
        <p class="eyebrow">농구</p>
        <h3 id="codexName-hochang">호창</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>블록슛</b><span class="ab-meta">{{p('swatP')}}% · 피해 −{{p('swatCut')}}%</span></div><p>한 명을 노린 공격을 쳐내요. 한길의 공격·영역을 펼친 쪽의 공격·미세한 틈새는 못 쳐내요.<span class="ur"> 빛과 사진은 절반만 쳐내고, 덩어리의 물기는 못 쳐내요.</span></p></li>
          <li><div class="ab-head"><b>속공</b><span class="ab-meta">드리블 돌파가 맞으면 주력 +{{t('hochangFast')}}</span></div><p>드리블로 주력을 모아 덩크를 꽂아요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>드리블 돌파</b><span class="ab-meta">평타 · 피해 {{d('dribble')}}</span></div><p>낮게 파고들어 밀쳐요.</p></li>
          <li><div class="ab-head"><b>크로스오버</b><span class="ab-meta">능력1 · 주력 {{c('cross')}} · 피해 {{d('cross')}} · 정지 {{p('crossStun')}}% · {{t('stopCd')}}턴 쉼</span></div><p>좌우로 흔들어 발목을 꺾어요.</p></li>
          <li><div class="ab-head"><b>3점슛</b><span class="ab-meta">능력2 · 주력 {{c('three')}} · 피해 {{d('three')}} · {{p('threeCrit')}}% 클린슛 ×{{t('threeMult')}} · {{t('minCd')}}턴 쉼</span></div><p>멀리서 높게 던져요.</p></li>
          <li><div class="ab-head"><b>덩크</b><span class="ab-meta">능력3 · 주력 {{c('dunk')}} · 피해 {{d('dunk')}} · {{t('dunkCd')}}턴 쉼</span></div><p>상대를 골대 삼아 꽂아요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-hongchan" aria-labelledby="codexName-hongchan">
        <p class="eyebrow">셀카</p>
        <h3 id="codexName-hongchan">홍찬</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>보정 필터</b><span class="ab-meta">한 판에 1번 · 체력 {{t('filterAt')}} 미만 · 회복 {{t('filterHeal')}}</span></div><p>처음으로 체력이 크게 줄면 보정 필터로 회복해요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>셀카봉 휘두르기</b><span class="ab-meta">평타 · 피해 {{d('stick')}}</span></div><p>셀카봉을 늘려 휘둘러요.</p></li>
          <li><div class="ab-head"><b>플래시 셀카</b><span class="ab-meta">능력1 · 주력 {{c('flash')}} · 피해 {{d('flash')}} · 정지 {{p('flashStun')}}% · {{t('stopCd')}}턴 쉼</span></div><p>눈앞에서 플래시를 터뜨려요.</p></li>
          <li><div class="ab-head"><b>거울 셀카</b><span class="ab-meta">능력2 · 주력 {{c('mirror')}} · 최대 {{t('mirrorTurns')}}턴 · 피해 −{{p('mirrorCut')}}% · 반사 기술 {{p('mirrorBack')}}% / 평타 {{p('mirrorBackBasic')}}% · {{t('mirrorCd')}}턴 쉼</span></div><p>다음에 날아온 한 명 대상 공격을 거울로 줄이고 되돌려요(팀전에서 동료를 지키면 절반).</p></li>
          <li><div class="ab-head"><b>인생샷</b><span class="ab-meta">능력3 · 주력 {{c('shot')}} · 피해 {{d('shot')}} · {{t('shotCd')}}턴 쉼</span></div><p>최고의 각도에서 셔터를 눌러요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-chaeho" aria-labelledby="codexName-chaeho">
        <p class="eyebrow">재능</p>
        <h3 id="codexName-chaeho">채호</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>재능충</b><span class="ab-meta">공격 {{p('talentP')}}% ×{{t('talentMult')}} · 막기 {{p('talentDefP')}}% −{{p('talentDefCut')}}%</span></div><p>노력 없이 뭐든 잘해요. 가끔 세게 때리고, 가끔 대충 막아요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>대충 툭</b><span class="ab-meta">평타 · 피해 {{d('tap')}}</span></div><p>대충 쳤는데 아파요.</p></li>
          <li><div class="ab-head"><b>한 번 보고 따라 하기</b><span class="ab-meta">능력1 · 주력 {{c('copycat')}} · 피해 {{d('copycat')}} · 상대가 방금 기술을 썼으면 ×{{t('copycatMult')}} · {{t('minCd')}}턴 쉼</span></div><p>방금 본 동작을 따라 해요.</p></li>
          <li><div class="ab-head"><b>공부 안 해도 1등</b><span class="ab-meta">능력2 · 주력 {{c('first')}} · 피해 {{d('first')}} · {{p('firstBurn')}}% 기본 공격만 · {{t('basicOnlyCd')}}턴 쉼</span></div><p>1등 성적표를 들이밀어요.</p></li>
          <li><div class="ab-head"><b>재능 폭발</b><span class="ab-meta">능력3 · 주력 {{c('prodigy')}} · 피해 {{d('prodigy')}} · {{t('prodigyCd')}}턴 쉼</span></div><p>노력 없이 터지는 한 방이에요.</p></li>
          <li><div class="ab-head"><b>이게 왜 되지?</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('rctHeal')}} · 한 판에 {{ch('chaeho', 'rctMax')}}번</span></div><p>대충 문질렀는데 상처가 나아요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-jahom" aria-labelledby="codexName-jahom">
        <p class="eyebrow">짜파게티</p>
        <h3 id="codexName-jahom">자홈</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>흥</b><span class="ab-meta">능력마다 +1 · 최대 {{t('grooveMax')}} · 흥 1마다 공격력 +{{p('grooveAtk')}}% · 제로투 +{{p('grooveK')}}%</span></div><p>능력을 쓸 때마다 흥이 오르고, 판 내내 남아요.</p></li>
          <li><div class="ab-head"><b>중독성</b><span class="ab-meta">적의 턴마다 {{p('ramjaSing')}}% · 그 턴 기본 공격만</span></div><p>적이 「람자홈자홈자홈」을 흥얼거리느라 그 턴에는 기본 공격만 해요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>짜파게티 채찍</b><span class="ab-meta">평타 · 피해 {{d('hairWhip')}}</span></div><p>짜파게티 같은 머리카락으로 후려쳐요.</p></li>
          <li><div class="ab-head"><b>짜장 범벅</b><span class="ab-meta">능력1 · 주력 {{c('sauce')}} · 피해 {{d('sauce')}} · {{p('sauceBurn')}}% 기본 공격만 · 흥 +1 · {{t('basicOnlyCd')}}턴 쉼</span></div><p>짜장 소스를 얼굴에 끼얹어요.</p></li>
          <li><div class="ab-head"><b>람자홈자홈자홈</b><span class="ab-meta">능력2 · 주력 {{c('ramja')}} · 피해 {{d('ramja')}} · 정지 {{p('ramjaStun')}}% · 흥 +1 · {{t('stopCd')}}턴 쉼</span></div><p>주먹을 마이크 삼아 노래를 불러요.</p></li>
          <li><div class="ab-head"><b>제로투</b><span class="ab-meta">능력3 · 주력 {{c('zerotwo')}} · 피해 {{d('zerotwo')}} · 흥 1마다 +{{p('grooveK')}}% (최대 {{cap(3, 4)}}) · 흥 +1 · {{t('zerotwoCd')}}턴 쉼</span></div><p>제로투를 추다가 그대로 들이받아요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-eunwoo" aria-labelledby="codexName-eunwoo">
        <p class="eyebrow">우파</p>
        <h3 id="codexName-eunwoo">은우</h3>
        <p>확성기를 늘 들고 다니는 극우청년이에요.</p>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>우익</b><span class="ab-meta">{{TUNE.rightAt.map((v, i) => '체력 ' + round(v * 100) + '% 이하 방어력 +' + round(TUNE.rightDef[i] * 100) + '%').join(' · ')}}</span></div><p>몰릴수록 보수적으로 버텨요. 두 단계는 더해지지 않고, 더 몰리면 두 번째로 바뀌어요.</p></li>
          <li><div class="ab-head"><b>극단주의자</b><span class="ab-meta">코윤과 1대1 · 피해 +{{p('extremeAtk')}}% · 방어력 −{{p('extremeDef')}}% · 우익·좌익 꺼짐</span></div><p>코윤과 1대1이면 둘 다 극단으로 치달아요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>확성기</b><span class="ab-meta">평타 · 피해 {{d('megaphone')}}</span></div><p>확성기로 그대로 때려요.</p></li>
          <li><div class="ab-head"><b>멸공</b><span class="ab-meta">능력1 · 주력 {{c('anticom')}} · 피해 {{d('anticom')}} · {{t('minCd')}}턴 쉼</span></div><p>“멸공!” 외치며 주먹을 내질러요.</p></li>
          <li><div class="ab-head"><b>애국 행진</b><span class="ab-meta">능력2 · 주력 {{c('march')}} · 피해 {{d('march')}} · {{p('marchBurn')}}% 기본 공격만 · {{t('basicOnlyCd')}}턴 쉼</span></div><p>행진 대열이 상대를 휩쓸어요.</p></li>
          <li><div class="ab-head"><b>계엄령</b><span class="ab-meta">능력3 · 주력 {{c('martial')}} · 피해 {{d('martial')}} · 정지 {{p('martialStun')}}% · {{t('stopCd')}}턴 쉼</span></div><p>국회의사당 앞에서 확성기로 계엄령을 선포해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-gwanhyun" aria-labelledby="codexName-gwanhyun">
        <p class="eyebrow">지오메트리 대시</p>
        <h3 id="codexName-gwanhyun">관현</h3>
        <p>박자에 맞춰 뛰고, 부딪히면 다시 도전해요.</p>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>재도전</b><span class="ab-meta">맞을 때마다 시도 +1 (최대 {{t('tryMax')}}) · 시도마다 공격력 +{{p('tryAtk')}}% · 방어력 +{{p('tryDef')}}%</span></div><p>부딪힐 때마다 맵을 외워서 점점 세져요.</p></li>
          <li><div class="ab-head"><b>비트 드롭</b><span class="ab-meta">공격 {{t('dropEvery')}}번마다 · 공격력 +{{p('dropAtk')}}%</span></div><p>하나, 둘, 셋, 드롭! {{t('dropEvery')}}번째 공격이 크게 터져요. 공격이 빗나가도 박자는 흘러가요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>큐브 점프</b><span class="ab-meta">평타 · 피해 {{d('gdCube')}}</span></div><p>네모난 큐브가 되어 상대 머리 위로 떨어져요.</p></li>
          <li><div class="ab-head"><b>점프 링</b><span class="ab-meta">능력1 · 주력 {{c('gdRing')}} · 피해 {{d('gdRing')}} · 박자 한 칸 더 · {{t('minCd')}}턴 쉼</span></div><p>공중의 링을 밟고 한 번 더 튀어 올라요. 박자가 한 칸 더 가서 비트 드롭이 빨리 와요(드롭은 건너뛰지 않아요).</p></li>
          <li><div class="ab-head"><b>중력 포탈</b><span class="ab-meta">능력2 · 주력 {{c('gdFlip')}} · 피해 {{d('gdFlip')}} · {{p('flipBurn')}}% 기본 공격만 · {{t('basicOnlyCd')}}턴 쉼</span></div><p>위아래를 뒤집어요. 상대가 천장으로 떨어졌다가 바닥에 처박혀요.</p></li>
          <li><div class="ab-head"><b>로켓 모드</b><span class="ab-meta">능력3 · 주력 {{c('gdShip')}} · 피해 {{d('gdShip')}} · {{t('shipCd')}}턴 쉼</span></div><p>로켓에 올라타 가시 사이를 뚫고 들이받아요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-jungmin" aria-labelledby="codexName-jungmin">
        <p class="eyebrow">축구 · 서포터</p>
        <h3 id="codexName-jungmin">중민</h3>
        <p>골보다 어시스트가 좋은 축구부 서포터예요.</p>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>팀워크</b><span class="ab-meta">동료가 있으면 · 우리 팀 모두 공격력 +{{p('crewAtk')}}% · 방어력 +{{p('crewDef')}}%</span></div><p>중민이 서 있는 동안 우리 팀이 함께 강해져요.</p></li>
          <li><div class="ab-head"><b>도사병</b><span class="ab-meta">동료가 없으면 · 공격력 +{{p('soloAtk')}}% · 방어력 +{{p('soloDef')}}%</span></div><p>1대1이거나 혼자 남으면 도사병이 도져서 더 세져요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>리프팅</b><span class="ab-meta">평타 · 피해 {{d('jmToe')}}</span></div><p>공을 톡톡 띄우다 그대로 차요.</p></li>
          <li><div class="ab-head"><b>스루패스</b><span class="ab-meta">능력1 · 주력 {{c('jmPass')}} · 피해 {{d('jmPass')}} · 다음 차례 동료에게 어시스트 · {{t('minCd')}}턴 쉼</span></div><p>상대를 맞고 흐른 공이 동료에게 가요. <b>어시스트</b>를 받으면 다음 공격 한 번이 공격력 +{{p('assistAtk')}}%. 규언은 AURA +{{t('assistAura')}}, 재원은 바로 신남이에요. 동료가 없으면 자기가 받아요.</p></li>
          <li><div class="ab-head"><b>쿨링 브레이크</b><span class="ab-meta">능력2 · 주력 {{c('spray')}} · 회복 {{r('sprayHeal')}} · 나쁜 상태 해제 · {{t('sprayCd')}}턴 쉼</span></div><p>스프레이로 우리 팀에서 체력이 가장 적게 남은 한 명을 식혀 줘요. 정지, 기본 공격만, 상처 같은 나쁜 상태도 없애요(영역 효과는 빼고).</p></li>
          <li><div class="ab-head"><b>택배 크로스</b><span class="ab-meta">능력3 · 주력 {{c('jmCross')}} · 피해 {{d('jmCross')}} · 우리 팀 모두 주력 +{{t('crossCe')}} · {{t('jmCrossCd')}}턴 쉼</span></div><p>상대 머리 위로 정확히 배달하는 크로스예요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-yongmin" aria-labelledby="codexName-yongmin">
        <p class="eyebrow">학교째기 · 부자</p>
        <h3 id="codexName-yongmin">용민</h3>
        <p>학교에 있는 날보다 없는 날이 더 많아요. 그리고 돈이 많아요.</p>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>학교째기</b><span class="ab-meta">회피 {{p('skipP')}}% · 조퇴한 동안 {{p('skipP') + p('earlyP')}}%</span></div><p>용민을 노린 공격이 빈자리를 때려요. 한길의 공격, 영역, 영역을 펼친 쪽의 공격, <span class="ur">수능 한 방, </span>미세한 틈새는 못 피해요.</p></li>
          <li><div class="ab-head"><b>저주파</b><span class="ab-meta">용민의 공격이 맞으면 {{p('lowP')}}% · 정지</span></div><p>맞은 자리가 찌릿찌릿해서 한 차례를 놓쳐요. 모든 공격에 붙어요.</p></li>
          <li><div class="ab-head"><b>부자</b><span class="ab-meta">자기 턴마다 {{p('bribeP')}}% · 상대 한 명 기권</span></div><p>상대를 돈으로 매수해서 바로 기권시켜요. 특급도 예외가 없어요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>빠따 후리기</b><span class="ab-meta">평타 · 피해 {{d('ymBag')}}</span></div><p>빠따를 크게 돌려 시원하게 후려요.</p></li>
          <li><div class="ab-head"><b>조퇴</b><span class="ab-meta">능력1 · 주력 {{c('ymEarly')}} · 피해 {{d('ymEarly')}} · 다음 자기 턴까지 회피 +{{p('earlyP')}}% · {{t('earlyCd')}}턴 쉼</span></div><p>“저 조퇴할게요.” 한 대 치고 집에 가요. 공격이 빗나가도 조퇴는 해요.</p></li>
          <li><div class="ab-head"><b>병결</b><span class="ab-meta">능력2 · 주력 {{c('ymSick')}} · 피해 {{d('ymSick')}} · 감기 {{t('coldTurns')}}턴 · {{t('sickCd')}}턴 쉼</span></div><p>기침으로 <b>감기</b>를 옮겨요. 감기에 걸리면 자기 턴 {{t('coldTurns')}}번 동안 공격력이 {{p('coldAtk')}}% 줄어요.</p></li>
          <li><div class="ab-head"><b>최소성취보장</b><span class="ab-meta">능력3 · 주력 {{c('ymMin')}} · 피해 {{d('ymMin')}} · 체력을 {{p('reachAt')}}%까지 채움(한 판에 한 번) · {{t('reachCd')}}턴 쉼</span></div><p>밀린 보충 과제를 쏟아부어요. 쓸 때 체력이 {{p('reachAt')}}%보다 낮으면 {{p('reachAt')}}%까지 채워 줘요. 젖어 있으면 못 채워요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-wonjai" aria-labelledby="codexName-wonjai">
        <p class="eyebrow">수학</p>
        <h3 id="codexName-wonjai">원자이</h3>
        <p>싸움도 계산으로 풀어요.</p>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>소수</b><span class="ab-meta">자기 턴이 2 · 3 · 5 · 7 · 11 · 13…번째면 · 공격력 +{{p('primeAtk')}}%</span></div><p>자기 턴을 세다가 소수가 되면 세져요. 멈춰 있던 턴도 세요.</p></li>
          <li><div class="ab-head"><b>버림</b><span class="ab-meta">받는 공격의 피해를 {{t('floorN')}} 단위로 내림 (최소 5)</span></div><p>나머지는 버려요. 145를 맞으면 125만 아파요. 영역의 첫 공격은 못 버려요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>삼각자 찌르기</b><span class="ab-meta">평타 · 피해 {{d('wjSet')}}</span></div><p>삼각자의 뾰족한 모서리로 찔러요.</p></li>
          <li><div class="ab-head"><b>인수분해</b><span class="ab-meta">능력1 · 주력 {{c('wjFactor')}} · 피해 {{d('wjFactor')}} · 상대 방어력 무시 · {{t('minCd')}}턴 쉼</span></div><p>상대의 방어를 괄호로 묶어서 조각조각 나눠요.</p></li>
          <li><div class="ab-head"><b>0으로 나누기</b><span class="ab-meta">능력2 · 주력 {{c('wjZero')}} · 피해 {{d('wjZero')}} · 정지 {{p('zeroStun')}}% · {{t('stopCd')}}턴 쉼</span></div><p>답이 없는 계산이라 상대가 오류로 멈춰요.</p></li>
          <li><div class="ab-head"><b>적분</b><span class="ab-meta">능력3 · 주력 {{c('wjInt')}} · 피해 {{d('wjInt')}} · 지난 적분 뒤로 준 피해의 {{p('intK')}}%를 더함(최대 +{{t('intMax')}}) · {{t('intCd')}}턴 쉼</span></div><p>지금까지 준 피해를 다 더해서 한꺼번에 쏟아부어요.</p></li>
        </ul>
      </article>
    <div class="common">
      <h3>공통 규칙</h3>
      <ul class="abil">
        <li><div class="ab-head"><b>대진</b><span class="ab-meta">팀당 1~3명 · 선공 첫 공격 −{{p('firstCut')}}% · 후공 주력 +{{t('secondCe')}}</span></div><p>두 팀이 번갈아 한 명씩 행동하고, 한 팀이 모두 쓰러지면 끝나요. 너무 길어지면 남은 체력으로 판정해요.</p><ul class="sub"><li>광역기와 영역은 여러 명을 맞히면 한 명당 피해가 줄어요(2명 {{round(TUNE.aoeSplit[1] * 100)}}%, 3명 {{round(TUNE.aoeSplit[2] * 100)}}%).</li><li>팀 안에서 행동하는 순서는 판마다 무작위예요. 고른 순서와는 상관없어요.</li><li>3명 팀에 특급이 한 명뿐이면, 그 특급은 두 차례에 한 번 나와요.</li></ul></li>
        <li><div class="ab-head"><b>등급</b><span class="ab-meta">특급 · 1급 · 2급 · 3급 · 4급</span></div><p>{{grades()}}. 특급이 아니면 칸마다 최대 피해가 있어요(공격력 증가·크리티컬은 빼고).</p><ul class="sub"><li>1급: 평타 {{cap(1, 0)}} · 능력 {{cap(1, 1)}}/{{cap(1, 2)}}/{{cap(1, 3)}}/{{cap(1, 4)}}</li><li>2급: 평타 {{cap(2, 0)}} · 능력 {{cap(2, 1)}}/{{cap(2, 2)}}/{{cap(2, 3)}}/{{cap(2, 4)}}</li><li>3급: 평타 {{cap(3, 0)}} · 능력 {{cap(3, 1)}}/{{cap(3, 2)}}/{{cap(3, 3)}}/{{cap(3, 4)}}</li><li>4급: 평타 {{cap(4, 0)}} · 능력 {{cap(4, 1)}}/{{cap(4, 2)}}/{{cap(4, 3)}}/{{cap(4, 4)}}</li></ul></li>
        <li><div class="ab-head"><b>체력 · 주력</b><span class="ab-meta">체력 특급 {{ch('gojo', 'hp')}} · 1급 {{ch('kashimo', 'hp')}} · 나머지 {{ch('megumi', 'hp')}} · 행동마다 주력 +{{t('regen')}} ({{t('lateAt')}}턴부터 +{{t('lateRegen')}})</span></div><p>기술은 주력을 써요. 기본 공격은 공짜예요. 시작(최대) 주력: 한길 {{ch('gojo', 'ceStart')}}({{ch('gojo', 'ceMax')}}), 홍림 {{ch('yuta', 'ceStart')}}({{ch('yuta', 'ceMax')}}), 야동 {{ch('nanami', 'ceStart')}}({{ch('nanami', 'ceMax')}}), 예성 {{ch('kashimo', 'ceStart')}}({{ch('kashimo', 'ceMax')}}), 제웅 {{ch('nobara', 'ceStart')}}({{ch('nobara', 'ceMax')}}), 나머지 {{ch('koyun', 'ceStart')}}({{ch('koyun', 'ceMax')}}). 대도는 주력이 없어요.</p></li>
        <li><div class="ab-head"><b>회복</b><span class="ab-meta">반전술식 주력 {{RCT_COST}} · 자연회복 {{r('restHeal')}} · 쉬고 나면 {{t('restCd')}}턴 못 쉼</span></div><p><b>반전술식</b>은 한 판에 정해진 횟수만큼 크게 회복해요. <b>자연회복</b>은 누구나: 한 턴 쉬면 다음 턴에 회복해요(반전술식을 다 쓴 뒤, 체력 90% 아래일 때만). 젖어 있으면 어떤 회복도 못 해요.</p></li>
        <li><div class="ab-head"><b>공격력 · 방어력</b><span class="ab-meta">±N% · 방어력 최대 {{p('defCap')}}%</span></div><p>공격력 +N%면 주는 피해가 N% 늘고, 방어력 +N%면 받는 피해가 N% 줄어요. 0%가 아니면 캐릭터 이름 아래에 나와요.</p></li>
        <li><div class="ab-head"><b>크리티컬</b><span class="ab-meta">평타 {{p('bfBase')}}% · {{t('bfMult')}}배 · 방어력 무시 · 주력 +{{t('bfCe')}} · 정지 {{p('bfStun')}}%</span></div><p>평타가 가끔 크게 터져요.</p></li>
        <li><div class="ab-head"><b>정지 · 기본 공격만</b><span class="ab-meta">정지: 자기 차례 1번 놓침 · 기본 공격만: 다음 행동 1번</span></div><p>기술 줄에 적힌 확률로 걸려요. 팀전에서도 똑같이 자기 차례를 한 번 놓쳐요.</p></li>
        <li><div class="ab-head"><b>쉬는 턴</b><span class="ab-meta">정지 기술 {{t('stopCd')}}턴 · 기본 공격만 기술 {{t('basicOnlyCd')}}턴 · 나머지 {{t('minCd')}}턴 이상</span></div><p>능력은 쓰고 나면 자기 턴 몇 번 동안 다시 못 써요(쓴 턴은 빼고). 기술마다 기술 줄에 적혀 있어요.</p></li>
        <li><div class="ab-head"><b>영역전개</b><span class="ab-meta">주력 특급 {{t('domCost')}} · 그 외 {{t('domCostLow')}} · {{t('domFrom')}}턴부터 · {{t('domTurns')}}턴 · 공격력 +{{p('domBuffDmg') - 100}}% · 끝난 뒤 {{t('domCdAfter')}}턴 쉼</span></div><p>한길·홍림·야동의 필살기예요(제웅·익배·코윤의 영역은 잠겨 있어요). 펼치는 순간 적 모두를 치고, 열린 동안 영역마다의 효과가 걸려요. <b>영역의 공격과 효과는 막거나 피할 수 없어요.</b></p></li>
        <li><div class="ab-head"><b>영역 대결</b><span class="ab-meta">즉시 판정 · {{round(TUNE.clashP[0] * 100)}}~{{round(TUNE.clashP[1] * 100)}}% · 세기 한길 {{ch('gojo', 'domStr')}} · 홍림 {{ch('yuta', 'domStr')}} · 야동 {{ch('nanami', 'domStr')}}</span></div><p>상대가 영역을 펼칠 때 나도 펼치면 바로 승패를 가려요. 세기가 높고 주력이 많을수록 유리해요(주력 10마다 +{{round(TUNE.clashCe * 1000)}}%p). 이긴 영역만 열리고, 진 쪽은 주력만 써요.</p></li>
        <li><div class="ab-head"><b>간이영역</b><span class="ab-meta">누구나 · 주력 {{t('simpleCost')}} · 첫 공격 −{{100 - p('simpleDmg')}}% · 영역 {{t('simpleTurns')}}턴만</span></div><p>적이 영역을 펼치는 순간 막아요. 영역의 효과는 그대로 받아요.</p></li>
      </ul>
      <p class="note">매 판은 무작위예요. 승률은 승률 탭이나 1000판 돌리기로 볼 수 있어요.</p>
    </div>
`;
(() => {
  const num = v => (Number.isInteger(v) ? v : Math.round(v * 1000) / 1000);
  const H = {
    d: mv => (MOVES[mv].min === MOVES[mv].max ? String(MOVES[mv].min) : MOVES[mv].min + '–' + MOVES[mv].max), c: mv => MOVES[mv].cost, six: n => costOf({ id: 'gojo', sixEyes: true }, n),
    t: k => num(TUNE[k]), p: k => Math.round(TUNE[k] * 1e4) / 100, r: k => TUNE[k][0] + '–' + TUNE[k][1],
    dr: k => r5(Math.round(TUNE[k][0] * TUNE.domDmgK)) + '–' + r5(Math.round(TUNE[k][1] * TUNE.domDmgK)), // (V77) a domain's hits, with its +N% (domDmgK) // p: a percent, two decimals at most (부자 0.01%)
    ch: (i, k) => CHAR[i][k], sk: (k, f) => SHIKI[k][f], round: Math.round,
    // (V7) who is in which grade, strongest first, from the engine (the unreleased only in 관리자 모드)
    grades: () => ['특급', '1급', '2급', '3급', '4급'].map((g, i) => {
      const L = IDS.filter(id => GRADE_N[id] === i), out = L.filter(id => !UNRELEASED.includes(id)), un = L.filter(id => UNRELEASED.includes(id));
      return g + ' ' + out.map(id => FX[id].name).join('·') + (un.length ? '<span class="ur">·' + un.map(id => FX[id].name).join('·') + '</span>' : '');
    }).join(', '), cap: (g, i) => SLOT_CAP[g][i]
  };
  const keys = Object.keys(H), vals = keys.map(k => H[k]);
  // (V8.2) all of them compiled as one function: one each (558) was most of the time this took
  const RX = /\{\{(.*?)\}\}/g, out = new Function(...keys, 'return [' + Array.from(CODEX_T.matchAll(RX), m => '(' + m[1] + ')').join() + ']')(...vals); let at = 0;
  const html = CODEX_T.replace(RX, () => String(out[at++]));
  $('chBody').innerHTML = html.replace(/<h3 id="codexName-/g, '<h3 class="cname" id="codexName-');
  // each card in its fighter's colours
  for (const id of IDS) { const c = $('card-' + id); if (c) { c.style.setProperty('--fc', FX[id].col); c.style.setProperty('--fh', FX[id].hi); c.style.setProperty('--fi', FX[id].ink); } }
})();
