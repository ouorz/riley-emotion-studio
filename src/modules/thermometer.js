import { EMOTIONS } from '../data/emotions.js';
import { SCENARIOS } from '../data/scenarios.js';
import { playSound } from '../utils/sound.js';
import { renderCharacterAvatarHtml, updateAmbientOrbs } from '../utils/ui.js';

/**
 * 1～5 分基礎視覺等級定義（色系、光暈、燈號、水銀漸層）
 */
const THERMO_VISUALS = {
  1: {
    level: 1,
    badge: '🟢 綠燈平穩',
    shortTag: '1 分',
    orbColor: '#A7F3D0',
    accentText: '#047857',
    mercuryBg: 'linear-gradient(180deg, #34d399 0%, #10b981 100%)',
    bulbBg: 'radial-gradient(circle at 35% 30%, #6ee7b7, #059669)',
    glowShadow: '0 0 22px rgba(16, 185, 129, 0.32)',
    cardTint: 'rgba(167, 243, 208, 0.28)',
    borderTint: 'rgba(16, 185, 129, 0.45)',
    btnActiveBg: 'linear-gradient(135deg, rgba(209, 250, 229, 0.96), rgba(255, 255, 255, 0.94))',
  },
  2: {
    level: 2,
    badge: '🟡 暖黃綠微溫',
    shortTag: '2 分',
    orbColor: '#D9F99D',
    accentText: '#4D7C0F',
    mercuryBg: 'linear-gradient(180deg, #a3e635 0%, #84cc16 100%)',
    bulbBg: 'radial-gradient(circle at 35% 30%, #bef264, #65a30d)',
    glowShadow: '0 0 24px rgba(132, 204, 22, 0.34)',
    cardTint: 'rgba(217, 249, 157, 0.32)',
    borderTint: 'rgba(132, 204, 22, 0.48)',
    btnActiveBg: 'linear-gradient(135deg, rgba(236, 252, 203, 0.96), rgba(255, 255, 255, 0.94))',
  },
  3: {
    level: 3,
    badge: '⚠️ 黃燈警告線',
    shortTag: '3 分',
    orbColor: '#FDE68A',
    accentText: '#B45309',
    mercuryBg: 'linear-gradient(180deg, #fbbf24 0%, #f59e0b 100%)',
    bulbBg: 'radial-gradient(circle at 35% 30%, #fde047, #d97706)',
    glowShadow: '0 0 28px rgba(245, 158, 11, 0.44)',
    cardTint: 'rgba(253, 230, 138, 0.36)',
    borderTint: 'rgba(245, 158, 11, 0.62)',
    btnActiveBg: 'linear-gradient(135deg, rgba(254, 243, 199, 0.98), rgba(255, 255, 255, 0.95))',
  },
  4: {
    level: 4,
    badge: '🚨 紅燈預警',
    shortTag: '4 分',
    orbColor: '#FDBA74',
    accentText: '#C2410C',
    mercuryBg: 'linear-gradient(180deg, #fb923c 0%, #ea580c 100%)',
    bulbBg: 'radial-gradient(circle at 35% 30%, #fdba74, #c2410c)',
    glowShadow: '0 0 34px rgba(249, 115, 22, 0.52)',
    cardTint: 'rgba(254, 215, 170, 0.42)',
    borderTint: 'rgba(234, 88, 12, 0.65)',
    btnActiveBg: 'linear-gradient(135deg, rgba(255, 237, 213, 0.98), rgba(255, 255, 255, 0.95))',
  },
  5: {
    level: 5,
    badge: '🌋 爆發警示',
    shortTag: '5 分',
    orbColor: '#FCA5A5',
    accentText: '#B91C1C',
    mercuryBg: 'linear-gradient(180deg, #f87171 0%, #dc2626 100%)',
    bulbBg: 'radial-gradient(circle at 35% 30%, #fca5a5, #b91c1c)',
    glowShadow: '0 0 40px rgba(239, 68, 68, 0.62)',
    cardTint: 'rgba(254, 202, 202, 0.48)',
    borderTint: 'rgba(220, 38, 38, 0.72)',
    btnActiveBg: 'linear-gradient(135deg, rgba(254, 226, 226, 0.98), rgba(255, 255, 255, 0.95))',
  },
};

