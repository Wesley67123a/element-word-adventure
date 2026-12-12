import { LEVELS, buildLevelCardList } from './levels.js';
import { getElementInfo } from './elements.js';

/**
 * 純遊戲狀態與解密邏輯引擎（支援收集選字 → 按「提交」驗證 → 獲得 Key 解鎖下一關 → 失敗 3 次輸掉）
 */
export class GameState {
  constructor(rng = Math.random) {
    this.rng = rng;
    this.levelIndex = 0;
    this.cards = [];
    this.collected = []; // Array of { uid, symbol }
    this.hintStage = 0; // 0: none, 1: zh meaning, 2: first letter, 3: next element symbol
    this.maxAttempts = 3;
    this.attemptsLeft = this.maxAttempts;
    this.levelFailed = false;
    this.gateUnlocked = false;
    this.levelCleared = false;
    this.gameCompleted = false;
    this.discoveredElements = new Set();
    this.earnedKeys = new Set();
    this.loadLevel(0);
  }

  get currentLevel() {
    return LEVELS[this.levelIndex];
  }

  get totalLevels() {
    return LEVELS.length;
  }

  get spelledString() {
    return this.collected.map((item) => item.symbol).join('').toUpperCase();
  }

  get targetWord() {
    return this.currentLevel.targetWord.toUpperCase();
  }

  loadLevel(index) {
    this.levelIndex = Math.max(0, Math.min(index, LEVELS.length - 1));
    this.cards = buildLevelCardList(this.currentLevel, this.rng);
    this.collected = [];
    this.hintStage = 0;
    this.attemptsLeft = this.maxAttempts;
    this.levelFailed = false;
    this.gateUnlocked = false;
    this.levelCleared = false;
    return this.currentLevel;
  }

  resetLevel() {
    for (const card of this.cards) {
      card.collected = false;
    }
    this.collected = [];
    this.hintStage = 0;
    this.attemptsLeft = this.maxAttempts;
    this.levelFailed = false;
    this.gateUnlocked = false;
    this.levelCleared = false;
  }

  restartGame() {
    this.gameCompleted = false;
    this.discoveredElements.clear();
    this.earnedKeys.clear();
    this.loadLevel(0);
  }

  /**
   * 評估目前拼字相對於目標密碼的狀態
   * @returns {'empty' | 'progress' | 'ready' | 'mismatch'}
   */
  getPasswordStatus() {
    const spelled = this.spelledString;
    if (!spelled) return 'empty';
    if (spelled === this.targetWord) return 'ready';
    if (this.targetWord.startsWith(spelled)) return 'progress';
    return 'mismatch';
  }

  /**
   * 取得門楣／頂部螢幕顯示格陣列（絕不提前劇透答案）
   */
  getDisplaySlots() {
    const targetLen = this.targetWord.length;
    const spelled = this.spelledString;
    const status = this.getPasswordStatus();
    const slots = [];

    for (let i = 0; i < targetLen; i++) {
      if (i < spelled.length) {
        const ch = spelled[i];
        const expected = this.targetWord[i];
        slots.push({
          char: ch,
          filled: true,
          correct: status !== 'mismatch' && ch === expected,
          wrong: ch !== expected || status === 'mismatch',
        });
      } else {
        slots.push({
          char: '?',
          filled: false,
          correct: false,
          wrong: false,
        });
      }
    }

    if (spelled.length > targetLen) {
      for (let i = targetLen; i < spelled.length; i++) {
        slots.push({
          char: spelled[i],
          filled: true,
          correct: false,
          wrong: true,
          overflow: true,
        });
      }
    }

    return slots;
  }

  /**
   * 收集一張元素卡片（不自動開門，需按「提交」確認）
   */
  collectCard(uid) {
    if (this.gateUnlocked || this.levelCleared || this.levelFailed) {
      return { ok: false, reason: 'locked_state' };
    }
    const card = this.cards.find((c) => c.uid === uid && !c.collected);
    if (!card) {
      return { ok: false, reason: 'not_found' };
    }

    card.collected = true;
    this.collected.push({ uid: card.uid, symbol: card.symbol });
    this.discoveredElements.add(card.symbol);

    const status = this.getPasswordStatus();
    return {
      ok: true,
      card,
      element: getElementInfo(card.symbol),
      status,
    };
  }

