import './styles/main.css';
import * as THREE from 'three';

import { GameState } from './game/gameState.js';
import { LEVELS } from './game/levels.js';
import { ELEMENTS, getElementInfo } from './game/elements.js';
import { evaluateElementReaction } from './game/reactions.js';
import { loadPbrTextures, createFairytaleEnvMap } from './three/textures.js';
import { createFairytaleSkyDome } from './three/shaders.js';
import { buildFairytaleWorld, WALK_BOUNDARY, GATE_POS } from './three/worldBuilder.js';
import { buildGateAndClueArea } from './three/gateAndClues.js';
import { ElementCardManager } from './three/elementCards.js';
import { MonsterManager } from './three/monsters.js';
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
const catalystSymEl = document.getElementById('catalyst-sym');
const reactionScoreEl = document.getElementById('reaction-score');
const riddleTextEl = document.getElementById('riddle-text');
const passwordPanelEl = document.getElementById('password-panel');
const passwordSlotsEl = document.getElementById('password-slots');
const collectedStripEl = document.getElementById('collected-strip');
const hintBannerEl = document.getElementById('hint-banner');
const reticleRingEl = document.getElementById('reticle-ring');
const lockPromptEl = document.getElementById('lock-prompt');
const lockSymbolEl = document.getElementById('lock-symbol');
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
let ultraQuality = true;

const getTargetDPR = () => {
  const nativeDPR = window.devicePixelRatio || 1;
  if (ultraQuality) return Math.min(nativeDPR, 2.0);
  return Math.min(nativeDPR, 1.5);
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
renderer.toneMappingExposure = 1.04;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#c8e8f8', 0.0068);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 220);

// Clear Key Light + Preserved Shadow Side
const hemiLight = new THREE.HemisphereLight('#b6e3ff', '#4b7a42', 0.66);
scene.add(hemiLight);

const sunDir = new THREE.Vector3(24, 32, 18);
const sunLight = new THREE.DirectionalLight('#fff2d2', 2.3);
sunLight.position.copy(sunDir);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
sunLight.shadow.camera.near = 4;
sunLight.shadow.camera.far = 96;
const shadowBound = 32;
sunLight.shadow.camera.left = -shadowBound;
sunLight.shadow.camera.right = shadowBound;
sunLight.shadow.camera.top = shadowBound;
sunLight.shadow.camera.bottom = -shadowBound;
sunLight.shadow.bias = -0.0004;
sunLight.shadow.normalBias = 0.035;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight('#8cc8f5', 0.38);
fillLight.position.set(-22, 16, -24);
scene.add(fillLight);

// PMREM Environment Map
scene.environment = createFairytaleEnvMap(renderer);
scene.environmentIntensity = 0.88;

// Load AI + Procedural PBR Textures & Build World
const textures = loadPbrTextures(renderer);

// Sky Dome Shader with real-time drifting cloud texture
const skyDome = createFairytaleSkyDome(sunDir, textures.skyClouds);
scene.add(skyDome.mesh);

const world = buildFairytaleWorld(scene, textures);
const gateArea = buildGateAndClueArea(scene, textures);
const cardManager = new ElementCardManager(
  scene,
  Math.min(4, renderer.capabilities.getMaxAnisotropy()),
  world.glowTex,
  textures
);
const monsterManager = new MonsterManager(scene, world.glowTex, textures);
qualityLabelEl.textContent = ultraQuality ? '高畫質' : '流暢';
world.setGrassDensity(ultraQuality);

// =========================================================================
// 3. PLAYER FIRST-PERSON RIG & SMOOTH INPUT STATE
// =========================================================================
const PLAYER_EYE_HEIGHT = 1.72;
const MOVE_SPEED = 11.2;
const playerPos = new THREE.Vector3(0, PLAYER_EYE_HEIGHT, 16.5);
let playerYaw = 0; // 0 = looking directly north (-Z) toward the Magic Gate
let playerPitch = 0.02;
let walkBobTime = 0;

let gameStarted = false;
let toastTimer = null;
let countdownInterval = null;
let aimedEntry = null;
let aimedMonster = null;
let activeCatalyst = null;
let reactionScore = 0;
const clearedLevels = new Set();

const keys = new Set();
const joyState = { active: false, pointerId: null, dx: 0, dy: 0 };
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

const raycaster = new THREE.Raycaster();

function resetPlayerPosition() {
  playerPos.set(0, PLAYER_EYE_HEIGHT, 14.5);
  playerYaw = 0;
  playerPitch = 0.04;
}

// =========================================================================
// 4. UI SYNCHRONIZATION & GAMEPLAY FLOW
// =========================================================================
function updatePasswordHud() {
  const slots = gameState.getDisplaySlots();
  const level = gameState.currentLevel;

  levelBadgeEl.textContent = `第 ${level.id} / ${gameState.totalLevels} 關 · 換關`;
  riddleTextEl.textContent = `${level.riddle}（${level.targetWord.length} 字母）`;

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
    collectedStripEl.innerHTML = '<span class="collected-pill">尚未收集元素</span>';
  } else {
    collectedStripEl.innerHTML = gameState.collected
      .map((item) => {
        const info = getElementInfo(item.symbol);
        return `<span class="collected-pill" style="border-color:${info?.accent || '#fff'}">${item.symbol} ${info?.zhName || ''}</span>`;
      })
      .join('');
  }

  btnEnterPortal.classList.toggle('hidden', !gameState.gateUnlocked || gameState.levelCleared);
  gateArea.updateMarquee(slots, level.id, gameState.gateUnlocked);
}

