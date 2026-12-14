import './styles/liquid-glass.css';
import { registerSW } from 'virtual:pwa-register';
import { EMOTIONS } from './data/emotions.js';
import { SCENARIOS } from './data/scenarios.js';
import {
  getSlotComboScenarios,
  getSingleSlotScenarios,
  formatEmotionRubyInText,
} from './data/slotScenarios.js';
import { isSoundEnabled, setSoundEnabled, playSound } from './utils/sound.js';
import { renderCharacterAvatarHtml, updateAmbientOrbs } from './utils/ui.js';
import { createThermometerModule } from './modules/thermometer.js';

registerSW({ immediate: true });

/* =====================================================================
   1. APPLICATION STATE
   ===================================================================== */
let currentMode = 'cinema'; // 'dictionary' | 'cinema' | 'thermometer' | 'slot'
let currentSceneIndex = 0;
let activeHand = 'left'; // 'left' | 'right'
let leftEmotion = null;
let rightEmotion = null;
const completedScenes = new Set();
let isSpinning = false;
let slotSubMode = 'single'; // 'single' | 'double'
let slotSingleEmotion = EMOTIONS[0];
let slotLeftEmotion = EMOTIONS[0];
let slotRightEmotion = EMOTIONS[4];
let isSlotScenarioOpen = false;
let countdownTimer = null;

const thermometerModule = createThermometerModule({
  containerId: 'view-thermometer',
});

/* =====================================================================
   2. SOUND TOGGLE & MODE SWITCHING
   ===================================================================== */
function toggleSound() {
  const next = setSoundEnabled(!isSoundEnabled());
  const icon = document.getElementById('sound-icon');
  const label = document.getElementById('sound-label');
  if (next) {
    icon.textContent = '🔊';
    label.textContent = '音效開';
    playSound('tap');
  } else {
    icon.textContent = '🔇';
    label.textContent = '音效關';
  }
}

function switchMode(mode) {
  playSound('tap');
  currentMode = mode;

  ['dictionary', 'cinema', 'thermometer', 'slot'].forEach((m) => {
    const tab = document.getElementById(`tab-${m}`);
    const view = document.getElementById(`view-${m}`);
    if (!tab || !view) return;
    if (m === mode) {
      tab.classList.add('active-tab');
      view.classList.remove('hidden');
      view.classList.add('flex');
    } else {
      tab.classList.remove('active-tab');
      view.classList.add('hidden');
      view.classList.remove('flex');
    }
  });

  if (mode === 'cinema') {
    updateAmbientOrbs(leftEmotion?.orbColor, rightEmotion?.orbColor);
  } else if (mode === 'thermometer' && thermometerModule) {
    thermometerModule.onActivate();
  } else if (mode === 'slot') {
    syncSlotAmbientOrbs();
  }
}

/* =====================================================================
   3. MODE 1: 動作約定圖鑑 (Gesture Dictionary & Warm-up)
   ===================================================================== */
function renderDictionary() {
  const grid = document.getElementById('dictionary-grid');
  grid.innerHTML = EMOTIONS.map(
    (em) => `
    <button
      type="button"
      data-emotion-id="${em.id}"
      class="glass-card-interactive specular-sweep relative overflow-hidden liquid-glass rounded-3xl p-4 sm:p-5 text-left flex items-center gap-4 cursor-pointer group"
      style="border-color: ${em.borderTint};"
    >
      <div class="transition-transform duration-300 group-hover:scale-105 shrink-0">
        ${renderCharacterAvatarHtml(em, 'w-20 h-20 sm:w-24 sm:h-24', 'rounded-2xl', 'border-2 border-white')}
      </div>

      <div class="flex-1 min-w-0">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xl sm:text-2xl font-black" style="color: ${em.textColor};">${em.rubyName}</span>
          <span class="text-[11px] font-black px-2 py-0.5 rounded-full bg-white/85 text-slate-700 border border-slate-300/80">
            🖐️ 單手約定動作
          </span>
        </div>

        <div class="mt-2 px-3 py-1.5 rounded-xl bg-white/85 border border-slate-200/95 text-sm sm:text-base font-black text-slate-800 inline-flex items-center gap-1.5 shadow-xs">
          <span>${em.handEmoji}</span>
          <span>${em.gestureTitle}</span>
        </div>

        <p class="mt-1.5 text-xs sm:text-sm text-slate-600 font-medium leading-snug line-clamp-2">
          ${em.gestureDesc}
        </p>
      </div>
    </button>
  `,
  ).join('');
}