  /**
   * 提交目前拼出的密碼：
   * - 正確：獲得本關魔法鑰匙 (Key)，開啟大門並解鎖下一關
   * - 錯誤：扣除 1 次機會（共 3 次），歸零則本關失敗
   */
  submitAnswer() {
    if (this.gateUnlocked || this.levelCleared || this.levelFailed || this.collected.length === 0) {
      return { ok: false, reason: 'cannot_submit' };
    }

    if (this.spelledString === this.targetWord) {
      this.gateUnlocked = true;
      this.earnedKeys.add(this.currentLevel.id);
      return {
        ok: true,
        correct: true,
        keyEarned: this.currentLevel.id,
        totalKeys: this.earnedKeys.size,
      };
    }

    this.attemptsLeft = Math.max(0, this.attemptsLeft - 1);
    if (this.attemptsLeft === 0) {
      this.levelFailed = true;
    }

    return {
      ok: true,
      correct: false,
      attemptsLeft: this.attemptsLeft,
      failed: this.levelFailed,
    };
  }

  /**
   * 退回最後收集的元素卡片
   */
  undoLast() {
    if (this.collected.length === 0 || this.levelCleared || this.gateUnlocked || this.levelFailed) {
      return { ok: false };
    }
    const popped = this.collected.pop();
    const card = this.cards.find((c) => c.uid === popped.uid);
    if (card) {
      card.collected = false;
    }
    return { ok: true, restored: popped, card };
  }

  /**
   * 取得下一個建議收集的正確元素符號（供第 3 階段提示與雷達高亮）
   */
  getNextNeededSymbol() {
    const req = this.currentLevel.required;
    const status = this.getPasswordStatus();
    if (status === 'mismatch') {
      return null;
    }
    if (this.collected.length < req.length) {
      return req[this.collected.length];
    }
    return null;
  }

  /**
   * 分階段提示：
   * 1 -> 目標中文意思
   * 2 -> 開頭第一個英文字母 + 字數
   * 3 -> 下一個要找的元素符號與中文名（若目前已拼錯，先提示按退回）
   */
  advanceHint() {
    const level = this.currentLevel;
    const status = this.getPasswordStatus();

    if (status === 'mismatch') {
      return {
        stage: this.hintStage,
        text: '目前的順序不太對喔！先按右上角「退回」把剛才的元素放回去吧。',
        highlightSymbol: null,
      };
    }

    this.hintStage = Math.min(3, this.hintStage + 1);

    if (this.hintStage === 1) {
      return {
        stage: 1,
        text: `線索提示 1/3：目標英文單字的中文意思是「${level.meaningZh}」（共 ${level.targetWord.length} 個字母）！`,
        highlightSymbol: null,
      };
    }

    if (this.hintStage === 2) {
      return {
        stage: 2,
        text: `線索提示 2/3：「${level.meaningZh}」的英文是由字母「${level.targetWord[0]}」開頭，總共 ${level.targetWord.length} 個字母喔！`,
        highlightSymbol: null,
      };
    }

    const nextSymbol = this.getNextNeededSymbol();
    if (!nextSymbol) {
      return {
        stage: 3,
        text: '字母已經拼齊了！快按下「提交密碼」獲得魔法鑰匙開門吧！',
        highlightSymbol: null,
      };
    }
    const info = getElementInfo(nextSymbol);
    return {
      stage: 3,
      text: `線索提示 3/3：下一個要收集的元素是「${nextSymbol}」（${info?.zhName ?? ''}）！看看雷達上閃爍的金色光點！`,
      highlightSymbol: nextSymbol,
    };
  }

  /**
   * 進入已開啟的傳送門完成本關
   */
  completeCurrentLevel() {
    if (!this.gateUnlocked || this.levelCleared) {
      return { ok: false };
    }
    this.levelCleared = true;
    const isFinal = this.levelIndex >= LEVELS.length - 1;
    if (isFinal) {
      this.gameCompleted = true;
    }

    const uniqueSymbols = [...new Set(this.currentLevel.required)];
    const usedElements = uniqueSymbols.map((sym) => getElementInfo(sym)).filter(Boolean);

    return {
      ok: true,
      isFinal,
      level: this.currentLevel,
      usedElements,
    };
  }

  /**
   * 前往下一關
   */
  nextLevel() {
    if (this.levelIndex < LEVELS.length - 1) {
      this.loadLevel(this.levelIndex + 1);
      return { hasNext: true, level: this.currentLevel };
    }
    this.gameCompleted = true;
    return { hasNext: false };
  }
}