function showScienceToast(elementInfo, status) {
  if (!elementInfo) return;
  toastBadgeEl.style.background = `linear-gradient(145deg, ${elementInfo.color}, ${elementInfo.bgDark})`;
  toastNumEl.textContent = String(elementInfo.number);
  toastSymEl.textContent = elementInfo.symbol;
  toastNameEl.textContent = `${elementInfo.zhName}（${elementInfo.enName}）`;
  toastFactEl.textContent = elementInfo.fact;

  scienceToastEl.classList.remove('hidden', 'ok', 'warn');
  if (status === 'solved') {
    scienceToastEl.classList.add('ok');
    toastStatusEl.textContent = '密碼解開！大門已開啟';
  } else if (status === 'progress') {
    scienceToastEl.classList.add('ok');
    toastStatusEl.textContent = '密碼正確前進中';
  } else {
    scienceToastEl.classList.add('warn');
    toastStatusEl.textContent = '順序不對喔，可按「退回」';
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

function updateCatalystHud() {
  if (activeCatalyst) {
    const info = getElementInfo(activeCatalyst);
    catalystSymEl.textContent = `${activeCatalyst} ${info?.zhName || ''}`;
  } else {
    catalystSymEl.textContent = '未裝備';
  }
  reactionScoreEl.textContent = String(reactionScore);
}

function showReactionToast(result) {
  const el = result.element;
  if (el) {
    toastBadgeEl.style.background = `linear-gradient(145deg, ${el.color}, ${el.bgDark})`;
    toastNumEl.textContent = String(el.number);
    toastSymEl.textContent = el.symbol;
    toastNameEl.textContent = result.title;
  }
  toastFactEl.textContent = result.message;

  scienceToastEl.classList.remove('hidden', 'ok', 'warn');
  if (result.effective) {
    scienceToastEl.classList.add('ok');
    toastStatusEl.textContent = `反應成功 +${result.points} 分`;
  } else {
    scienceToastEl.classList.add('warn');
    toastStatusEl.textContent = '換別的元素試試看';
  }

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    scienceToastEl.classList.add('hidden');
  }, 6800);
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
  monsterManager.spawnForLevel(level.id);
  resetPlayerPosition();
  hideHintMessage();
  scienceToastEl.classList.add('hidden');
  clearOverlay.classList.add('hidden');
  victoryOverlay.classList.add('hidden');
  updatePasswordHud();
  updateCatalystHud();
}

function attemptPullCard(uid) {
  if (!gameStarted || gameState.gateUnlocked || gameState.levelCleared) return false;
  const started = cardManager.launchTelekineticPull(uid, camera, (entry) => {
    activeCatalyst = entry.symbol;
    updateCatalystHud();

    const res = gameState.collectCard(entry.uid);
    if (!res.ok) return;

    updatePasswordHud();
    showScienceToast(res.element, res.status);

    // Clear Stage-3 hint once the right symbol was grabbed
    if (res.status !== 'mismatch') {
      hideHintMessage();
    }

    if (res.unlockedNow) {
      sound.playGateUnlock();
      cardManager.spawnCelebrationBurst(new THREE.Vector3(GATE_POS.x, 1.5, GATE_POS.z + 1.0));
      confetti2d.burst(95);
    } else if (res.status === 'progress') {
      sound.playCollectOk();
    } else {
      sound.playCollectWarn();
    }
  });

  if (started) {
    sound.playPull();
  }
  return started;
}

function attemptAttackMonster(monsterUid) {
  if (!gameStarted || gameState.levelCleared) return false;
  if (!activeCatalyst) {
    sound.playCollectWarn();
    showHintMessage('請先隔空吸取一張元素卡，就能對怪獸發射化學反應！', null);
    return false;
  }

  const fired = monsterManager.launchReactionOrb(monsterUid, activeCatalyst, camera, (monster, sym) => {
    const res = evaluateElementReaction(monster.type, sym);
    showReactionToast(res);
    if (res.effective) {
      reactionScore += res.points;
      updateCatalystHud();
      monsterManager.markDefeated(monster.uid, res.element.accent);
      sound.playCollectOk();
      confetti2d.burst(42);
    } else {
      sound.playCollectWarn();
    }
  });

  if (fired) {
    sound.playPull();
  }
  return fired;
}

