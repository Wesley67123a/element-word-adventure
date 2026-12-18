import './styles/main.css';
import * as THREE from 'three';

import { GameState } from './game/gameState.js';
import { LEVELS } from './game/levels.js';
import { ELEMENTS, getElementInfo } from './game/elements.js';
import { loadPbrTextures } from './three/textures.js';
import { createLabEnvMap } from './three/ancientPbrTextures.js';
import { buildFairytaleWorld, GATE_POS, PLAYER_SPAWN_Z, resolveWorldCollision } from './three/worldBuilder.js';
import { buildGateAndClueArea } from './three/gateAndClues.js';
import { ElementCardManager } from './three/elementCards.js';
import { createPostProcessingPipeline } from './three/postProcessing.js';
import { SoundEngine } from './audio/soundEngine.js';
import { Confetti2DOverlay } from './ui/confetti2d.js';
import { MiniRadar } from './ui/radar.js';

// =========================================================================
// 1. DOM REFERENCES & CORE ENGINES
// =========================================================================
const canvas = document.getElementById('game-canvas');
const confettiCanvas = document.getElementById('confetti-canvas');
const hudEl = document.getElementById('hud');
const levelBadgeEl = document.getElementById('level-badge');
const attemptsLeftEl = document.getElementById('attempts-left');
const keysCountEl = document.getElementById('keys-count');
const riddleTextEl = document.getElementById('riddle-text');
const passwordPanelEl = document.getElementById('password-panel');
const passwordSlotsEl = document.getElementById('password-slots');
const collectedStripEl = document.getElementById('collected-strip');
const btnSubmit = document.getElementById('btn-submit');
const hintBannerEl = document.getElementById('hint-banner');
const reticleRingEl = document.getElementById('reticle-ring');
const lockPromptEl = document.getElementById('lock-prompt');
const pullShortcutPillEl = document.getElementById('pull-shortcut-pill');
const pullShortcutSymbolEl = document.getElementById('pull-shortcut-symbol');
const btnEnterPortal = document.getElementById('btn-enter-portal');

const scienceToastEl = document.getElementById('science-toast');
const toastBadgeEl = document.getElementById('toast-badge');
const toastNumEl = document.getElementById('toast-num');
const toastSymEl = document.getElementById('toast-sym');
const toastNameEl = document.getElementById('toast-name');
const toastStatusEl = document.getElementById('toast-status');
const toastFactEl = document.getElementById('toast-fact');

const startOverlay = document.getElementById('start-overlay');
const clearOverlay = document.getElementById('clear-overlay');
const levelModal = document.getElementById('level-modal');
const levelSelectGrid = document.getElementById('level-select-grid');
const failOverlay = document.getElementById('fail-overlay');
const victoryOverlay = document.getElementById('victory-overlay');

const clearTitleEl = document.getElementById('clear-title');
const clearWordBannerEl = document.getElementById('clear-word-banner');
const clearElementsListEl = document.getElementById('clear-elements-list');
const clearCountdownEl = document.getElementById('clear-countdown');
const victoryGridEl = document.getElementById('victory-elements-grid');

const btnStart = document.getElementById('btn-start');
const btnHint = document.getElementById('btn-hint');
const btnUndo = document.getElementById('btn-undo');
const btnReset = document.getElementById('btn-reset');
const btnMute = document.getElementById('btn-mute');
const btnQuality = document.getElementById('btn-quality');
const qualityLabelEl = document.getElementById('quality-label');
const btnNextLevel = document.getElementById('btn-next-level');
const btnClaimPrize = document.getElementById('btn-claim-prize');
const btnCloseLevels = document.getElementById('btn-close-levels');
const btnRetryLevel = document.getElementById('btn-retry-level');
const btnFailSwitch = document.getElementById('btn-fail-switch');
const btnSpeakWord = document.getElementById('btn-speak-word');
const btnReplay = document.getElementById('btn-replay');

const joystickZone = document.getElementById('joystick-zone');
const joystickKnob = document.getElementById('joystick-knob');

const gameState = new GameState();
const sound = new SoundEngine();
const confetti2d = new Confetti2DOverlay(confettiCanvas);
const radar = new MiniRadar(document.getElementById('radar-canvas'));

// =========================================================================
// 2. THREE.JS HIGH-FPS RENDERER, LIGHTING & PMREM
// =========================================================================
const isMobileDevice = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 1024;
let ultraQuality = !isMobileDevice;