function openCharacterModal(emotionId) {
  const em = EMOTIONS.find((e) => e.id === emotionId);
  if (!em) return;
  playSound('select');
  updateAmbientOrbs(em.orbColor, em.orbColor);

  const modal = document.getElementById('character-modal');
  const card = document.getElementById('character-modal-card');

  card.innerHTML = `
    <button
      type="button"
      data-close-modal="true"
      class="absolute top-4 right-4 w-10 h-10 rounded-full liquid-pill flex items-center justify-center text-lg font-black cursor-pointer"
      aria-label="關閉"
    >✕</button>

    <div class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs sm:text-sm font-black bg-white/85 border border-slate-300 text-slate-700 mb-3">
      <span>🖐️</span>
      <span>單手動作示範</span>
    </div>

    <div class="flex justify-center mb-3">
      ${renderCharacterAvatarHtml(em, 'w-32 h-32 sm:w-36 sm:h-36', 'rounded-3xl', 'border-4 border-white')}
    </div>

    <h3 class="text-3xl sm:text-4xl font-black mb-1" style="color: ${em.textColor};">${em.rubyName}</h3>
    <p class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">${em.en}</p>

    <div class="rounded-3xl p-4 sm:p-5 bg-white/85 border border-slate-200/95 mb-3 text-center">
      <div class="text-2xl sm:text-3xl font-black text-slate-800 flex items-center justify-center gap-2">
        <span>${em.handEmoji}</span>
        <span>${em.gestureTitle}</span>
      </div>
      <p class="mt-2 text-base sm:text-lg font-bold text-slate-700 leading-relaxed">
        ${em.gestureDesc}
      </p>
    </div>

    <div class="rounded-2xl px-4 py-2.5 bg-white/70 border border-slate-200/80 text-sm sm:text-base font-bold text-slate-700 mb-4">
      😊 搭配表情：${em.faceCue}
    </div>

    <div class="flex flex-col sm:flex-row gap-2.5">
      <button
        type="button"
        data-assign-emotion="${em.id}"
        data-assign-hand="left"
        class="flex-1 py-3 rounded-2xl text-base sm:text-lg font-black text-slate-800 bg-white/90 hover:bg-white border border-slate-300 transition-all cursor-pointer shadow-sm"
      >
        🤚 放到左手按鈕練習
      </button>
      <button
        type="button"
        data-assign-emotion="${em.id}"
        data-assign-hand="right"
        class="flex-1 py-3 rounded-2xl text-base sm:text-lg font-black text-white bg-slate-800 hover:bg-slate-700 transition-all cursor-pointer shadow-md"
      >
        ✋ 放到右手按鈕練習
      </button>
    </div>
  `;

  modal.classList.remove('hidden');
}

function assignEmotionFromModal(emotionId, hand) {
  const em = EMOTIONS.find((e) => e.id === emotionId);
  if (!em) return;
  if (hand === 'left') {
    leftEmotion = em;
    activeHand = 'right';
  } else {
    rightEmotion = em;
    activeHand = 'left';
  }
  document.getElementById('character-modal').classList.add('hidden');
  switchMode('cinema');
  updateHandSlotsUI();
  updateAmbientOrbs(leftEmotion?.orbColor, rightEmotion?.orbColor);
  playSound('victory');
  launchConfetti(45);
}

function closeCharacterModal() {
  playSound('tap');
  document.getElementById('character-modal').classList.add('hidden');
}

/* =====================================================================
   4. MODE 2: 夢境電影院挑戰 (6 Scenarios & Two-Hand Console)
   ===================================================================== */
function renderSceneSelector() {
  const container = document.getElementById('scene-selector');
  container.innerHTML = SCENARIOS.map((sc, idx) => {
    const isCurrent = idx === currentSceneIndex;
    const isDone = completedScenes.has(sc.id);
    return `
      <button
        type="button"
        data-scene-index="${idx}"
        class="liquid-pill ${isCurrent ? 'active-tab' : ''} px-3 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer text-center"
      >
        <span>${isDone ? '✅' : '🎬'}</span>
        <span class="truncate">${sc.shortTitle}</span>
      </button>
    `;
  }).join('');

  document.getElementById('progress-badge').textContent =
    `已完成 ${completedScenes.size} / ${SCENARIOS.length} 幕`;
}