function triggerLevelClear() {
  const result = gameState.completeCurrentLevel();
  if (!result.ok) return;

  clearedLevels.add(result.level.id);
  sound.playLevelClear();
  sound.speakWord(result.level.targetWord);
  confetti2d.burst(115);
  btnEnterPortal.classList.add('hidden');

  if (result.isFinal) {
    showVictoryScreen();
    return;
  }

  clearTitleEl.textContent = `第 ${result.level.id} 關通關！`;
  clearWordBannerEl.textContent = `${result.level.targetWord}（${result.level.meaningZh}）`;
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
  if (!gameStarted || gameState.levelCleared) return;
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
  qualityLabelEl.textContent = ultraQuality ? '高畫質' : '流暢';
  renderer.setPixelRatio(getTargetDPR());
  renderer.shadowMap.enabled = ultraQuality;
  world.setGrassDensity(ultraQuality);
});

btnEnterPortal.addEventListener('click', () => {
  if (gameState.gateUnlocked && !gameState.levelCleared) {
    triggerLevelClear();
  }
});

function openLevelModal() {
  sound.playClick();
  levelSelectGrid.innerHTML = LEVELS.map((lvl, idx) => {
    const isCurrent = idx === gameState.levelIndex;
    const isCleared = clearedLevels.has(lvl.id);
    const cls = ['level-option-btn'];
    if (isCurrent) cls.push('active');
    if (isCleared) cls.push('cleared');
    const tag = isCleared ? '已通關' : isCurrent ? '挑戰中' : `${lvl.targetWord.length} 字母`;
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
  sound.speakWord(gameState.currentLevel.targetWord);
});

btnReplay.addEventListener('click', () => {
  sound.playClick();
  clearedLevels.clear();
  activeCatalyst = null;
  reactionScore = 0;
  gameState.restartGame();
  setupLevelInScene(0);
});

scienceToastEl.addEventListener('click', () => {
  scienceToastEl.classList.add('hidden');
});

// Virtual Joystick (Bottom-Left)
const JOY_MAX_RADIUS = 38;
function updateJoystickFromClient(clientX, clientY) {
  const rect = joystickZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > JOY_MAX_RADIUS) {
    dx = (dx / dist) * JOY_MAX_RADIUS;
    dy = (dy / dist) * JOY_MAX_RADIUS;
  }
  joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  joyState.dx = dx / JOY_MAX_RADIUS;
  joyState.dy = dy / JOY_MAX_RADIUS;
}

joystickZone.addEventListener('pointerdown', (e) => {
  if (!gameStarted) return;
  e.stopPropagation();
  joyState.active = true;
  joyState.pointerId = e.pointerId;
  joystickZone.setPointerCapture(e.pointerId);
  updateJoystickFromClient(e.clientX, e.clientY);
});

joystickZone.addEventListener('pointermove', (e) => {
  if (!joyState.active || e.pointerId !== joyState.pointerId) return;
  e.stopPropagation();
  updateJoystickFromClient(e.clientX, e.clientY);
});

const endJoystick = (e) => {
  if (!joyState.active || e.pointerId !== joyState.pointerId) return;
  joyState.active = false;
  joyState.pointerId = null;
  joyState.dx = 0;
  joyState.dy = 0;
  joystickKnob.style.transform = 'translate(0px, 0px)';
};
joystickZone.addEventListener('pointerup', endJoystick);
joystickZone.addEventListener('pointercancel', endJoystick);

// Right-Side Look Drag + Direct Card Tap + Right-Half Telekinetic Grab Tap
canvas.addEventListener('pointerdown', (e) => {
  if (!gameStarted || !clearOverlay.classList.contains('hidden') || !victoryOverlay.classList.contains('hidden')) {
    return;
  }
  sound.ensureContext();
  if (lookState.active) return;

  lookState.active = true;
  lookState.pointerId = e.pointerId;
  lookState.startX = e.clientX;
  lookState.startY = e.clientY;
  lookState.lastX = e.clientX;
  lookState.lastY = e.clientY;
  lookState.startTime = performance.now();
  lookState.movedDist = 0;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!lookState.active || e.pointerId !== lookState.pointerId) return;
  const dx = e.clientX - lookState.lastX;
  const dy = e.clientY - lookState.lastY;
  lookState.lastX = e.clientX;
  lookState.lastY = e.clientY;
  lookState.movedDist += Math.hypot(dx, dy);

  const sensitivity = e.pointerType === 'touch' ? 0.0062 : 0.0036;
  playerYaw -= dx * sensitivity;
  playerPitch = Math.max(-0.55, Math.min(0.62, playerPitch - dy * sensitivity));
});

