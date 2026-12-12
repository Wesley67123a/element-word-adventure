import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS, getElementInfo } from '../src/game/elements.js';
import { LEVELS } from '../src/game/levels.js';
import { GameState, validateEnglishWord } from '../src/game/gameState.js';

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

test('3-stage progressive hint finds a valid spellable word on the field', () => {
  const gs = new GameState(() => 0.5);
  const h1 = gs.advanceHint();
  assert.equal(h1.stage, 1);
  assert.ok(h1.text.includes('靈感提示 1/3'));

  const h2 = gs.advanceHint();
  assert.equal(h2.stage, 2);
  assert.ok(h2.text.includes('靈感提示 2/3'));

  const h3 = gs.advanceHint();
  assert.equal(h3.stage, 3);
  assert.ok(h3.highlightSymbol !== null);
});

test('completing all 3 levels with different free words earns all 3 keys', () => {
  const gs = new GameState(() => 0.5);
  const wordsByLevel = [
    ['C', 'At'], // CAT
    ['C', 'O', 'W'], // wait: Level 2 has Co, H, O, Ba, N -> Ba+Co+N or N+O
    ['Li', 'Fe'], // LIFE
  ];
  wordsByLevel[1] = ['Ba', 'Co', 'N'];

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
