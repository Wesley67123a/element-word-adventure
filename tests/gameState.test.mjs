import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS, getElementInfo } from '../src/game/elements.js';
import { LEVELS } from '../src/game/levels.js';
import { GameState } from '../src/game/gameState.js';
import { LEVEL_MONSTERS, evaluateElementReaction } from '../src/game/reactions.js';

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
  assert.equal(slots.length, 6); // BANANA
  assert.deepEqual(
    slots.map((s) => s.char),
    ['?', '?', '?', '?', '?', '?']
  );
  assert.equal(gs.getPasswordStatus(), 'empty');
});

test('collecting elements in order unlocks gate, mismatch warns, undo restores card', () => {
  const gs = new GameState(() => 0.5);
  const findCard = (sym) => gs.cards.find((c) => c.symbol === sym && !c.collected);

  // Pick Ba -> progress
  const r1 = gs.collectCard(findCard('Ba').uid);
  assert.equal(r1.ok, true);
  assert.equal(r1.status, 'progress');
  assert.equal(gs.gateUnlocked, false);

  // Pick distractor O -> mismatch
  const distractor = findCard('O');
  const rWrong = gs.collectCard(distractor.uid);
  assert.equal(rWrong.ok, true);
  assert.equal(rWrong.status, 'mismatch');
  assert.equal(rWrong.element.zhName, '氧');

  // Hint during mismatch tells player to undo
  const mismatchHint = gs.advanceHint();
  assert.ok(mismatchHint.text.includes('退回'));

  // Undo restores O back into the meadow
  const undoRes = gs.undoLast();
  assert.equal(undoRes.ok, true);
  assert.equal(undoRes.restored.symbol, 'O');
  assert.equal(distractor.collected, false);
  assert.equal(gs.getPasswordStatus(), 'progress');

  // Finish Na + Na -> solved!
  const r2 = gs.collectCard(findCard('Na').uid);
  assert.equal(r2.status, 'progress');
  const r3 = gs.collectCard(findCard('Na').uid);
  assert.equal(r3.status, 'solved');
  assert.equal(r3.unlockedNow, true);
  assert.equal(gs.gateUnlocked, true);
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

test('completing all 4 levels marks gameCompleted and tracks discovered elements', () => {
  const gs = new GameState(() => 0.5);

  for (let i = 0; i < LEVELS.length; i++) {
    const level = gs.currentLevel;
    for (const sym of level.required) {
      const card = gs.cards.find((c) => c.symbol === sym && !c.collected);
      assert.ok(card, `Card ${sym} should exist in level ${level.id}`);
      gs.collectCard(card.uid);
    }
    assert.equal(gs.gateUnlocked, true);
    const clearRes = gs.completeCurrentLevel();
    assert.equal(clearRes.ok, true);

    if (i < LEVELS.length - 1) {
      assert.equal(clearRes.isFinal, false);
      const next = gs.nextLevel();
      assert.equal(next.hasNext, true);
    } else {
      assert.equal(clearRes.isFinal, true);
      assert.equal(gs.gameCompleted, true);
    }
  }

  for (const sym of ['Ba', 'Na', 'Co', 'N', 'Li', 'Fe', 'Ca']) {
    assert.equal(gs.discoveredElements.has(sym), true);
  }
});

test('chemical reaction monsters react correctly and every level has matching elements on field', () => {
  const okRes = evaluateElementReaction('acid_slime', 'Na');
  assert.equal(okRes.effective, true);
  assert.equal(okRes.points, 100);

  const failRes = evaluateElementReaction('acid_slime', 'O');
  assert.equal(failRes.effective, false);
  assert.equal(failRes.points, 0);

  for (const level of LEVELS) {
    const fieldSymbols = new Set([...level.required, ...level.distractors]);
    const monsters = LEVEL_MONSTERS[level.id] || [];
    assert.ok(monsters.length >= 2);
    for (const m of monsters) {
      const hasCounter = [...fieldSymbols].some((sym) => evaluateElementReaction(m.type, sym).effective);
      assert.equal(hasCounter, true, `Level ${level.id} monster ${m.type} needs a matching element`);
    }
  }
});
