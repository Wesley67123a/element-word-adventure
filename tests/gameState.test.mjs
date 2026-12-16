import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS, getElementInfo } from '../src/game/elements.js';
import { LEVELS } from '../src/game/levels.js';
import { GameState, validateEnglishWord } from '../src/game/gameState.js';
import {
  WORLD_RADIUS,
  WALK_BOUNDARY,
  GATE_POS,
  PLAYER_SPAWN_Z,
  WORLD_LANDMARKS,
  WORLD_COLLIDERS,
  resolveWorldCollision,
} from '../src/three/worldBuilder.js';

test('all 3 levels have 16 elements and complete 118-element encyclopedia entries', () => {
  assert.equal(LEVELS.length, 3);
  assert.equal(Object.keys(ELEMENTS).length, 118);

  for (const level of LEVELS) {
    assert.equal(level.elements.length, 16);
    for (const sym of level.elements) {
      const info = getElementInfo(sym);
      assert.ok(info, `Missing element info for ${sym}`);
      assert.ok(info.number > 0);
      assert.ok(info.zhName.length > 0);
      assert.ok(info.fact.length > 5);
    }
  }
});

test('free-spelling accepts any valid English word (>= 2 elements) on the field', () => {
  const gs = new GameState(() => 0.5);
  const findCard = (sym) => gs.cards.find((c) => c.symbol === sym && !c.collected);

  // Spell CAT = C + At
  gs.collectCard(findCard('C').uid);
  assert.equal(gs.getPasswordStatus(), 'need_more');
  const r2 = gs.collectCard(findCard('At').uid);
  assert.equal(r2.status, 'valid_word');
  assert.equal(r2.wordInfo.word, 'CAT');
  assert.equal(gs.gateUnlocked, false);

  const sub = gs.submitAnswer();
  assert.equal(sub.ok, true);
  assert.equal(sub.correct, true);
  assert.equal(sub.keyEarned, 1);
  assert.equal(gs.earnedKeys.has(1), true);
  assert.equal(gs.gateUnlocked, true);
});

test('submitting invalid word 3 times triggers levelFailed', () => {
  const gs = new GameState(() => 0.5);
  const findCard = (sym) => gs.cards.find((c) => c.symbol === sym && !c.collected);

  gs.collectCard(findCard('Ba').uid);
  gs.collectCard(findCard('Fe').uid); // BAFE -> not a valid word
  assert.equal(validateEnglishWord('BAFE').valid, false);
  assert.equal(gs.attemptsLeft, 3);

  const f1 = gs.submitAnswer();
  assert.equal(f1.correct, false);
  assert.equal(f1.attemptsLeft, 2);

  const f2 = gs.submitAnswer();
  assert.equal(f2.attemptsLeft, 1);

  const f3 = gs.submitAnswer();
  assert.equal(f3.attemptsLeft, 0);
  assert.equal(f3.failed, true);
  assert.equal(gs.levelFailed, true);
});

test('3-stage progressive hint finds a valid non-prop word and explains free spelling', () => {
  const gs = new GameState(() => 0.5);
  const h1 = gs.advanceHint();
  assert.equal(h1.stage, 1);
  assert.ok(h1.text.includes('靈感提示 1/3'));
  assert.ok(h1.text.includes('除了牌子提示'));
  assert.ok(h1.text.includes('其他元素'));

  const h2 = gs.advanceHint();
  assert.equal(h2.stage, 2);
  assert.ok(h2.text.includes('靈感提示 2/3'));

  const h3 = gs.advanceHint();
  assert.equal(h3.stage, 3);
  assert.ok(h3.text.includes('靈感提示 3/3'));
  assert.ok(h3.highlightSymbol !== null);
});

test('getDisplaySlots shows 2 "?" slots initially and expands dynamically on collection', () => {
  const gs = new GameState(() => 0.5);
  const findCard = (sym) => gs.cards.find((c) => c.symbol === sym && !c.collected);

  const initialSlots = gs.getDisplaySlots();
  assert.equal(initialSlots.length, 2);
  assert.deepEqual(
    initialSlots.map((s) => s.char),
    ['?', '?']
  );

  // 1-letter card -> letter + 1 '?' (2 slots total)
  gs.collectCard(findCard('C').uid);
  assert.deepEqual(
    gs.getDisplaySlots().map((s) => s.char),
    ['C', '?']
  );

  // Collect second card -> only spelled letters
  gs.collectCard(findCard('At').uid);
  assert.deepEqual(
    gs.getDisplaySlots().map((s) => s.char),
    ['C', 'A', 'T']
  );

  // Reset and test 2-letter first card -> 2 letters + 1 '?' (3 slots total)
  gs.resetLevel();
  gs.collectCard(findCard('Ba').uid);
  assert.deepEqual(
    gs.getDisplaySlots().map((s) => s.char),
    ['B', 'A', '?']
  );
});