const getTargetDPR = () => {
  const nativeDPR = window.devicePixelRatio || 1;
  if (ultraQuality) return Math.min(nativeDPR, 2.0);
  return Math.min(nativeDPR, 1.75);
};

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(getTargetDPR());
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#c2d3e8');
scene.fog = new THREE.FogExp2('#c6d6ea', 0.0014);

const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.2, 480);

// Clean, strong futuristic space-station lab lighting: cool-white key + electric-blue energy fill
const hemiLight = new THREE.HemisphereLight('#e4f2ff', '#4b6280', 0.48);
scene.add(hemiLight);

const sunDir = new THREE.Vector3(-26, 44, 18);
const sunLight = new THREE.DirectionalLight('#f4faff', 2.25);
sunLight.position.copy(sunDir);
sunLight.castShadow = true;
const initialShadowRes = ultraQuality ? 2048 : 1024;
sunLight.shadow.mapSize.set(initialShadowRes, initialShadowRes);
sunLight.shadow.camera.near = 4;
sunLight.shadow.camera.far = 200;
const shadowBound = 76;
sunLight.shadow.camera.left = -shadowBound;
sunLight.shadow.camera.right = shadowBound;
sunLight.shadow.camera.top = shadowBound;
sunLight.shadow.camera.bottom = -shadowBound;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.03;
scene.add(sunLight);
scene.add(sunLight.target);

const fillLight = new THREE.DirectionalLight('#60b8ff', 0.62);
fillLight.position.set(28, 26, -58);
scene.add(fillLight);

scene.environment = createLabEnvMap(renderer);
scene.environmentIntensity = 0.85;

const textures = loadPbrTextures(renderer);

const world = buildFairytaleWorld(scene, textures);
const gateArea = buildGateAndClueArea(scene, textures);
const cardManager = new ElementCardManager(
  scene,
  Math.min(8, renderer.capabilities.getMaxAnisotropy()),
  world.glowTex,
  textures
);
const postFX = createPostProcessingPipeline(renderer, scene, camera, { getTargetDPR, isMobile: isMobileDevice });
qualityLabelEl.textContent = ultraQuality ? '極致' : '流暢';
world.setGrassDensity(ultraQuality);

// =========================================================================
// 3. PLAYER FIRST-PERSON RIG & SMOOTH INPUT STATE
// =========================================================================
const PLAYER_EYE_HEIGHT = 1.72;
const MOVE_SPEED = 13.8;
const playerPos = new THREE.Vector3(0, PLAYER_EYE_HEIGHT, PLAYER_SPAWN_Z);
let playerYaw = 0;
let playerPitch = 0.05;
let walkBobTime = 0;

let gameStarted = false;
let toastTimer = null;
let countdownInterval = null;
let aimedEntry = null;
const clearedLevels = new Set();

const keys = new Set();
const joyState = { active: false, pointerId: null, originX: 0, originY: 0, dx: 0, dy: 0 };
const lookState = {
  active: false,
  pointerId: null,
  startX: 0,
  startY: 0,
  lastX: 0,
  lastY: 0,
  startTime: 0,
  movedDist: 0,
};

function isAnyModalOpen() {
  return (
    !startOverlay.classList.contains('hidden') ||
    !clearOverlay.classList.contains('hidden') ||
    !victoryOverlay.classList.contains('hidden') ||
    !levelModal.classList.contains('hidden') ||
    !failOverlay.classList.contains('hidden')
  );
}

function cancelActivePointers() {
  joyState.active = false;
  joyState.pointerId = null;
  joyState.dx = 0;
  joyState.dy = 0;
  joystickKnob.style.transform = 'translate(0px, 0px)';
  joystickZone.classList.remove('active');

  lookState.active = false;
  lookState.pointerId = null;
  lookState.movedDist = 0;
  pullShortcutPillEl.classList.remove('pressing');
  keys.clear();
}

function resetPlayerPosition() {
  playerPos.set(0, PLAYER_EYE_HEIGHT, PLAYER_SPAWN_Z);
  playerYaw = 0;
  playerPitch = 0.05;
}