function selectScene(index, silent = false) {
  if (!silent) playSound('tap');
  currentSceneIndex = index;
  const sc = SCENARIOS[index];

  document.getElementById('scene-title').textContent = sc.title;
  document.getElementById('scene-story').textContent = sc.story;
  document.getElementById('scene-clues').textContent = sc.clues;

  document.getElementById('clue-drawer').classList.add('hidden');
  document.getElementById('clue-chevron').style.transform = 'rotate(0deg)';
  document.getElementById('reveal-panel').classList.add('hidden');
  document.getElementById('selection-hint').classList.add('hidden');

  clearHands(true);
  renderSceneSelector();
}

function toggleClueDrawer() {
  const drawer = document.getElementById('clue-drawer');
  const chevron = document.getElementById('clue-chevron');
  const isHidden = drawer.classList.contains('hidden');
  if (isHidden) {
    playSound('clue');
    drawer.classList.remove('hidden');
    chevron.style.transform = 'rotate(180deg)';
  } else {
    playSound('tap');
    drawer.classList.add('hidden');
    chevron.style.transform = 'rotate(0deg)';
  }
}

function renderEmotionDock() {
  const dock = document.getElementById('emotion-dock');
  dock.innerHTML = EMOTIONS.map(
    (em) => `
    <button
      type="button"
      data-emotion-id="${em.id}"
      class="glass-card-interactive liquid-glass rounded-2xl p-2 sm:p-2.5 flex flex-col items-center justify-center gap-1 cursor-pointer text-center"
      style="border-color: ${em.borderTint};"
    >
      ${renderCharacterAvatarHtml(em, 'w-12 h-12 sm:w-14 sm:h-14', 'rounded-xl', 'border-2 border-white')}
      <span class="text-sm sm:text-base font-black leading-tight mt-0.5" style="color: ${em.textColor};">${em.rubyName}</span>
      <span class="text-[11px] text-slate-600 font-bold">${em.handEmoji} ${em.gestureTitle}</span>
    </button>
  `,
  ).join('');
}

function setActiveHand(hand) {
  playSound('tap');
  activeHand = hand;
  updateHandSlotsUI();
}

function pickEmotionForConsole(emotionId) {
  const em = EMOTIONS.find((e) => e.id === emotionId);
  if (!em) return;
  playSound('select');
  document.getElementById('selection-hint').classList.add('hidden');

  if (activeHand === 'left') {
    leftEmotion = em;
    activeHand = 'right';
  } else {
    rightEmotion = em;
    activeHand = 'left';
  }

  updateHandSlotsUI();
  updateAmbientOrbs(leftEmotion?.orbColor, rightEmotion?.orbColor);
}

function clearHands(silent = false) {
  if (!silent) playSound('tap');
  leftEmotion = null;
  rightEmotion = null;
  activeHand = 'left';
  document.getElementById('reveal-panel').classList.add('hidden');
  document.getElementById('selection-hint').classList.add('hidden');
  updateHandSlotsUI();
  updateAmbientOrbs(null, null);
}

function updateHandSlotsUI() {
  const slotLeft = document.getElementById('slot-left');
  const slotRight = document.getElementById('slot-right');
  const leftBadge = document.getElementById('left-active-badge');
  const rightBadge = document.getElementById('right-active-badge');

  if (activeHand === 'left') {
    slotLeft.classList.add('slot-focused');
    slotRight.classList.remove('slot-focused');
    leftBadge.classList.remove('hidden');
    rightBadge.classList.add('hidden');
  } else {
    slotRight.classList.add('slot-focused');
    slotLeft.classList.remove('slot-focused');
    rightBadge.classList.remove('hidden');
    leftBadge.classList.add('hidden');
  }

  const leftContent = document.getElementById('slot-left-content');
  if (leftEmotion) {
    slotLeft.style.background = `linear-gradient(145deg, ${leftEmotion.tintBg}, rgba(255,255,255,0.82))`;
    leftContent.innerHTML = `
      <div class="animate-pop flex flex-col items-center">
        <div class="mb-2">
          ${renderCharacterAvatarHtml(leftEmotion, 'w-20 h-20 sm:w-24 sm:h-24', 'rounded-2xl', 'border-2 border-white')}
        </div>
        <div class="text-2xl sm:text-3xl font-black" style="color: ${leftEmotion.textColor};">${leftEmotion.rubyName}</div>
        <div class="mt-1.5 px-3.5 py-1 rounded-xl bg-white/85 border border-slate-200/95 text-sm sm:text-base font-black text-slate-800">
          ${leftEmotion.handEmoji} ${leftEmotion.gestureTitle}
        </div>
      </div>
    `;
  } else {
    slotLeft.style.background = '';
    leftContent.innerHTML = `
      <div class="text-4xl sm:text-5xl opacity-45 mb-2">🤚</div>
      <p class="text-base sm:text-lg font-bold text-slate-500">
        請選擇左手情緒
      </p>
    `;
  }

  const rightContent = document.getElementById('slot-right-content');
  if (rightEmotion) {
    slotRight.style.background = `linear-gradient(145deg, ${rightEmotion.tintBg}, rgba(255,255,255,0.82))`;
    rightContent.innerHTML = `
      <div class="animate-pop flex flex-col items-center">
        <div class="mb-2">
          ${renderCharacterAvatarHtml(rightEmotion, 'w-20 h-20 sm:w-24 sm:h-24', 'rounded-2xl', 'border-2 border-white')}
        </div>
        <div class="text-2xl sm:text-3xl font-black" style="color: ${rightEmotion.textColor};">${rightEmotion.rubyName}</div>
        <div class="mt-1.5 px-3.5 py-1 rounded-xl bg-white/85 border border-slate-200/95 text-sm sm:text-base font-black text-slate-800">
          ${rightEmotion.handEmoji} ${rightEmotion.gestureTitle}
        </div>
      </div>
    `;
  } else {
    slotRight.style.background = '';
    rightContent.innerHTML = `
      <div class="text-4xl sm:text-5xl opacity-45 mb-2">✋</div>
      <p class="text-base sm:text-lg font-bold text-slate-500">
        請選擇右手情緒
      </p>
    `;
  }
}