const endLookPointer = (e) => {
  if (!lookState.active || e.pointerId !== lookState.pointerId) return;
  const elapsedTap = performance.now() - lookState.startTime;
  const wasTap = lookState.movedDist < 12 && elapsedTap < 360;
  lookState.active = false;
  lookState.pointerId = null;

  if (!wasTap || !gameStarted || gameState.levelCleared) return;

  // 1. Direct click/tap raycast onto any visible 3D element card or monster
  const ndc = new THREE.Vector2(
    (e.clientX / window.innerWidth) * 2 - 1,
    -(e.clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const cardHits = raycaster.intersectObjects(cardManager.getActiveMeshes(), false);
  if (cardHits.length > 0 && cardHits[0].object.userData.cardUid) {
    attemptPullCard(cardHits[0].object.userData.cardUid);
    return;
  }
  const monsterHits = raycaster.intersectObjects(monsterManager.getActiveMeshes(), false);
  if (monsterHits.length > 0 && monsterHits[0].object.userData.monsterUid) {
    attemptAttackMonster(monsterHits[0].object.userData.monsterUid);
    return;
  }

  // 2. Tap anywhere on right half of screen to pull reticle-locked card or react with monster
  if (e.clientX >= window.innerWidth * 0.42) {
    if (aimedEntry) {
      attemptPullCard(aimedEntry.uid);
    } else if (aimedMonster) {
      attemptAttackMonster(aimedMonster.uid);
    }
  }
};
canvas.addEventListener('pointerup', endLookPointer);
canvas.addEventListener('pointercancel', endLookPointer);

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
    } else if (aimedMonster) {
      attemptAttackMonster(aimedMonster.uid);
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

    // Meadow fence circular boundary
    const distFromCenter = Math.hypot(nextX, nextZ);
    if (distFromCenter < WALK_BOUNDARY) {
      // Gate pillar & closed-door collision
      const nearGateZ = nextZ < GATE_POS.z + 1.45 && nextZ > GATE_POS.z - 2.0;
      const hitLeftPillar = nearGateZ && nextX < -2.1 && nextX > -4.6;
      const hitRightPillar = nearGateZ && nextX > 2.1 && nextX < 4.6;
      const hitClosedDoor = !gameState.gateUnlocked && nearGateZ && Math.abs(nextX) <= 2.3;

      if (!hitLeftPillar && !hitRightPillar && !hitClosedDoor) {
        playerPos.x = nextX;
        playerPos.z = nextZ;
      }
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

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const elapsed = clock.elapsedTime;
  frameCounter++;

  skyDome.uniforms.uTime.value = elapsed;
  world.update(elapsed, dt);
  gateArea.update(elapsed, dt);
  cardManager.update(elapsed, dt, camera.position);
  monsterManager.update(elapsed, dt, camera.position);
  confetti2d.update(dt);

  if (!gameStarted) {
    // Scenic gentle camera showcase panning slightly over the fairytale meadow & gate on title screen
    camera.position.set(Math.sin(elapsed * 0.22) * 3.8, 3.1, 13.5);
    camera.lookAt(1.2, 3.2, -19.0);
  } else {
    updatePlayerMovement(dt);

    // Check center reticle lock-on target (cards or reaction monsters)
    if (!gameState.gateUnlocked && !gameState.levelCleared) {
      aimedEntry = cardManager.findAimedCard(camera);
    } else {
      aimedEntry = null;
      cardManager.lockedUid = null;
    }
    aimedMonster = !aimedEntry && !gameState.levelCleared ? monsterManager.findAimedMonster(camera) : null;

    if (aimedEntry) {
      reticleRingEl.classList.add('locked');
      lockPromptEl.classList.remove('hidden');
      lockPromptEl.innerHTML = `輕點右半區吸取 <strong>${aimedEntry.symbol} ${aimedEntry.info.zhName}</strong>`;
    } else if (aimedMonster) {
      reticleRingEl.classList.add('locked');
      lockPromptEl.classList.remove('hidden');
      lockPromptEl.innerHTML = activeCatalyst
        ? `發射 <strong>${activeCatalyst}</strong> 反應打敗 <strong>${aimedMonster.info.name}</strong>`
        : `先吸取元素再對 <strong>${aimedMonster.info.name}</strong> 發動反應`;
    } else {
      reticleRingEl.classList.remove('locked');
      lockPromptEl.classList.add('hidden');
    }

    // Walk into open glowing magic portal to clear level
    if (gateArea.isPlayerEnteringPortal(playerPos)) {
      triggerLevelClear();
    }

    if (frameCounter % 3 === 0) {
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

  renderer.render(scene, camera);
}

animate();