// =========================================================================
// 4. UI SYNCHRONIZATION & GAMEPLAY FLOW
// =========================================================================
function updatePasswordHud() {
  const slots = gameState.getDisplaySlots();
  const level = gameState.currentLevel;

  levelBadgeEl.textContent = `第 ${level.id} / ${gameState.totalLevels} 關 · 換關`;
  riddleTextEl.textContent = level.riddle;
  attemptsLeftEl.textContent = `${gameState.attemptsLeft} / ${gameState.maxAttempts}`;
  keysCountEl.textContent = `${gameState.earnedKeys.size} / ${gameState.totalLevels}`;

  const status = gameState.getPasswordStatus();
  passwordPanelEl.classList.toggle('unlocked', gameState.gateUnlocked);
  passwordSlotsEl.innerHTML = slots
    .map((slot) => {
      const classes = ['slot-tile'];
      if (slot.filled) classes.push('filled');
      if (slot.correct) classes.push('correct');
      if (slot.wrong) classes.push('wrong');
      return `<div class="${classes.join(' ')}">${slot.char}</div>`;
    })
    .join('');

  if (gameState.collected.length === 0) {
    collectedStripEl.innerHTML = '<span class="collected-pill">請收集至少 2 張元素卡拼單字</span>';
  } else {
    collectedStripEl.innerHTML = gameState.collected
      .map((item) => {
        const info = getElementInfo(item.symbol);
        return `<button type="button" class="collected-pill removable" data-remove-uid="${item.uid}" title="點擊退回 ${item.symbol}" style="border-color:${info?.accent || '#fff'}">${item.symbol} ${info?.zhName || ''}<span class="pill-x">✕</span></button>`;
      })
      .join('');
  }

  const canSubmit = gameState.collected.length >= 2 && !gameState.gateUnlocked && !gameState.levelCleared && !gameState.levelFailed;
  btnSubmit.classList.toggle('hidden', !canSubmit);
  if (status === 'valid_word') {
    const len = gameState.spelledString.length;
    const stars = len >= 6 ? '★★★' : len >= 4 ? '★★' : '★';
    btnSubmit.textContent = `單字有效 (${stars})！提交取得鑰匙`;
  } else {
    btnSubmit.textContent = '提交密碼取得鑰匙';
  }
  btnEnterPortal.classList.toggle('hidden', !gameState.gateUnlocked || gameState.levelCleared);
  gateArea.updateMarquee(slots, level.id, gameState.gateUnlocked);
}

function showScienceToast(elementInfo, status, wordInfo = null) {
  if (!elementInfo) return;
  toastBadgeEl.style.background = `linear-gradient(145deg, ${elementInfo.color}, ${elementInfo.bgDark})`;
  toastNumEl.textContent = String(elementInfo.number);
  toastSymEl.textContent = elementInfo.symbol;
  toastNameEl.textContent = `${elementInfo.zhName}（${elementInfo.enName}）`;
  toastFactEl.textContent = elementInfo.fact;

  scienceToastEl.classList.remove('hidden', 'ok', 'warn');
  if (status === 'valid_word' && wordInfo) {
    scienceToastEl.classList.add('ok');
    toastStatusEl.textContent = `已拼出「${wordInfo.word}」（${wordInfo.zh}）！可按提交`;
  } else if (status === 'need_more') {
    scienceToastEl.classList.add('ok');
    toastStatusEl.textContent = '再收集至少 1 張元素卡組成單字';
  } else {
    scienceToastEl.classList.add('ok');
    toastStatusEl.textContent = '繼續收集元素拼出英文單字';
  }

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    scienceToastEl.classList.add('hidden');
  }, 6800);
}

function showHintMessage(text, highlightSymbol) {
  hintBannerEl.textContent = text;
  hintBannerEl.classList.remove('hidden');
  cardManager.setHintedSymbol(highlightSymbol);
}

function hideHintMessage() {
  hintBannerEl.classList.add('hidden');
  cardManager.setHintedSymbol(null);
}

function setupLevelInScene(levelIndex) {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
  const level = gameState.loadLevel(levelIndex);
  gateArea.resetDoorsImmediate();
  gateArea.setLevelClue(level);
  cardManager.spawnCards(gameState.cards);
  resetPlayerPosition();
  hideHintMessage();
  scienceToastEl.classList.add('hidden');
  clearOverlay.classList.add('hidden');
  failOverlay.classList.add('hidden');
  victoryOverlay.classList.add('hidden');
  updatePasswordHud();
}

