/**
 * 三大自由拼字元素花園關卡
 * 每關場上配置 16 張常見且易於拼字的化學元素卡（錯開大門、燒瓶與分子雕塑焦點），
 * 玩家只要用場上的元素自由組合出任一有效英文單字（至少 2 張元素卡）並提交，即可獲得鑰匙開門！
 */
export const LEVELS = [
  {
    id: 1,
    title: '初級元素花園',
    clueTitle: '自由拼字範例：香蕉與好朋友',
    propWord: 'BANANA',
    propZh: '香蕉',
    signExample: '展示台靈感：香蕉（6 字母）',
    altHintWord: 'cat',
    riddle: '牌子提示是「香蕉」，除了牌子提示，其他元素也能自由組成英文單字！',
    propType: 'banana',
    elements: ['Ba', 'Na', 'Na', 'C', 'At', 'B', 'N', 'O', 'K', 'H', 'He', 'Li', 'Fe', 'In', 'S', 'P'],
    spawnSlots: [
      { x: -6.5, z: 14.5 },
      { x: 6.5, z: 14.5 },
      { x: -9.5, z: 3.5 },
      { x: 9.5, z: 3.5 },
      { x: -14.0, z: -6.0 },
      { x: 14.0, z: -6.0 },
      { x: -11.5, z: -18.5 },
      { x: 11.5, z: -18.5 },
      { x: -26.0, z: -6.0 },
      { x: 26.0, z: -6.0 },
      { x: -20.5, z: -24.5 },
      { x: 20.5, z: -24.5 },
      { x: -22.0, z: 14.5 },
      { x: 22.0, z: 14.5 },
      { x: -15.0, z: 25.5 },
      { x: 15.0, z: 25.5 },
    ],
  },
  {
    id: 2,
    title: '進階生活實驗室',
    clueTitle: '自由拼字範例：美味早餐與自然',
    propWord: 'BACON',
    propZh: '培根',
    signExample: '展示台靈感：煎培根（5 字母）',
    altHintWord: 'car',
    riddle: '牌子提示是「培根」，除了牌子提示，其他元素也能自由組成英文單字！',
    propType: 'bacon',
    elements: ['Ba', 'Co', 'N', 'C', 'H', 'O', 'Au', 'Fe', 'S', 'I', 'Ca', 'Al', 'Mg', 'Ar', 'Cu', 'Cl'],
    spawnSlots: [
      { x: -7.0, z: 16.0 },
      { x: 7.0, z: 16.0 },
      { x: -11.0, z: 1.5 },
      { x: 11.0, z: 1.5 },
      { x: -15.5, z: -6.0 },
      { x: 15.5, z: -6.0 },
      { x: -12.5, z: -20.0 },
      { x: 12.5, z: -20.0 },
      { x: -26.5, z: -10.5 },
      { x: 26.5, z: -10.5 },
      { x: -21.5, z: -27.5 },
      { x: 21.5, z: -27.5 },
      { x: -23.5, z: 12.5 },
      { x: 23.5, z: 12.5 },
      { x: -14.0, z: 28.0 },
      { x: 14.0, z: 28.0 },
    ],
  },
  {
    id: 3,
    title: '終極元素聖殿',
    clueTitle: '自由拼字範例：生命與星空',
    propWord: 'LIFE',
    propZh: '生命',
    signExample: '展示台靈感：生命（4 字母）',
    altHintWord: 'lion',
    riddle: '牌子提示是「生命」，除了牌子提示，其他元素也能自由組成英文單字！',
    propType: 'life',
    elements: ['Li', 'Fe', 'Ne', 'O', 'Na', 'P', 'Si', 'N', 'C', 'At', 'In', 'B', 'K', 'He', 'F', 'Ti'],
    spawnSlots: [
      { x: -6.5, z: 13.5 },
      { x: 6.5, z: 13.5 },
      { x: -10.5, z: -1.0 },
      { x: 10.5, z: -1.0 },
      { x: -14.5, z: -9.5 },
      { x: 14.5, z: -9.5 },
      { x: -9.5, z: -19.5 },
      { x: 9.5, z: -19.5 },
      { x: -26.0, z: -2.0 },
      { x: 26.0, z: -2.0 },
      { x: -22.0, z: -24.0 },
      { x: 22.0, z: -24.0 },
      { x: -21.5, z: 16.5 },
      { x: 21.5, z: 16.5 },
      { x: -16.5, z: 26.5 },
      { x: 16.5, z: 26.5 },
    ],
  },
];

/**
 * 決定性或洗牌產生當前關卡 16 張卡片配置
 */
export function buildLevelCardList(level, rng = Math.random) {
  const symbols = [...level.elements];
  const slots = [...level.spawnSlots];

  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }

  return symbols.map((symbol, index) => ({
    uid: `L${level.id}_C${index}_${symbol}`,
    symbol,
    x: slots[index % slots.length].x,
    z: slots[index % slots.length].z,
    collected: false,
  }));
}
