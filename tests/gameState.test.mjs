import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS, getElementInfo } from '../src/game/elements.js';
import { LEVELS } from '../src/game/levels.js';
import { GameState } from '../src/game/gameState.js';

test('all 4 levels have matching required elements and complete element encyclopedia entries', () => {
  assert.equal(LEVELS.length, 4);
  for (const level of LEVELS) {
    const joined = level.required.join('').toUpperCase();
    assert.equal(joined, level.targetWord.toUpperCase());

    for (const sym of [...level.required, ...level.distractors]) {
      const info = getElementInfo(sym);
      assert.ok(info, `Missing element info for ${sym}`);
      assert.ok(info.number > 0);
      assert.ok(info.zhName.length > 0);
      assert.ok(info.fact.length > 5);
    }
  }
  assert.equal(Object.keys(ELEMENTS).length, 26);
});

test('initial slots hide target word with question marks (no spoilers)', () => {
  const gs = new GameState(() => 0.5);
  const slots = gs.getDisplaySlots();
  assert.equal(slots.length, 6);
  assert.deepEqual(
    slots.map((s) => s.char),
    ['?', '?', '?', '?', '?', '?']
  );
  assert.equal(gs.getPasswordStatus(), 'empty');
});

test('collecting elements requires manual submitAnswer() to earn key and unlock gate', () => {
  const gs = new GameState(() => 0.5);
  const findCard = (sym) => gs.cards.find((c) => c.symbol === sym && !c.collected);

  gs.collectCard(findCard('Ba').uid);
  gs.collectCard(findCard('Na').uid);
  const r3 = gs.collectCard(findCard('Na').uid);
  assert.equal(r3.status, 'ready');
  // Gate stays locked until player clicks Submit
  assert.equal(gs.gateUnlocked, false);

  const sub = gs.submitAnswer();
  assert.equal(sub.ok, true);
  assert.equal(sub.correct, true);
  assert.equal(sub.keyEarned, 1);
  assert.equal(gs.earnedKeys.has(1), true);
  assert.equal(gs.gateUnlocked, true);
});

test('submitting wrong answer 3 times triggers levelFailed', () => {
  const gs = new GameState(() => 0.5);
  const findCard = (sym) => gs.cards.find((c) => c.symbol === sym && !c.collected);

  gs.collectCard(findCard('O').uid);
  assert.equal(gs.attemptsLeft, 3);

  const f1 = gs.submitAnswer();
  assert.equal(f1.correct, false);
  assert.equal(f1.attemptsLeft, 2);
  assert.equal(f1.failed, false);

  const f2 = gs.submitAnswer();
  assert.equal(f2.attemptsLeft, 1);
  assert.equal(f2.failed, false);

  const f3 = gs.submitAnswer();
  assert.equal(f3.attemptsLeft, 0);
  assert.equal(f3.failed, true);
  assert.equal(gs.levelFailed, true);
});

test('3-stage progressive hint advances through meaning, first letter, and next element', () => {
  const gs = new GameState(() => 0.5);
  const h1 = gs.advanceHint();
  assert.equal(h1.stage, 1);
  assert.ok(h1.text.includes('香蕉'));
  assert.equal(h1.highlightSymbol, null);

  const h2 = gs.advanceHint();
  assert.equal(h2.stage, 2);
  assert.ok(h2.text.includes('B'));

  const h3 = gs.advanceHint();
  assert.equal(h3.stage, 3);
  assert.equal(h3.highlightSymbol, 'Ba');
});

test('completing all 4 levels via submitAnswer earns all 4 keys and marks gameCompleted', () => {
  const gs = new GameState(() => 0.5);

  for (let i = 0; i < LEVELS.length; i++) {
    const level = gs.currentLevel;
    for (const sym of level.required) {
      const card = gs.cards.find((c) => c.symbol === sym && !c.collected);
      assert.ok(card, `Card ${sym} should exist in level ${level.id}`);
      gs.collectCard(card.uid);
    }
    const sub = gs.submitAnswer();
    assert.equal(sub.correct, true);
    assert.equal(gs.gateUnlocked, true);

    const clearRes = gs.completeCurrentLevel();
    assert.equal(clearRes.ok, true);

    if (i < LEVELS.length - 1) {
      assert.equal(clearRes.isFinal, false);
      gs.nextLevel();
    } else {
      assert.equal(clearRes.isFinal, true);
      assert.equal(gs.gameCompleted, true);
    }
  }

  assert.equal(gs.earnedKeys.size, 4);
});