function attemptPullCard(uid) {
  if (!gameStarted || gameState.gateUnlocked || gameState.levelCleared || gameState.levelFailed) return false;
  const started = cardManager.launchTelekineticPull(uid, camera, (entry) => {
    const res = gameState.collectCard(entry.uid);
    if (!res.ok) return;

    updatePasswordHud();
    showScienceToast(res.element, res.status, res.wordInfo);

    if (res.status === 'valid_word') {
      hideHintMessage();
      sound.playCollectOk();
    } else {
      sound.playClick();
    }
  });

  if (started) {
    sound.playPull();
    postFX.triggerBloomPulse(0.18);
  }
  return started;
}

function handleSubmitAnswer() {
  if (!gameStarted || gameState.gateUnlocked || gameState.levelCleared || gameState.levelFailed) return;
  const res = gameState.submitAnswer();
  if (!res.ok) return;

  updatePasswordHud();

  if (res.correct) {
    sound.playGateUnlock();
    postFX.triggerBloomPulse(0.42);
    cardManager.spawnCelebrationBurst(new THREE.Vector3(GATE_POS.x, 1.5, GATE_POS.z + 1.0));
    confetti2d.burst(95);
    showHintMessage(`「${res.wordInfo.word}」拼字成功！獲得第 ${res.keyEarned} 關魔法鑰匙，快走進傳送門吧！`, null);
    return;
  }

  sound.playCollectWarn();
  if (res.failed) {
    cancelActivePointers();
    failOverlay.classList.remove('hidden');
  } else {
    showHintMessage(`這還不是有效的英文單字喔！還剩下 ${res.attemptsLeft} 次提交機會，可按「退回」或「重置」。`, null);
  }
}

function triggerLevelClear() {
  const result = gameState.completeCurrentLevel();
  if (!result.ok) return;

  cancelActivePointers();
  clearedLevels.add(result.level.id);
  sound.playLevelClear();
  sound.speakWord(result.solvedWordInfo.word);
  confetti2d.burst(115);
  btnEnterPortal.classList.add('hidden');

  if (result.isFinal) {
    showVictoryScreen();
    return;
  }

  clearTitleEl.textContent = `第 ${result.level.id} 關通關！`;
  clearWordBannerEl.textContent = `${result.solvedWordInfo.word}（${result.solvedWordInfo.zh}）`;
  clearElementsListEl.innerHTML = result.usedElements
    .map(
      (el) => `
      <div class="recap-row">
        <div class="recap-badge" style="background:linear-gradient(145deg, ${el.color}, ${el.bgDark})">
          <small>${el.number}</small>
          <strong>${el.symbol}</strong>
        </div>
        <div class="recap-text">
          <strong>${el.zhName}（${el.enName} · 原子序數 ${el.number}）</strong>
          <p>${el.fact}</p>
        </div>
      </div>`
    )
    .join('');

  clearOverlay.classList.remove('hidden');

  let remaining = 6;
  clearCountdownEl.textContent = `(${remaining})`;
  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    remaining--;
    if (remaining <= 0) {
      clearInterval(countdownInterval);
      countdownInterval = null;
      goToNextLevel();
    } else {
      clearCountdownEl.textContent = `(${remaining})`;
    }
  }, 1000);
}

function goToNextLevel() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
  const next = gameState.nextLevel();
  if (next.hasNext) {
    setupLevelInScene(gameState.levelIndex);
  } else {
    showVictoryScreen();
  }
}

function showVictoryScreen() {
  cancelActivePointers();
  clearOverlay.classList.add('hidden');
  const collectedSymbols = [...gameState.discoveredElements];
  const displayList =
    collectedSymbols.length > 0
      ? collectedSymbols.map((sym) => getElementInfo(sym)).filter(Boolean)
      : Object.values(ELEMENTS).slice(0, 7);

  victoryGridEl.innerHTML = displayList
    .map(
      (el) => `
      <div class="victory-tile">
        <div class="victory-tile-top">
          <div class="victory-dot" style="background:linear-gradient(145deg, ${el.color}, ${el.bgDark})">${el.symbol}</div>
          <div>
            <strong>${el.zhName}</strong>
            <div style="font-size:0.78rem;color:#64748b">#${el.number} ${el.enName}</div>
          </div>
        </div>
        <p>${el.fact}</p>
      </div>`
    )
    .join('');

  victoryOverlay.classList.remove('hidden');
  confetti2d.burst(140);
}

