import { getElementInfo } from './elements.js';

/**
 * 基礎化學反應小怪獸資料庫（6–12 歲小學生友善科普反應）
 */
export const MONSTER_TYPES = {
  acid_slime: {
    id: 'acid_slime',
    name: '酸性醋醋怪',
    badgeHint: '弱點：鹼性金屬 (Na / K / Ca / Mg / Ba)',
    weaknesses: ['Na', 'K', 'Ca', 'Mg', 'Ba'],
    reactionTitle: '酸鹼中和反應',
    color: '#65a30d',
    accent: '#bef264',
    describeSuccess: (sym, zh) =>
      `${sym}（${zh}）與酸性物質發生酸鹼中和，冒出滿滿氣泡把醋醋怪融化了！`,
    describeFail: (sym, zh) =>
      `${sym}（${zh}）對酸性醋醋怪沒反應喔，試試看 Na、K、Ca 或 Mg 等金屬元素！`,
  },
  rust_golem: {
    id: 'rust_golem',
    name: '生鏽鐵甲怪',
    badgeHint: '弱點：還原／抗鏽元素 (C / Al / Zn / Mg / Ti)',
    weaknesses: ['C', 'Al', 'Zn', 'Mg', 'Ti'],
    reactionTitle: '除鏽還原反應',
    color: '#b45309',
    accent: '#fdba74',
    describeSuccess: (sym, zh) =>
      `${sym}（${zh}）把鐵鏽上的氧搶走並形成保護層，生鏽怪變回亮晶晶啦！`,
    describeFail: (sym, zh) =>
      `${sym}（${zh}）沒辦法去除鐵鏽喔，試試看 C、Al、Zn、Mg 或 Ti！`,
  },
  fire_imp: {
    id: 'fire_imp',
    name: '小火球精靈',
    badgeHint: '弱點：阻隔氧氣滅火 (N / He / C / Cl / F)',
    weaknesses: ['N', 'He', 'Ne', 'C', 'Cl', 'F'],
    reactionTitle: '阻隔氧氣滅火反應',
    color: '#dc2626',
    accent: '#fca5a5',
    describeSuccess: (sym, zh) =>
      `${sym}（${zh}）把周圍的氧氣隔開，小火球沒有氧氣助燃就乖乖熄滅了！`,
    describeFail: (sym, zh) =>
      `${sym}（${zh}）沒辦法熄滅火焰喔，試試看氮 N、碳 C 或惰性氣體 He！`,
  },
  static_balloon: {
    id: 'static_balloon',
    name: '靜電氣球怪',
    badgeHint: '弱點：導電金屬或穩定氣體 (He / Ne / Li / Fe / Cu)',
    weaknesses: ['He', 'Ne', 'H', 'Cu', 'Ag', 'Au', 'Fe', 'Co', 'Li'],
    reactionTitle: '導電釋放與氣體平衡',
    color: '#7c3aed',
    accent: '#ddd6fe',
    describeSuccess: (sym, zh) =>
      `${sym}（${zh}）把多餘的靜電導走並平衡氣壓，氣球怪輕飄飄飛走囉！`,
    describeFail: (sym, zh) =>
      `${sym}（${zh}）沒辦法消除靜電喔，試試看導電金屬或穩定氣體 Ne / He！`,
  },
};

export const LEVEL_MONSTERS = {
  1: [
    { uid: 'L1_M1', type: 'acid_slime', x: -7.5, z: 3.5 },
    { uid: 'L1_M2', type: 'rust_golem', x: 8.5, z: -2.0 },
  ],
  2: [
    { uid: 'L2_M1', type: 'fire_imp', x: -8.0, z: 4.5 },
    { uid: 'L2_M2', type: 'rust_golem', x: 8.0, z: -1.5 },
  ],
  3: [
    { uid: 'L3_M1', type: 'acid_slime', x: -7.5, z: 4.0 },
    { uid: 'L3_M2', type: 'static_balloon', x: 8.5, z: -2.5 },
  ],
  4: [
    { uid: 'L4_M1', type: 'rust_golem', x: -8.0, z: 3.5 },
    { uid: 'L4_M2', type: 'fire_imp', x: 8.0, z: -2.0 },
  ],
};

/**
 * 判斷使用指定元素攻擊怪獸是否觸發有效化學反應
 */
export function evaluateElementReaction(monsterTypeId, elementSymbol) {
  const monster = MONSTER_TYPES[monsterTypeId];
  const el = getElementInfo(elementSymbol);
  if (!monster || !el) {
    return { effective: false, title: '無反應', message: '找不到元素資料' };
  }
  const effective = monster.weaknesses.includes(elementSymbol);
  return {
    effective,
    monster,
    element: el,
    title: effective ? monster.reactionTitle : '沒有觸發反應',
    message: effective
      ? monster.describeSuccess(el.symbol, el.zhName)
      : monster.describeFail(el.symbol, el.zhName),
    points: effective ? 100 : 0,
  };
}