const GRID_COLS_MAP = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
};

function revealConsoleAnswer() {
  if (!leftEmotion || !rightEmotion) {
    playSound('tap');
    document.getElementById('selection-hint').classList.remove('hidden');
    return;
  }

  const sc = SCENARIOS[currentSceneIndex];
  const validSet = new Set(sc.validEmotions);
  const isMatch =
    leftEmotion.id !== rightEmotion.id &&
    validSet.has(leftEmotion.id) &&
    validSet.has(rightEmotion.id);

  const officialObjects = sc.validEmotions
    .map((id) => EMOTIONS.find((e) => e.id === id))
    .filter(Boolean);
  const panel = document.getElementById('reveal-panel');

  if (isMatch) {
    completedScenes.add(sc.id);
    renderSceneSelector();
    playSound('victory');
    launchConfetti(90);
  } else {
    playSound('clue');
  }

  const nextButtonHtml =
    currentSceneIndex < SCENARIOS.length - 1
      ? `<button
          type="button"
          data-next-scene="${currentSceneIndex + 1}"
          class="px-6 py-3 rounded-2xl text-base sm:text-lg font-black text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer shadow-md flex items-center gap-2"
        >
          <span>下一幕</span>
          <span>➡️</span>
        </button>`
      : `<button
          type="button"
          data-switch-mode="thermometer"
          class="px-6 py-3 rounded-2xl text-base sm:text-lg font-black text-slate-900 bg-amber-300 hover:bg-amber-200 border border-amber-500/50 transition-colors cursor-pointer shadow-md flex items-center gap-2"
        >
          <span>🌡️ 前往情緒溫度計</span>
        </button>`;

  const gridColsClass = GRID_COLS_MAP[officialObjects.length] || 'sm:grid-cols-2';

  panel.innerHTML = `
    <div class="flex flex-col gap-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-300/80">
        <div class="flex items-center gap-2.5">
          <span class="text-3xl">${isMatch ? '🎉' : '💡'}</span>
          <h4 class="text-xl sm:text-2xl font-black text-slate-800">
            ${isMatch ? '太棒了！大腦偵測成功！' : '很棒的想法！來看看大腦總部的答案：'}
          </h4>
        </div>
        ${nextButtonHtml}
      </div>

      <div class="grid grid-cols-1 ${gridColsClass} gap-3">
        ${officialObjects
          .map(
            (em, idx) => `
          <div
            class="rounded-2xl p-3.5 flex items-center gap-3.5 border"
            style="background: linear-gradient(135deg, ${em.tintBg}, rgba(255,255,255,0.82)); border-color: ${em.borderTint};"
          >
            ${renderCharacterAvatarHtml(em, 'w-16 h-16', 'rounded-xl', 'border-2 border-white')}
            <div>
              <div class="text-xs font-bold text-slate-600">${idx === 0 ? '🤚 左手參考' : idx === 1 ? '✋ 右手參考' : '✨ 也可以比'}</div>
              <div class="text-xl font-black" style="color: ${em.textColor};">${em.rubyName}</div>
              <div class="text-sm font-bold text-slate-700 mt-0.5">${em.handEmoji} ${em.gestureTitle}</div>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>

      <p class="story-block text-base sm:text-lg font-bold text-slate-800 bg-white/75 rounded-2xl p-4 border border-slate-200/90">
        💬 老師小總結：${sc.explanation}
      </p>
    </div>
  `;

  panel.classList.remove('hidden');
}

/* =====================================================================
   5. FULLSCREEN 3-2-1 ACTION COUNTDOWN OVERLAY
   ===================================================================== */
function startCountdown() {
  if (countdownTimer) clearInterval(countdownTimer);

  const overlay = document.getElementById('countdown-overlay');
  const numEl = document.getElementById('countdown-number');
  const subEl = document.getElementById('countdown-subtext');
  const ringEl = document.getElementById('countdown-pulse-ring');
  const circleEl = document.getElementById('countdown-circle');

  overlay.classList.remove('hidden');

  const steps = [
    { text: '3', sub: '準備好你的雙手……', sound: 'beep', isFinal: false },
    { text: '2', sub: '想一想有哪兩種心情……', sound: 'beep', isFinal: false },
    { text: '1', sub: '預備備——', sound: 'beep', isFinal: false },
    { text: '🙌', sub: '✨ 比出雙手動作！✨', sound: 'action', isFinal: true },
  ];

  let stepIdx = 0;

  function triggerStep(idx) {
    const s = steps[idx];
    playSound(s.sound);

    ringEl.classList.remove('countdown-ring');
    void ringEl.offsetWidth;
    ringEl.classList.add('countdown-ring');

    numEl.textContent = s.text;
    subEl.textContent = s.sub;

    circleEl.style.background = s.isFinal
      ? 'linear-gradient(145deg, rgba(254, 240, 138, 0.95), rgba(186, 230, 253, 0.92))'
      : '';
  }

  triggerStep(0);

  countdownTimer = setInterval(() => {
    stepIdx++;
    if (stepIdx < steps.length) {
      triggerStep(stepIdx);
    } else {
      clearInterval(countdownTimer);
      countdownTimer = null;
      setTimeout(() => {
        overlay.classList.add('hidden');
      }, 950);
    }
  }, 950);
}

/* =====================================================================
   6. MODE 4: 情緒拉霸機 (Single-Hand & Two-Hand Switchable Spinner)
   ===================================================================== */
function syncSlotAmbientOrbs() {
  if (slotSubMode === 'single') {
    updateAmbientOrbs(slotSingleEmotion?.orbColor, slotSingleEmotion?.orbColor);
  } else {
    updateAmbientOrbs(slotLeftEmotion?.orbColor, slotRightEmotion?.orbColor);
  }
}

function renderSlotReelCard(boxEl, em, animated = false, showFaceCue = false) {
  boxEl.dataset.emId = em.id;
  boxEl.innerHTML = `
    <div class="${animated ? 'animate-pop' : ''} flex flex-col items-center">
      <div class="mb-3">
        ${renderCharacterAvatarHtml(em, 'w-24 h-24 sm:w-28 sm:h-28', 'rounded-2xl', 'border-2 border-white')}
      </div>
      <div class="text-2xl sm:text-3xl font-black" style="color: ${em.textColor};">${em.rubyName}</div>
      <div class="mt-2 px-4 py-1.5 rounded-2xl bg-white/85 border border-slate-300/85 text-base sm:text-lg font-black text-slate-800">
        ${em.handEmoji} ${em.gestureTitle}
      </div>
      ${
        showFaceCue
          ? `<div class="mt-2 text-xs sm:text-sm font-bold text-slate-600">😊 搭配表情：${em.faceCue}</div>`
          : ''
      }
    </div>
  `;
}

function switchSlotSubMode(nextSubMode, silent = false) {
  if (isSpinning) return;
  if (nextSubMode !== 'single' && nextSubMode !== 'double') return;
  slotSubMode = nextSubMode;
  isSlotScenarioOpen = false;
  if (!silent) playSound('tap');

  const isSingle = slotSubMode === 'single';

  document.getElementById('slot-submode-single').classList.toggle('active-tab', isSingle);
  document.getElementById('slot-submode-double').classList.toggle('active-tab', !isSingle);

  document.getElementById('slot-mode-badge').textContent = isSingle
    ? '單一情緒暖身挑戰'
    : '複合情緒大挑戰';
  document.getElementById('slot-mode-title').textContent = isSingle
    ? '單手情緒拉霸機'
    : '雙手情緒拉霸機';
  document.getElementById('slot-mode-subtitle').textContent = isSingle
    ? '轉出一種心情，先用單手比出動作，再說說什麼時候會這樣！'
    : '轉出兩種心情，考考大家什麼時候會同時這樣！';

  const reelsGrid = document.getElementById('slot-reels-grid');
  const rightCard = document.getElementById('reel-right-card');
  const leftLabel = document.getElementById('reel-left-label');

  if (isSingle) {
    reelsGrid.className = 'w-full max-w-md grid grid-cols-1 gap-5 transition-all';
    rightCard.classList.add('hidden');
    leftLabel.textContent = '🖐️ 單手動作挑戰';
    renderSlotReelCard(document.getElementById('reel-left-box'), slotSingleEmotion, false, true);
  } else {
    reelsGrid.className = 'w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-5 transition-all';
    rightCard.classList.remove('hidden');
    leftLabel.textContent = '🤚 左手單手動作';
    renderSlotReelCard(document.getElementById('reel-left-box'), slotLeftEmotion, false, false);
    renderSlotReelCard(document.getElementById('reel-right-box'), slotRightEmotion, false, false);
  }

  document.getElementById('spin-btn-label').textContent = isSingle
    ? '轉動單手拉霸'
    : '轉動雙手拉霸';
  document.getElementById('slot-prompt-text').textContent = isSingle
    ? '💬「看到這個角色，先用一隻手比出動作！什麼時候會有這種心情？」'
    : '💬「什麼時候會同時出現這兩種心情？大家一起用雙手比出來！」';

  renderSlotScenarioPanel();
  if (currentMode === 'slot') {
    syncSlotAmbientOrbs();
  }
}

function updateSlotScenarioBtnUI() {
  const btn = document.getElementById('slot-scenario-btn');
  if (!btn) return;
  btn.innerHTML = isSlotScenarioOpen
    ? '<span>🔽</span><span>收合生活情境舉例</span>'
    : '<span>💡</span><span>看看生活情境舉例</span>';
}

function renderSlotScenarioPanel() {
  const panel = document.getElementById('slot-scenario-panel');
  if (!panel) return;

  if (!isSlotScenarioOpen) {
    panel.classList.add('hidden');
    panel.innerHTML = '';
    updateSlotScenarioBtnUI();
    return;
  }

  const isSingle = slotSubMode === 'single';
  if (isSingle && !slotSingleEmotion) return;
  if (!isSingle && (!slotLeftEmotion || !slotRightEmotion)) return;

  const scenarios = isSingle
    ? getSingleSlotScenarios(slotSingleEmotion.id)
    : getSlotComboScenarios(slotLeftEmotion.id, slotRightEmotion.id);

  const itemsHtml =
    scenarios.length > 0
      ? scenarios
          .map(
            (text, idx) => `
          <div class="rounded-2xl p-4 bg-white/85 border border-slate-200/95 shadow-xs">
            ${
              scenarios.length > 1
                ? `<div class="text-xs font-black text-indigo-700 mb-1">情境 ${idx === 0 ? '一' : idx === 1 ? '二' : idx + 1}</div>`
                : ''
            }
            <p class="story-block text-base sm:text-lg md:text-xl font-bold text-slate-800">
              ${formatEmotionRubyInText(text)}
            </p>
          </div>
        `,
          )
          .join('')
      : `<p class="text-base font-bold text-slate-600">可以請大家自由發揮想一個生活例子哦！</p>`;

  const headerPairHtml = isSingle
    ? `
      <div class="flex flex-wrap items-center gap-2.5">
        ${renderCharacterAvatarHtml(slotSingleEmotion, 'w-10 h-10', 'rounded-xl', 'border-2 border-white')}
        <span class="text-lg sm:text-xl font-black" style="color: ${slotSingleEmotion.textColor};">${slotSingleEmotion.rubyName}</span>
        <span class="text-xs sm:text-sm font-bold text-slate-600 bg-white/80 px-2.5 py-0.5 rounded-full border border-slate-200">
          ${slotSingleEmotion.handEmoji} ${slotSingleEmotion.gestureTitle}
        </span>
      </div>
    `
    : `
      <div class="flex flex-wrap items-center gap-2">
        ${renderCharacterAvatarHtml(slotLeftEmotion, 'w-10 h-10', 'rounded-xl', 'border-2 border-white')}
        <span class="text-lg sm:text-xl font-black" style="color: ${slotLeftEmotion.textColor};">${slotLeftEmotion.rubyName}</span>
        <span class="text-lg font-black text-slate-500">＋</span>
        ${renderCharacterAvatarHtml(slotRightEmotion, 'w-10 h-10', 'rounded-xl', 'border-2 border-white')}
        <span class="text-lg sm:text-xl font-black" style="color: ${slotRightEmotion.textColor};">${slotRightEmotion.rubyName}</span>
      </div>
    `;

  panel.innerHTML = `
    <div class="flex flex-col gap-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-300/75">
        ${headerPairHtml}
        <span class="px-3 py-1 rounded-full text-xs font-black bg-white/85 border border-slate-300 text-slate-700">
          💡 生活情境參考
        </span>
      </div>
      <div class="flex flex-col gap-2.5">
        ${itemsHtml}
      </div>
    </div>
  `;

  panel.classList.remove('hidden');
  updateSlotScenarioBtnUI();
}

function toggleSlotScenario() {
  if (isSpinning) return;
  isSlotScenarioOpen = !isSlotScenarioOpen;
  playSound(isSlotScenarioOpen ? 'clue' : 'tap');
  renderSlotScenarioPanel();
}

function spinSlotMachine() {
  if (isSpinning) return;
  isSpinning = true;

  const isSingle = slotSubMode === 'single';
  const leftBox = document.getElementById('reel-left-box');
  const rightBox = document.getElementById('reel-right-box');
  const spinBtn = document.getElementById('spin-btn');
  const scenarioBtn = document.getElementById('slot-scenario-btn');

  isSlotScenarioOpen = false;
  renderSlotScenarioPanel();
  if (scenarioBtn) scenarioBtn.classList.add('hidden');

  spinBtn.classList.add('opacity-60', 'pointer-events-none');
  leftBox.classList.add('reel-spinning');
  if (!isSingle) rightBox.classList.add('reel-spinning');

  // Single mode avoids repeating the exact same emotion twice in a row
  let finalSingle = EMOTIONS[0];
  let finalLeft = EMOTIONS[0];
  let finalRight = EMOTIONS[4];

  if (isSingle) {
    const candidates = EMOTIONS.filter((e) => e.id !== slotSingleEmotion?.id);
    finalSingle = candidates[Math.floor(Math.random() * candidates.length)] || EMOTIONS[0];
  } else {
    const idx1 = Math.floor(Math.random() * EMOTIONS.length);
    let idx2 = Math.floor(Math.random() * (EMOTIONS.length - 1));
    if (idx2 >= idx1) idx2++;
    finalLeft = EMOTIONS[idx1];
    finalRight = EMOTIONS[idx2];
  }

  let ticks = 0;
  const maxTicks = 18;

  const interval = setInterval(() => {
    ticks++;
    playSound('tick');

    const randL = EMOTIONS[Math.floor(Math.random() * EMOTIONS.length)];
    leftBox.innerHTML = `
      <div class="mb-2">
        ${renderCharacterAvatarHtml(randL, 'w-24 h-24', 'rounded-2xl', 'border-2 border-white')}
      </div>
      <div class="text-2xl font-black" style="color: ${randL.textColor};">${randL.rubyName}</div>
    `;

    if (!isSingle) {
      const randR = EMOTIONS[Math.floor(Math.random() * EMOTIONS.length)];
      rightBox.innerHTML = `
        <div class="mb-2">
          ${renderCharacterAvatarHtml(randR, 'w-24 h-24', 'rounded-2xl', 'border-2 border-white')}
        </div>
        <div class="text-2xl font-black" style="color: ${randR.textColor};">${randR.rubyName}</div>
      `;
    }

    if (ticks >= maxTicks) {
      clearInterval(interval);
      leftBox.classList.remove('reel-spinning');
      if (!isSingle) rightBox.classList.remove('reel-spinning');

      if (isSingle) {
        slotSingleEmotion = finalSingle;
        renderSlotReelCard(leftBox, finalSingle, true, true);
      } else {
        slotLeftEmotion = finalLeft;
        slotRightEmotion = finalRight;
        renderSlotReelCard(leftBox, finalLeft, true, false);
        renderSlotReelCard(rightBox, finalRight, true, false);
      }

      syncSlotAmbientOrbs();
      playSound('victory');
      launchConfetti(isSingle ? 40 : 55);

      spinBtn.classList.remove('opacity-60', 'pointer-events-none');
      if (scenarioBtn) scenarioBtn.classList.remove('hidden');
      isSpinning = false;
    }
  }, 85);
}

/* =====================================================================
   7. CELEBRATORY CONFETTI PARTICLE SYSTEM
   ===================================================================== */
const confettiCanvas = document.getElementById('confetti-canvas');
const cCtx = confettiCanvas.getContext('2d');
let confettiPieces = [];
let confettiAnimId = null;

function resizeConfettiCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

function launchConfetti(count = 70) {
  resizeConfettiCanvas();
  const palette = [
    '#FACC15',
    '#38BDF8',
    '#F87171',
    '#C084FC',
    '#4ADE80',
    '#FB923C',
    '#F472B6',
    '#2DD4BF',
  ];

  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: confettiCanvas.width * (0.2 + Math.random() * 0.6),
      y: confettiCanvas.height * 0.45,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 14 - 5,
      size: Math.random() * 9 + 6,
      color: palette[Math.floor(Math.random() * palette.length)],
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 14,
      alpha: 1,
    });
  }

  if (!confettiAnimId) {
    animateConfetti();
  }
}

function animateConfetti() {
  cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  confettiPieces.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.42;
    p.vx *= 0.985;
    p.rotation += p.vRot;
    p.alpha -= 0.011;

    if (p.alpha > 0) {
      cCtx.save();
      cCtx.globalAlpha = Math.max(0, p.alpha);
      cCtx.translate(p.x, p.y);
      cCtx.rotate((p.rotation * Math.PI) / 180);
      cCtx.fillStyle = p.color;
      cCtx.beginPath();
      cCtx.roundRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65, 3);
      cCtx.fill();
      cCtx.restore();
    }
  });

  confettiPieces = confettiPieces.filter(
    (p) => p.alpha > 0 && p.y < confettiCanvas.height + 40,
  );

  if (confettiPieces.length > 0) {
    confettiAnimId = requestAnimationFrame(animateConfetti);
  } else {
    confettiAnimId = null;
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}

/* =====================================================================
   8. EVENT BINDING & INITIALIZATION
   ===================================================================== */
function bindEvents() {
  window.addEventListener('resize', resizeConfettiCanvas);

  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => switchMode(btn.dataset.mode));
  });

  document.getElementById('sound-toggle-btn').addEventListener('click', toggleSound);

  document.getElementById('dictionary-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-emotion-id]');
    if (btn) openCharacterModal(btn.dataset.emotionId);
  });

  const modal = document.getElementById('character-modal');
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-close-modal]')) {
      closeCharacterModal();
      return;
    }
    const assignBtn = e.target.closest('[data-assign-emotion]');
    if (assignBtn) {
      assignEmotionFromModal(assignBtn.dataset.assignEmotion, assignBtn.dataset.assignHand);
    }
  });

  document.getElementById('scene-selector').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-scene-index]');
    if (btn) selectScene(Number(btn.dataset.sceneIndex));
  });

  document.getElementById('clue-toggle-btn').addEventListener('click', toggleClueDrawer);
  document.getElementById('countdown-start-btn').addEventListener('click', startCountdown);
  document.getElementById('clear-hands-btn').addEventListener('click', () => clearHands(false));
  document.getElementById('slot-left').addEventListener('click', () => setActiveHand('left'));
  document.getElementById('slot-right').addEventListener('click', () => setActiveHand('right'));
  document.getElementById('reveal-btn').addEventListener('click', revealConsoleAnswer);

  document.getElementById('emotion-dock').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-emotion-id]');
    if (btn) pickEmotionForConsole(btn.dataset.emotionId);
  });

  document.getElementById('reveal-panel').addEventListener('click', (e) => {
    const nextBtn = e.target.closest('[data-next-scene]');
    if (nextBtn) {
      selectScene(Number(nextBtn.dataset.nextScene));
      return;
    }
    const modeBtn = e.target.closest('[data-switch-mode]');
    if (modeBtn) {
      switchMode(modeBtn.dataset.switchMode);
    }
  });

  document.querySelectorAll('[data-slot-submode]').forEach((btn) => {
    btn.addEventListener('click', () => switchSlotSubMode(btn.dataset.slotSubmode));
  });
  document.getElementById('spin-btn').addEventListener('click', spinSlotMachine);
  document.getElementById('slot-scenario-btn').addEventListener('click', toggleSlotScenario);
}

function initApp() {
  resizeConfettiCanvas();
  bindEvents();
  renderDictionary();
  renderEmotionDock();
  selectScene(0, true);
  switchSlotSubMode('single', true);
}

initApp();