// =========================================================================
// 5. BUTTONS, TOUCH JOYSTICK, LOOK DRAG, DIRECT TAP & KEYBOARD HANDLERS
// =========================================================================
btnStart.addEventListener('click', () => {
  sound.ensureContext();
  sound.playClick();
  gameStarted = true;
  startOverlay.classList.add('hidden');
  hudEl.classList.remove('hidden');
});

btnHint.addEventListener('click', () => {
  if (!gameStarted || gameState.levelCleared) return;
  sound.playHint();
  const res = gameState.advanceHint();
  showHintMessage(res.text, res.highlightSymbol);
});

btnUndo.addEventListener('click', () => {
  if (!gameStarted || gameState.levelCleared || gameState.gateUnlocked || gameState.levelFailed) return;
  const cancelledUid = cardManager.cancelLastFlying();
  if (cancelledUid) {
    sound.playUndo();
    updatePasswordHud();
    return;
  }
  const res = gameState.undoLast();
  if (res.ok) {
    sound.playUndo();
    cardManager.restoreCard(res.restored.uid);
    updatePasswordHud();
  }
});

btnReset.addEventListener('click', () => {
  if (!gameStarted || gameState.levelCleared) return;
  sound.playUndo();
  gameState.resetLevel();
  gateArea.resetDoorsImmediate();
  cardManager.restoreAll();
  hideHintMessage();
  scienceToastEl.classList.add('hidden');
  updatePasswordHud();
});

btnMute.addEventListener('click', () => {
  const muted = sound.toggleMute();
  btnMute.classList.toggle('is-muted', muted);
  btnMute.setAttribute('aria-pressed', String(muted));
  btnMute.title = muted ? '開啟音效' : '靜音';
});

btnQuality.addEventListener('click', () => {
  sound.playClick();
  ultraQuality = !ultraQuality;
  qualityLabelEl.textContent = ultraQuality ? '極致' : '流暢';
  renderer.setPixelRatio(getTargetDPR());
  postFX.resize(window.innerWidth, window.innerHeight, getTargetDPR());
  renderer.shadowMap.enabled = true;
  const shadowRes = ultraQuality ? 1536 : 1024;
  sunLight.shadow.mapSize.set(shadowRes, shadowRes);
  if (sunLight.shadow.map) {
    sunLight.shadow.map.dispose();
    sunLight.shadow.map = null;
  }
  world.setGrassDensity(ultraQuality);
});

btnEnterPortal.addEventListener('click', () => {
  if (gameState.gateUnlocked && !gameState.levelCleared) {
    triggerLevelClear();
  }
});

function openLevelModal() {
  cancelActivePointers();
  sound.playClick();
  levelSelectGrid.innerHTML = LEVELS.map((lvl, idx) => {
    const isCurrent = idx === gameState.levelIndex;
    const isCleared = clearedLevels.has(lvl.id);
    const cls = ['level-option-btn'];
    if (isCurrent) cls.push('active');
    if (isCleared) cls.push('cleared');
    const tag = isCleared ? '已取得鑰匙' : isCurrent ? '挑戰中' : lvl.title;
    return `
      <button type="button" class="${cls.join(' ')}" data-level-idx="${idx}">
        <div class="level-option-top">
          <span>第 ${lvl.id} 關</span>
          <span>${tag}</span>
        </div>
        <div class="level-option-riddle">${lvl.riddle}</div>
      </button>`;
  }).join('');

  levelSelectGrid.querySelectorAll('.level-option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-level-idx'));
      sound.playClick();
      levelModal.classList.add('hidden');
      setupLevelInScene(idx);
    });
  });

  levelModal.classList.remove('hidden');
}

levelBadgeEl.addEventListener('click', () => {
  if (!gameStarted) return;
  openLevelModal();
});

btnCloseLevels.addEventListener('click', () => {
  sound.playClick();
  levelModal.classList.add('hidden');
});

btnClaimPrize.addEventListener('click', () => {
  sound.playLevelClear();
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
  showVictoryScreen();
});

btnNextLevel.addEventListener('click', () => {
  sound.playClick();
  goToNextLevel();
});

btnSpeakWord.addEventListener('click', () => {
  sound.speakWord(gameState.solvedWordInfo?.word || gameState.spelledString || 'chemistry');
});

btnSubmit.addEventListener('click', () => {
  handleSubmitAnswer();
});