/**
 * 各角色 1～5 級狀態標題與身體訊號
 * 「怒怒」完整保留指定逐字文案；其他角色對應貼合該情緒的強度階梯
 */
const EMOTION_LEVEL_COPY = {
  怒怒: {
    1: { title: '有一點不舒服', signal: '身體放鬆、還能好好說話' },
    2: { title: '開始皺眉頭', signal: '心裡悶悶的、眉頭皺起來' },
    3: { title: '我生氣了', signal: '聲音變大、雙手握拳，該踩煞車囉！' },
    4: { title: '我要爆發了', signal: '臉紅心跳快、頭頂冒煙，快控制不住了！' },
    5: { title: '怒火爆發', signal: '火山爆發！可能會大吼大叫或推人' },
  },
  驚驚: {
    1: { title: '有一點點緊張', signal: '稍微深呼吸一下，還能冷靜看清楚' },
    2: { title: '心裡毛毛的', signal: '肩膀微微縮起來，開始四處張望' },
    3: { title: '我很害怕', signal: '心跳加快、手心出汗，想退後一步！' },
    4: { title: '嚇到發抖了', signal: '雙手貼胸口一直抖，聲音卡在喉嚨！' },
    5: { title: '完全嚇壞僵住', signal: '腦袋一片空白！可能會大叫或想逃跑' },
  },
  憂憂: {
    1: { title: '有一點點失落', signal: '嘴角微垂，但還能正常和人說話' },
    2: { title: '心裡悶悶的', signal: '肩膀垂下來、眼神往下看、提不起勁' },
    3: { title: '我好難過', signal: '眼眶開始紅紅的、講話變小聲，需要抱抱' },
    4: { title: '眼淚快掉下來', signal: '鼻頭酸酸的、呼吸一抽一抽快哭出來了！' },
    5: { title: '淚水大潰堤', signal: '放聲大哭！整個人縮成一團不想說話' },
  },
  阿焦: {
    1: { title: '有一點點掛心', signal: '稍微多想了一下，身體大致還算放鬆' },
    2: { title: '開始急起來', signal: '手指輕輕捏衣角、腦中一直轉不停' },
    3: { title: '我很焦急', signal: '坐立難安、呼吸變淺變快，該停下來整理！' },
    4: { title: '心臟砰砰亂跳', signal: '冒冷汗、不停想「怎麼辦」，快喘不過氣！' },
    5: { title: '焦慮風暴失控', signal: '腦袋像龍捲風！完全聽不進別人說話' },
  },
  樂樂: {
    1: { title: '心裡平靜舒服', signal: '臉上帶著微笑、呼吸輕鬆自然' },
    2: { title: '覺得很開心', signal: '嘴角往上揚、眼神亮晶晶，心情暖呼呼' },
    3: { title: '超級興奮期待', signal: '雙手比讚、講話聲音變亮、想跳起來！' },
    4: { title: '開心得飛上天', signal: '笑得合不攏嘴、手舞足蹈停不下來！' },
    5: { title: '狂喜到忘記煞車', signal: '太激動大喊大跳！小心容易撞到旁邊的人哦' },
  },
  厭厭: {
    1: { title: '有一點不想看', signal: '眉頭微挑，還能禮貌地表達意見' },
    2: { title: '覺得有點嫌棄', signal: '皺起鼻子、嘴巴撇到一邊去' },
    3: { title: '我真的很不喜歡', signal: '手掌往前推開、頭轉到旁邊不想靠近！' },
    4: { title: '受不了要翻臉', signal: '臉色難看、語氣很衝，快要嫌棄到大叫！' },
    5: { title: '超級討厭大爆發', signal: '完全拒絕溝通！可能會用傷人的話推開別人' },
  },
  阿羞: {
    1: { title: '有一點不好意思', signal: '耳朵微微熱熱的，還能點頭微笑' },
    2: { title: '臉頰開始發紅', signal: '眼神往下看、雙手輕輕搓衣角' },
    3: { title: '我好害羞', signal: '整張臉紅通通、舉起手想遮住半邊臉！' },
    4: { title: '超想躲進帽子裡', signal: '拉緊領口縮脖子、完全不敢看大家！' },
    5: { title: '羞愧到想鑽地洞', signal: '臉燙到像火燒！急著想躲起來或直接跑開' },
  },
  阿慕: {
    1: { title: '覺得別人好厲害', signal: '眼睛亮亮地看一眼，心裡覺得很不錯' },
    2: { title: '心裡有點羨慕', signal: '托著下巴盯著看，希望自己也有一個' },
    3: { title: '我也好想要', signal: '心裡酸酸的、一直盯著別人的東西放不開！' },
    4: { title: '羨慕到快吃醋', signal: '氣呼呼又委屈、覺得為什麼只有別人有！' },
    5: { title: '嫉妒搶奪大爆發', signal: '衝動伸手搶過來或哭鬧！忘記要問過別人' },
  },
  阿廢: {
    1: { title: '有一點點累了', signal: '打個小哈欠，稍微伸懶腰就能繼續' },
    2: { title: '懶洋洋不想動', signal: '身體靠在椅背上、手腕軟綿綿垂下來' },
    3: { title: '我真的沒電了', signal: '眼神放空、回答「隨便啦」，需要補充電力！' },
    4: { title: '整個人癱軟下去', signal: '趴在桌上不想抬頭、什麼都不想管！' },
    5: { title: '徹底關機大罷工', signal: '完全拒絕動彈！叫好幾聲都不想理人' },
  },
};