test('pickSuggestedWord selects a valid spellable word distinct from each level propWord', () => {
  const gs = new GameState(() => 0.5);
  for (let i = 0; i < LEVELS.length; i++) {
    const level = gs.loadLevel(i);
    const suggestion = gs.pickSuggestedWord();
    assert.ok(suggestion, `Level ${level.id} should have a suggested word`);
    assert.notEqual(
      suggestion.word.toUpperCase(),
      level.propWord.toUpperCase(),
      `Level ${level.id} hint should differ from pedestal propWord`
    );
    assert.equal(validateEnglishWord(suggestion.word).valid, true);
    assert.ok(suggestion.sequence.length >= 2);
  }
});

test('completing all 3 levels with different free words earns all 3 keys', () => {
  const gs = new GameState(() => 0.5);
  const wordsByLevel = [
    ['C', 'At'], // CAT
    ['Ba', 'Co', 'N'], // BACON
    ['Li', 'Fe'], // LIFE
  ];

  for (let i = 0; i < LEVELS.length; i++) {
    for (const sym of wordsByLevel[i]) {
      const card = gs.cards.find((c) => c.symbol === sym && !c.collected);
      assert.ok(card, `Card ${sym} should exist in level ${i + 1}`);
      gs.collectCard(card.uid);
    }
    const sub = gs.submitAnswer();
    assert.equal(sub.correct, true);
    const clearRes = gs.completeCurrentLevel();
    assert.equal(clearRes.ok, true);

    if (i < LEVELS.length - 1) {
      gs.nextLevel();
    } else {
      assert.equal(clearRes.isFinal, true);
      assert.equal(gs.gameCompleted, true);
    }
  }

  assert.equal(gs.earnedKeys.size, 3);
});

test('expanded world has >= 9 landmarks, >= 24 colliders (including mirror pools), and radius >= 60', () => {
  assert.ok(WORLD_RADIUS >= 60);
  assert.ok(WALK_BOUNDARY >= 55);
  assert.ok(WORLD_LANDMARKS.length >= 9);
  assert.ok(WORLD_COLLIDERS.length >= 24);
  for (const [px, pz] of [
    [12.6, 9.2],
    [-12.6, 9.2],
    [14.5, -14.0],
    [-14.5, -14.0],
  ]) {
    assert.ok(
      WORLD_COLLIDERS.some((c) => Math.hypot(c.x - px, c.z - pz) < 0.05 && c.r >= 2.5),
      `Missing Starlight Mirror Pool collider near (${px}, ${pz})`
    );
  }
});

test('all level spawnSlots lie inside WALK_BOUNDARY and clear of GATE_POS, spawn, and WORLD_COLLIDERS', () => {
  for (const level of LEVELS) {
    assert.equal(level.spawnSlots.length, 16);
    for (const slot of level.spawnSlots) {
      const distFromOrigin = Math.hypot(slot.x, slot.z);
      assert.ok(
        distFromOrigin <= WALK_BOUNDARY - 4,
        `Level ${level.id} slot (${slot.x}, ${slot.z}) too close to outer boundary`
      );
      const distFromGate = Math.hypot(slot.x - GATE_POS.x, slot.z - GATE_POS.z);
      assert.ok(
        distFromGate >= 6.0,
        `Level ${level.id} slot (${slot.x}, ${slot.z}) too close to GATE_POS`
      );
      const distFromSpawn = Math.hypot(slot.x, slot.z - PLAYER_SPAWN_Z);
      assert.ok(
        distFromSpawn >= 6.0,
        `Level ${level.id} slot (${slot.x}, ${slot.z}) too close to player spawn`
      );
      for (const c of WORLD_COLLIDERS) {
        const d = Math.hypot(slot.x - c.x, slot.z - c.z);
        assert.ok(
          d > c.r + 1.0,
          `Level ${level.id} slot (${slot.x}, ${slot.z}) overlaps collider at (${c.x}, ${c.z}, r=${c.r})`
        );
      }
    }
  }
});

test('resolveWorldCollision slides out of buildings and clamps inside WALK_BOUNDARY', () => {
  // Push outside East Observatory Dome (38, -6, r=6.8) with playerRadius 0.85
  const obsRes = resolveWorldCollision(38.0, -5.0, 0.85);
  assert.ok(Math.hypot(obsRes.x - 38.0, obsRes.z - -6.0) >= 6.8 + 0.85 - 1e-4);

  // Clamp outside WALK_BOUNDARY
  const edgeRes = resolveWorldCollision(90.0, 0.0, 0.85);
  assert.ok(Math.hypot(edgeRes.x, edgeRes.z) <= WALK_BOUNDARY);
});