btnRetryLevel.addEventListener('click', () => {
  sound.playClick();
  failOverlay.classList.add('hidden');
  setupLevelInScene(gameState.levelIndex);
});

btnFailSwitch.addEventListener('click', () => {
  failOverlay.classList.add('hidden');
  openLevelModal();
});

btnReplay.addEventListener('click', () => {
  sound.playClick();
  clearedLevels.clear();
  gameState.restartGame();
  setupLevelInScene(0);
});

scienceToastEl.addEventListener('click', () => {
  scienceToastEl.classList.add('hidden');
});

// Click ANY collected pill to immediately undo/remove that specific card (supports iPad touch + desktop)
collectedStripEl.addEventListener('pointerdown', (e) => {
  if (e.target.closest('[data-remove-uid]')) {
    e.stopPropagation();
  }
});

collectedStripEl.addEventListener('click', (e) => {
  const pill = e.target.closest('[data-remove-uid]');
  if (!pill || !gameStarted || gameState.levelCleared || gameState.gateUnlocked || gameState.levelFailed) {
    return;
  }
  e.stopPropagation();
  const uid = pill.getAttribute('data-remove-uid');
  const res = gameState.removeCollected(uid);
  if (res.ok) {
    sound.playUndo();
    cardManager.restoreCard(res.restored.uid);
    updatePasswordHud();
  }
});

// Tap the riddle card to randomize/switch the 3D pedestal hint model on the spot
const riddleCardEl = riddleTextEl.parentElement;
if (riddleCardEl) {
  riddleCardEl.style.pointerEvents = 'auto';
  riddleCardEl.style.cursor = 'pointer';
  riddleCardEl.title = '點擊隨機切換展示台 3D 標本模型';
  riddleCardEl.addEventListener('pointerdown', (e) => e.stopPropagation());
  riddleCardEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!gameStarted || gameState.levelCleared) return;
    sound.playClick();
    const updatedLevel = gameState.randomizeHintProp();
    gateArea.setLevelClue(updatedLevel);
    hideHintMessage();
    updatePasswordHud();
  });
}

// Left-Half Hidden Floating Drag Guide (Touch + Mouse) & Strict Reticle-Aimed Right-Half Pull
const JOY_MAX_RADIUS = 42;
function setJoystickAnchor(x, y) {
  joystickZone.style.left = `${x}px`;
  joystickZone.style.top = `${y}px`;
}

function updateJoystickFromOrigin(clientX, clientY, originX, originY) {
  let dx = clientX - originX;
  let dy = clientY - originY;
  const dist = Math.hypot(dx, dy);
  if (dist > JOY_MAX_RADIUS) {
    dx = (dx / dist) * JOY_MAX_RADIUS;
    dy = (dy / dist) * JOY_MAX_RADIUS;
  }
  joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  joyState.dx = dx / JOY_MAX_RADIUS;
  joyState.dy = dy / JOY_MAX_RADIUS;
}