const QUICK_ROLE_ORDER = ['怒怒', '驚驚', '憂憂', '阿焦'];

function getOrderedEmotions() {
  const quick = QUICK_ROLE_ORDER.map((id) => EMOTIONS.find((e) => e.id === id)).filter(Boolean);
  const rest = EMOTIONS.filter((e) => !QUICK_ROLE_ORDER.includes(e.id));
  return [...quick, ...rest];
}

export function createThermometerModule({ containerId }) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  let mounted = false;
  let activeEmotionId = '怒怒';
  let currentLevel = 1;
  let currentScenarioIdx = 0;
  let isAnalysisOpen = false;
  let isDragging = false;
  let isCooling = false;
  let showCooldownHint = false;
  let shakeTimeout = null;
  let coolingTimeout = null;

  function getActiveEmotion() {
    return EMOTIONS.find((e) => e.id === activeEmotionId) || EMOTIONS[3];
  }

  function getLevelInfo(emotionId, level) {
    const table = EMOTION_LEVEL_COPY[emotionId] || EMOTION_LEVEL_COPY['怒怒'];
    return {
      ...THERMO_VISUALS[level],
      ...table[level],
    };
  }

  function syncAmbientBackground() {
    const v = THERMO_VISUALS[currentLevel];
    const em = getActiveEmotion();
    updateAmbientOrbs(v.orbColor, em.orbColor, v.orbColor);
  }

  function triggerLevelFiveShake() {
    const card = container.querySelector('#thermo-meter-card');
    if (!card) return;
    card.classList.remove('thermo-panel-shake');
    void card.offsetWidth;
    card.classList.add('thermo-panel-shake');
    if (shakeTimeout) clearTimeout(shakeTimeout);
    shakeTimeout = setTimeout(() => {
      card.classList.remove('thermo-panel-shake');
    }, 600);
  }

  function setLevel(nextLevel, { silent = false, fromCooldown = false } = {}) {
    const clamped = Math.max(1, Math.min(5, Math.round(nextLevel)));
    const changed = clamped !== currentLevel;
    currentLevel = clamped;

    if (!fromCooldown) {
      isCooling = false;
      if (clamped >= 3) {
        showCooldownHint = false;
      }
    }

    if (changed && !silent) {
      playSound(`thermo-${clamped}`);
      if (clamped === 5) {
        triggerLevelFiveShake();
      }
    }

    updateMeterUI();
    updateScenarioVoteSummary();
    syncAmbientBackground();
  }

  function triggerCooldown() {
    if (currentLevel < 3) return;
    if (coolingTimeout) clearTimeout(coolingTimeout);

    isCooling = true;
    showCooldownHint = true;
    currentLevel = 2;
    playSound('cooldown');

    updateMeterUI();
    updateScenarioVoteSummary();
    syncAmbientBackground();

    coolingTimeout = setTimeout(() => {
      isCooling = false;
      const mercuryEl = container.querySelector('#thermo-mercury');
      if (mercuryEl) mercuryEl.classList.remove('is-cooling');
    }, 900);
  }

  function setEmotion(emotionId, { silent = false } = {}) {
    const found = EMOTIONS.find((e) => e.id === emotionId);
    if (!found) return;
    activeEmotionId = found.id;
    if (!silent) playSound('select');
    renderRoleButtons();
    updateMeterUI();
    updateScenarioVoteSummary();
    syncAmbientBackground();
  }

  function selectScenario(idx, { silent = false } = {}) {
    currentScenarioIdx = idx;
    isAnalysisOpen = false;
    const sc = SCENARIOS[idx];
    if (!silent) playSound('tap');

    // 自動對應情境主要情緒方便老師引導，同時保留隨時切換角色的自由
    if (sc.thermometer?.suggestedEmotion) {
      activeEmotionId = sc.thermometer.suggestedEmotion;
    }

    renderRoleButtons();
    renderScenarioPanel();
    updateMeterUI();
    syncAmbientBackground();
  }

  function renderRoleButtons() {
    const roleDock = container.querySelector('#thermo-role-dock');
    if (!roleDock) return;

    roleDock.innerHTML = getOrderedEmotions()
      .map((em) => {
        const isActive = em.id === activeEmotionId;
        return `
          <button
            type="button"
            data-thermo-role="${em.id}"
            class="liquid-pill ${isActive ? 'active-tab' : ''} px-2.5 py-1.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer shrink-0"
            style="${
              isActive
                ? `border-color: ${em.borderTint}; background: linear-gradient(135deg, ${em.tintBg}, rgba(255,255,255,0.95));`
                : ''
            }"
          >
            ${renderCharacterAvatarHtml(em, 'w-7 h-7', 'rounded-lg', 'border border-white')}
            <span style="color: ${em.textColor};">${em.rubyName}</span>
          </button>
        `;
      })
      .join('');
  }

  function renderScaleButtons() {
    const scaleCol = container.querySelector('#thermo-scale-buttons');
    if (!scaleCol) return;

    scaleCol.innerHTML = [5, 4, 3, 2, 1]
      .map((lv) => {
        const info = getLevelInfo(activeEmotionId, lv);
        const isActive = lv === currentLevel;
        const isWarningLine = lv === 3;
        return `
          <button
            type="button"
            data-thermo-level="${lv}"
            class="thermo-scale-btn w-full rounded-2xl px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 border cursor-pointer ${
              isActive ? 'shadow-md' : 'bg-white/60 hover:bg-white/85 border-slate-200/90'
            }"
            style="${
              isActive
                ? `background: ${info.btnActiveBg}; border-color: ${info.borderTint}; box-shadow: 0 8px 20px ${info.cardTint};`
                : isWarningLine
                  ? 'border-style: dashed; border-color: rgba(217, 119, 6, 0.55);'
                  : ''
            }"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <span
                class="w-8 h-8 rounded-xl flex items-center justify-center text-base font-black text-white shrink-0 shadow-xs"
                style="background: ${info.mercuryBg};"
              >
                ${lv}
              </span>
              <div class="min-w-0">
                <div class="text-sm sm:text-base font-black text-slate-800 truncate">
                  ${lv} 分｜${info.title}
                </div>
                <div class="text-[11px] sm:text-xs font-bold" style="color: ${info.accentText};">
                  ${info.badge}
                </div>
              </div>
            </div>
            <span class="text-xs font-black text-slate-400 shrink-0">
              ${isActive ? '◀ 目前' : ''}
            </span>
          </button>
        `;
      })
      .join('');
  }

  function updateMeterUI(previewPercent = null) {
    const em = getActiveEmotion();
    const info = getLevelInfo(activeEmotionId, currentLevel);

    // 1. 溫度計軌道與水銀柱（保持 DOM 穩定讓高度動畫平滑）
    const trackEl = container.querySelector('#thermo-track');
    const mercuryEl = container.querySelector('#thermo-mercury');
    const bulbEl = container.querySelector('#thermo-bulb');
    const bulbScoreEl = container.querySelector('#thermo-bulb-score');

    if (trackEl && mercuryEl && bulbEl && bulbScoreEl) {
      const targetPct = previewPercent !== null ? previewPercent : currentLevel * 20;
      mercuryEl.classList.toggle('is-dragging', previewPercent !== null);
      mercuryEl.classList.toggle('is-cooling', isCooling);
      mercuryEl.style.height = `${targetPct}%`;
      mercuryEl.style.background = info.mercuryBg;
      mercuryEl.style.boxShadow = info.glowShadow;

      bulbEl.style.background = info.bulbBg;
      bulbEl.style.boxShadow = info.glowShadow;
      bulbScoreEl.textContent = `${currentLevel}`;

      trackEl.classList.remove('level-3-glow', 'level-4-glow', 'level-5-glow');
      if (currentLevel >= 3) {
        trackEl.classList.add(`level-${currentLevel}-glow`);
      }
    }

    // 2. 1～5 分按鈕列表
    renderScaleButtons();

    // 3. 角色頭像與動態（4 分輕微顫抖 / 5 分脈衝光暈）
    const avatarWrap = container.querySelector('#thermo-avatar-wrap');
    if (avatarWrap) {
      avatarWrap.innerHTML = renderCharacterAvatarHtml(
        em,
        'w-20 h-20 sm:w-24 sm:h-24',
        'rounded-3xl',
        'border-4 border-white',
        currentLevel >= 4 ? 'thermo-avatar-tremble' : '',
      );
    }

    // 4. 狀態卡片與身體訊號文字
    const statusBox = container.querySelector('#thermo-status-box');
    if (statusBox) {
      statusBox.style.background = `linear-gradient(145deg, ${info.cardTint}, rgba(255,255,255,0.88))`;
      statusBox.style.borderColor = info.borderTint;
    }

    const roleNameEl = container.querySelector('#thermo-active-role-name');
    const levelTitleEl = container.querySelector('#thermo-level-title');
    const levelBadgeEl = container.querySelector('#thermo-level-badge');
    const bodySignalEl = container.querySelector('#thermo-body-signal');

    if (roleNameEl) {
      roleNameEl.innerHTML = em.rubyName;
      roleNameEl.style.color = em.textColor;
    }
    if (levelTitleEl) {
      levelTitleEl.textContent = `${currentLevel} 分｜${info.title}`;
      levelTitleEl.style.color = info.accentText;
    }
    if (levelBadgeEl) {
      levelBadgeEl.textContent = info.badge;
      levelBadgeEl.style.color = info.accentText;
      levelBadgeEl.style.borderColor = info.borderTint;
    }
    if (bodySignalEl) {
      bodySignalEl.textContent = info.signal;
    }

    // 5. 降溫預告按鈕（3～5 分顯示）與降溫後提示
    const cooldownBtn = container.querySelector('#thermo-cooldown-btn');
    const cooldownNote = container.querySelector('#thermo-cooldown-note');
    if (cooldownBtn) {
      cooldownBtn.classList.toggle('hidden', currentLevel < 3);
    }
    if (cooldownNote) {
      cooldownNote.classList.toggle('hidden', !showCooldownHint);
    }
  }

  function updateScenarioVoteSummary() {
    const summaryEl = container.querySelector('#thermo-vote-summary');
    if (!summaryEl) return;
    const em = getActiveEmotion();
    const info = getLevelInfo(activeEmotionId, currentLevel);
    summaryEl.innerHTML = `
      <span class="font-bold text-slate-600">目前溫度計刻度：</span>
      <span class="font-black" style="color: ${em.textColor};">${em.rubyName}</span>
      <span class="font-black px-2.5 py-0.5 rounded-full bg-white border border-slate-200" style="color: ${info.accentText};">
        ${currentLevel} 分・${info.title}
      </span>
    `;
  }

  function renderScenarioPanel() {
    const selectorEl = container.querySelector('#thermo-scene-selector');
    const storyCardEl = container.querySelector('#thermo-scenario-card');
    const analysisWrapEl = container.querySelector('#thermo-analysis-wrap');
    const revealBtn = container.querySelector('#thermo-reveal-btn');
    if (!selectorEl || !storyCardEl || !analysisWrapEl || !revealBtn) return;

    selectorEl.innerHTML = SCENARIOS.map((sc, idx) => {
      const isCurrent = idx === currentScenarioIdx;
      return `
        <button
          type="button"
          data-thermo-scene="${idx}"
          class="liquid-pill ${isCurrent ? 'active-tab' : ''} px-2.5 py-2 rounded-2xl text-xs sm:text-sm font-black truncate cursor-pointer text-center"
        >
          ${sc.shortTitle}
        </button>
      `;
    }).join('');

    const sc = SCENARIOS[currentScenarioIdx];
    const t = sc.thermometer;
    const suggestedEm = EMOTIONS.find((e) => e.id === t.suggestedEmotion) || getActiveEmotion();
    const suggestedInfo = getLevelInfo(suggestedEm.id, t.suggestedLevel);

    storyCardEl.innerHTML = `
      <div class="flex items-center justify-between gap-2 mb-2">
        <span class="px-3 py-1 rounded-full text-xs font-black bg-white/85 border border-slate-300 text-slate-700">
          步驟 ① 看故事，用手比出 1～5 分
        </span>
        <span class="text-xs font-black text-slate-500">${sc.id} / ${SCENARIOS.length}</span>
      </div>
      <h4 class="text-lg sm:text-xl font-black text-slate-800 mb-2">${sc.title}</h4>
      <p class="story-block text-base sm:text-lg font-bold text-slate-800">${sc.story}</p>
    `;

    updateScenarioVoteSummary();

    revealBtn.innerHTML = isAnalysisOpen
      ? '<span>🔽</span><span>收合偵探溫度分析</span>'
      : '<span>🔍</span><span>揭曉偵探溫度分析</span>';

    if (isAnalysisOpen) {
      analysisWrapEl.classList.remove('hidden');
      analysisWrapEl.innerHTML = `
        <div
          class="rounded-3xl p-4 sm:p-5 border-2 animate-pop flex flex-col gap-3"
          style="background: linear-gradient(145deg, ${suggestedInfo.cardTint}, rgba(255,255,255,0.9)); border-color: ${suggestedInfo.borderTint};"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              ${renderCharacterAvatarHtml(suggestedEm, 'w-12 h-12', 'rounded-xl', 'border-2 border-white')}
              <div>
                <div class="text-xs font-black text-slate-600">偵探建議溫度</div>
                <div class="text-lg sm:text-xl font-black" style="color: ${suggestedInfo.accentText};">
                  <span style="color: ${suggestedEm.textColor};">${suggestedEm.rubyName}</span>
                  ・${t.suggestedLevel} 分（${suggestedInfo.title}）
                </div>
              </div>
            </div>
            <button
              type="button"
              data-apply-suggested="true"
              class="liquid-pill px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black cursor-pointer"
            >
              🌡️ 套用到左側溫度計
            </button>
          </div>

          <div class="rounded-2xl p-3 bg-white/85 border border-slate-200/90">
            <div class="text-xs font-black text-slate-500 mb-0.5">👀 萊莉當下的身體訊號</div>
            <div class="text-sm sm:text-base font-bold text-slate-800">${t.bodySignal}</div>
          </div>

          <div class="rounded-2xl p-3 bg-white/85 border border-slate-200/90">
            <div class="text-xs font-black text-slate-500 mb-0.5">💡 為什麼是這個分數？</div>
            <p class="story-block text-sm sm:text-base font-bold text-slate-800">${t.levelReason}</p>
          </div>
        </div>
      `;
    } else {
      analysisWrapEl.classList.add('hidden');
      analysisWrapEl.innerHTML = '';
    }
  }

  function bindPointerDrag() {
    const track = container.querySelector('#thermo-track');
    if (!track) return;

    function computeFromClientY(clientY) {
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (rect.bottom - clientY) / rect.height));
      const pct = Math.max(12, Math.min(100, ratio * 100));
      const snapped = Math.max(1, Math.min(5, Math.ceil(ratio * 5) || 1));
      return { pct, snapped };
    }

    track.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      isDragging = true;
      track.setPointerCapture(e.pointerId);
      const { pct, snapped } = computeFromClientY(e.clientY);
      if (snapped !== currentLevel) {
        currentLevel = snapped;
        playSound(`thermo-${snapped}`);
        if (snapped === 5) triggerLevelFiveShake();
      }
      isCooling = false;
      if (snapped >= 3) showCooldownHint = false;
      updateMeterUI(pct);
      updateScenarioVoteSummary();
      syncAmbientBackground();
    });

    track.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const { pct, snapped } = computeFromClientY(e.clientY);
      if (snapped !== currentLevel) {
        currentLevel = snapped;
        playSound(`thermo-${snapped}`);
        if (snapped === 5) triggerLevelFiveShake();
        if (snapped >= 3) showCooldownHint = false;
        updateScenarioVoteSummary();
        syncAmbientBackground();
      }
      updateMeterUI(pct);
    });

    function finishDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      if (track.hasPointerCapture(e.pointerId)) {
        track.releasePointerCapture(e.pointerId);
      }
      // 放開後平滑吸附到 1～5 整數刻度
      updateMeterUI(null);
    }

    track.addEventListener('pointerup', finishDrag);
    track.addEventListener('pointercancel', finishDrag);
  }

  function bindEvents() {
    container.addEventListener('click', (e) => {
      const roleBtn = e.target.closest('[data-thermo-role]');
      if (roleBtn) {
        setEmotion(roleBtn.dataset.thermoRole);
        return;
      }

      const scaleBtn = e.target.closest('[data-thermo-level]');
      if (scaleBtn) {
        setLevel(Number(scaleBtn.dataset.thermoLevel));
        return;
      }

      if (e.target.closest('#thermo-cooldown-btn')) {
        triggerCooldown();
        return;
      }

      const sceneBtn = e.target.closest('[data-thermo-scene]');
      if (sceneBtn) {
        selectScenario(Number(sceneBtn.dataset.thermoScene));
        return;
      }

      if (e.target.closest('#thermo-reveal-btn')) {
        isAnalysisOpen = !isAnalysisOpen;
        playSound(isAnalysisOpen ? 'clue' : 'tap');
        renderScenarioPanel();
        return;
      }

      if (e.target.closest('[data-apply-suggested]')) {
        const sc = SCENARIOS[currentScenarioIdx];
        if (sc?.thermometer) {
          activeEmotionId = sc.thermometer.suggestedEmotion || activeEmotionId;
          renderRoleButtons();
          setLevel(sc.thermometer.suggestedLevel);
        }
      }
    });

    bindPointerDrag();
  }

  function mount() {
    if (mounted) return;
    mounted = true;

    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- 左側：1～5 分動態情緒溫度計（對齊簡報 P.70） -->
        <section
          id="thermo-meter-card"
          class="lg:col-span-7 liquid-glass-elevated rounded-3xl p-5 sm:p-6 flex flex-col gap-5"
        >
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-300/70">
            <div>
              <h2 class="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2">
                <span>🌡️</span>
                <span>情緒溫度計（1～5 分）</span>
              </h2>
              <p class="text-xs sm:text-sm text-slate-600 font-bold mt-0.5">
                拖曳左邊水銀柱或點擊數字按鈕，觀察身體訊號的變化！
              </p>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-black bg-white/85 border border-slate-300 text-slate-700 self-start sm:self-auto">
              支援拖曳 ＆ 點擊
            </span>
          </div>

          <!-- 角色切換列 -->
          <div class="flex flex-col gap-2">
            <span class="text-xs font-black text-slate-600">🎭 切換體驗不同情緒角色：</span>
            <div id="thermo-role-dock" class="flex flex-wrap gap-1.5"></div>
          </div>

          <!-- 溫度計本體 ＋ 1～5 分大按鈕 -->
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <!-- 直立液態溫度計 -->
            <div class="sm:col-span-4 flex flex-col items-center justify-center py-2">
              <div class="relative flex flex-col items-center">
                <div id="thermo-track" class="thermo-track" role="slider" aria-label="情緒溫度計強度" aria-valuemin="1" aria-valuemax="5">
                  <div class="thermo-track-inner">
                    <div id="thermo-mercury" class="thermo-mercury" style="height: 20%;"></div>
                  </div>
                  <div class="thermo-warning-line" title="3 分黃燈警告線"></div>
                </div>
                <div id="thermo-bulb" class="thermo-bulb">
                  <span id="thermo-bulb-score" class="text-2xl font-black text-white drop-shadow">1</span>
                </div>
              </div>
              <span class="mt-2.5 text-xs font-black text-slate-500">
                ↕️ 上下拖曳調整溫度
              </span>
            </div>

            <!-- 1～5 分刻度按鈕 -->
            <div id="thermo-scale-buttons" class="sm:col-span-8 flex flex-col gap-2"></div>
          </div>

          <!-- 角色表情與身體訊號即時回饋卡 -->
          <div
            id="thermo-status-box"
            class="rounded-3xl p-4 sm:p-5 border-2 transition-all duration-300 flex flex-col sm:flex-row items-center gap-4"
          >
            <div id="thermo-avatar-wrap" class="shrink-0"></div>
            <div class="flex-1 text-center sm:text-left min-w-0">
              <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                <span id="thermo-active-role-name" class="text-2xl sm:text-3xl font-black"></span>
                <span
                  id="thermo-level-badge"
                  class="px-3 py-0.5 rounded-full text-xs sm:text-sm font-black bg-white/90 border"
                ></span>
              </div>
              <div id="thermo-level-title" class="text-lg sm:text-xl font-black mb-1"></div>
              <div class="text-sm sm:text-base font-bold text-slate-700 bg-white/75 rounded-2xl px-3.5 py-2 border border-white">
                🫧 身體訊號：<span id="thermo-body-signal"></span>
              </div>
            </div>
          </div>

          <!-- 第 3 週降溫預告彩蛋區（3～5 分出現） -->
          <div class="flex flex-col items-center gap-2">
            <button
              id="thermo-cooldown-btn"
              type="button"
              class="hidden specular-sweep relative overflow-hidden w-full sm:w-auto px-6 py-3 rounded-2xl text-base sm:text-lg font-black text-sky-950 bg-gradient-to-r from-sky-200 via-cyan-100 to-emerald-200 border border-sky-400/60 shadow-[0_10px_24px_rgba(14,165,233,0.2)] hover:scale-105 active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-2"
            >
              <span>❄️</span>
              <span>試著降溫（變回 2 分）</span>
            </button>
            <div
              id="thermo-cooldown-note"
              class="hidden w-full rounded-2xl px-4 py-2.5 bg-sky-500/10 border border-sky-500/30 text-center text-sm sm:text-base font-bold text-sky-900 animate-pop"
            >
              🌬️ 呼～溫度慢慢降回 2 分了！下週（第 3 週）我們要來學超好用的「降溫大法」哦！
            </div>
          </div>
        </section>

        <!-- 右側：「幫萊莉量量看」情境實戰（對齊簡報 P.71） -->
        <section class="lg:col-span-5 liquid-glass rounded-3xl p-5 sm:p-6 flex flex-col gap-4">
          <div class="pb-3 border-b border-slate-300/70">
            <h2 class="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2">
              <span>🕵️</span>
              <span>幫萊莉量量看</span>
            </h2>
            <p class="text-xs sm:text-sm text-slate-600 font-bold mt-0.5">
              載入夢境電影院 6 幕劇情，全班一起比出 1～5 分再揭曉！
            </p>
          </div>

          <!-- 情境切換器 -->
          <div>
            <div class="text-xs font-black text-slate-600 mb-2">🎞️ 選擇情境劇本</div>
            <div id="thermo-scene-selector" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2"></div>
          </div>

          <!-- 步驟 ① 故事卡 -->
          <div
            id="thermo-scenario-card"
            class="liquid-glass-elevated rounded-3xl p-4 sm:p-5 border border-white"
          ></div>

          <!-- 步驟 ② 左側投票即時同步 -->
          <div class="rounded-2xl p-3.5 bg-white/75 border border-slate-300/80 flex flex-col gap-1.5">
            <span class="text-xs font-black text-slate-500">步驟 ② 在左邊量出全班投票分數</span>
            <div id="thermo-vote-summary" class="text-sm sm:text-base flex flex-wrap items-center gap-1.5"></div>
          </div>

          <!-- 步驟 ③ 揭曉分析 -->
          <button
            id="thermo-reveal-btn"
            type="button"
            class="specular-sweep relative overflow-hidden w-full py-3.5 px-5 rounded-2xl text-base sm:text-lg font-black text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 border border-white/70 shadow-[0_10px_24px_rgba(99,102,241,0.28)] hover:scale-[1.02] active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-2"
          >
            <span>🔍</span>
            <span>揭曉偵探溫度分析</span>
          </button>

          <div id="thermo-analysis-wrap" class="hidden"></div>
        </section>
      </div>
    `;

    bindEvents();
    renderRoleButtons();
    selectScenario(0, true);
    setLevel(1, { silent: true });
  }

  function onActivate() {
    mount();
    syncAmbientBackground();
  }

  return {
    mount,
    onActivate,
  };
}