canvas.addEventListener('pointerdown', (e) => {
  if (!gameStarted || isAnyModalOpen()) {
    return;
  }
  if (e.pointerType === 'mouse' && e.button !== 0) {
    return;
  }
  sound.ensureContext();

  // Left half of screen -> hidden floating movement joystick (touch + mouse)
  if (e.clientX < window.innerWidth * 0.5) {
    if (!joyState.active) {
      joyState.active = true;
      joyState.pointerId = e.pointerId;
      joyState.originX = e.clientX;
      joyState.originY = e.clientY;
      joyState.dx = 0;
      joyState.dy = 0;
      joystickKnob.style.transform = 'translate(0px, 0px)';
      setJoystickAnchor(e.clientX, e.clientY);
      joystickZone.classList.add('active');
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }
    return;
  }

  // Right half of screen -> camera look drag & reticle-locked tap pull
  if (lookState.active) return;

  lookState.active = true;
  lookState.pointerId = e.pointerId;
  lookState.startX = e.clientX;
  lookState.startY = e.clientY;
  lookState.lastX = e.clientX;
  lookState.lastY = e.clientY;
  lookState.startTime = performance.now();
  lookState.movedDist = 0;
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {
    // Ignore if pointer capture is unavailable
  }

  if (aimedEntry && !gameState.gateUnlocked && !gameState.levelCleared && !gameState.levelFailed) {
    pullShortcutPillEl.classList.add('pressing');
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (joyState.active && e.pointerId === joyState.pointerId) {
    updateJoystickFromOrigin(e.clientX, e.clientY, joyState.originX, joyState.originY);
    return;
  }

  if (!lookState.active || e.pointerId !== lookState.pointerId) return;
  const dx = e.clientX - lookState.lastX;
  const dy = e.clientY - lookState.lastY;
  lookState.lastX = e.clientX;
  lookState.lastY = e.clientY;
  lookState.movedDist += Math.hypot(dx, dy);

  if (lookState.movedDist >= 12) {
    pullShortcutPillEl.classList.remove('pressing');
  }

  const sensitivity = e.pointerType === 'touch' ? 0.0062 : 0.0036;
  playerYaw -= dx * sensitivity;
  playerPitch = Math.max(-0.55, Math.min(0.62, playerPitch - dy * sensitivity));
});

const endCanvasPointer = (e) => {
  if (joyState.active && e.pointerId === joyState.pointerId) {
    joyState.active = false;
    joyState.pointerId = null;
    joyState.dx = 0;
    joyState.dy = 0;
    joystickKnob.style.transform = 'translate(0px, 0px)';
    joystickZone.classList.remove('active');
    return;
  }

  if (!lookState.active || e.pointerId !== lookState.pointerId) return;
  pullShortcutPillEl.classList.remove('pressing');

  const elapsedTap = performance.now() - lookState.startTime;
  const wasTap = e.type === 'pointerup' && lookState.movedDist < 12 && elapsedTap < 360;
  lookState.active = false;
  lookState.pointerId = null;

  if (
    !wasTap ||
    !gameStarted ||
    isAnyModalOpen() ||
    gameState.gateUnlocked ||
    gameState.levelCleared ||
    gameState.levelFailed
  ) {
    return;
  }

  // Strict reticle-aimed pull: only pull the center-reticle locked card when tapping the right half
  if (e.clientX >= window.innerWidth * 0.5 && aimedEntry) {
    attemptPullCard(aimedEntry.uid);
  }
};
canvas.addEventListener('pointerup', endCanvasPointer);
canvas.addEventListener('pointercancel', endCanvasPointer);
window.addEventListener('blur', cancelActivePointers);

// Desktop Keyboard Fallback
window.addEventListener('keydown', (e) => {
  if (!gameStarted) {
    if (e.code === 'Space' || e.code === 'Enter') {
      btnStart.click();
    }
    return;
  }

  keys.add(e.code);

  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    if (!clearOverlay.classList.contains('hidden')) {
      goToNextLevel();
      return;
    }
    if (gameState.gateUnlocked && !gameState.levelCleared) {
      triggerLevelClear();
      return;
    }
    if (aimedEntry) {
      attemptPullCard(aimedEntry.uid);
    }
  } else if (e.code === 'KeyH') {
    btnHint.click();
  } else if (e.code === 'KeyZ' || e.code === 'Backspace') {
    e.preventDefault();
    btnUndo.click();
  } else if (e.code === 'KeyR') {
    btnReset.click();
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  postFX.resize(w, h, getTargetDPR());
  confetti2d.resize();
});

// =========================================================================
// 6. MAIN RENDER & SIMULATION LOOP
// =========================================================================
setupLevelInScene(0);

const clock = new THREE.Clock();
const forwardVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();
let frameCounter = 0;

function updatePlayerMovement(dt) {
  // Keyboard Q/E head turn
  const turnSpeed = 1.9;
  if (keys.has('KeyQ')) playerYaw += turnSpeed * dt;
  if (keys.has('KeyE')) playerYaw -= turnSpeed * dt;

  // Combine keyboard WASD/Arrows + virtual joystick
  let moveForward = -joyState.dy;
  let moveRight = joyState.dx;
  if (keys.has('KeyW') || keys.has('ArrowUp')) moveForward += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) moveForward -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) moveRight += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) moveRight -= 1;

  const mag = Math.hypot(moveForward, moveRight);
  if (mag > 0.05) {
    const scale = Math.min(1, mag) / mag;
    moveForward *= scale;
    moveRight *= scale;

    forwardVec.set(-Math.sin(playerYaw), 0, -Math.cos(playerYaw));
    rightVec.set(Math.cos(playerYaw), 0, -Math.sin(playerYaw));

    const nextX = playerPos.x + (forwardVec.x * moveForward + rightVec.x * moveRight) * MOVE_SPEED * dt;
    const nextZ = playerPos.z + (forwardVec.z * moveForward + rightVec.z * moveRight) * MOVE_SPEED * dt;

    const resolved = resolveWorldCollision(nextX, nextZ, 0.85);

    // Gate pillar & closed-door collision
    const nearGateZ = resolved.z < GATE_POS.z + 1.45 && resolved.z > GATE_POS.z - 2.0;
    const hitLeftPillar = nearGateZ && resolved.x < -2.1 && resolved.x > -4.6;
    const hitRightPillar = nearGateZ && resolved.x > 2.1 && resolved.x < 4.6;
    const hitClosedDoor = !gameState.gateUnlocked && nearGateZ && Math.abs(resolved.x) <= 2.3;

    if (!hitLeftPillar && !hitRightPillar && !hitClosedDoor) {
      playerPos.x = resolved.x;
      playerPos.z = resolved.z;
    }

    walkBobTime += dt * 9.5;
  } else {
    walkBobTime *= 0.9;
  }

  const bobOffset = Math.sin(walkBobTime) * (mag > 0.05 ? 0.055 : 0);
  camera.position.set(playerPos.x, PLAYER_EYE_HEIGHT + bobOffset, playerPos.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = playerYaw;
  camera.rotation.x = playerPitch;
}

let lastAimedUid = undefined;
let lastShadowSnapX = Infinity;
let lastShadowSnapZ = Infinity;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const elapsed = clock.elapsedTime;
  frameCounter++;

  world.update(elapsed, dt);
  gateArea.update(elapsed, dt);
  cardManager.update(elapsed, dt, camera.position);
  confetti2d.update(dt);

  if (!gameStarted) {
    camera.position.set(Math.sin(elapsed * 0.16) * 4.5, 2.55, 26.5);
    camera.lookAt(0, 1.35, GATE_POS.z + 2.0);
  } else {
    updatePlayerMovement(dt);

    if (!gameState.gateUnlocked && !gameState.levelCleared && !gameState.levelFailed) {
      aimedEntry = cardManager.findAimedCard(camera);
    } else {
      aimedEntry = null;
      cardManager.lockedUid = null;
    }

    const nextAimedUid = aimedEntry ? aimedEntry.uid : null;
    if (nextAimedUid !== lastAimedUid) {
      lastAimedUid = nextAimedUid;
      if (aimedEntry) {
        reticleRingEl.classList.add('locked');
        lockPromptEl.classList.remove('hidden');
        lockPromptEl.innerHTML = `瞄準鎖定 <strong>${aimedEntry.symbol} ${aimedEntry.info.zhName}</strong>`;
        pullShortcutPillEl.classList.remove('hidden');
        pullShortcutSymbolEl.textContent = `${aimedEntry.symbol} ${aimedEntry.info.zhName}`;
      } else {
        reticleRingEl.classList.remove('locked');
        lockPromptEl.classList.add('hidden');
        pullShortcutPillEl.classList.add('hidden');
        pullShortcutPillEl.classList.remove('pressing');
      }
    }

    // Walk into open glowing magic portal to clear level
    if (gateArea.isPlayerEnteringPortal(playerPos)) {
      triggerLevelClear();
    }

    if (frameCounter % 4 === 0) {
      radar.render({
        playerPos,
        playerYaw,
        cards: gameState.cards,
        gateUnlocked: gameState.gateUnlocked,
        hintedSymbol: cardManager.hintedSymbol,
        elapsed,
      });
    }
  }

  // Player-following texel-snapped directional shadow frustum for crisp real-time shadows
  const shadowTexel = (shadowBound * 2) / sunLight.shadow.mapSize.x;
  const snapX = Math.floor(camera.position.x / shadowTexel) * shadowTexel;
  const snapZ = Math.floor(camera.position.z / shadowTexel) * shadowTexel;
  if (snapX !== lastShadowSnapX || snapZ !== lastShadowSnapZ) {
    lastShadowSnapX = snapX;
    lastShadowSnapZ = snapZ;
    sunLight.target.position.set(snapX, 0, snapZ);
    sunLight.position.set(snapX + sunDir.x, sunDir.y, snapZ + sunDir.z);
    renderer.shadowMap.needsUpdate = true;
  } else if (frameCounter % 4 === 0) {
    renderer.shadowMap.needsUpdate = true;
  }

  postFX.render(ultraQuality, dt, elapsed);
}

animate();
