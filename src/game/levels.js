/**
 * 四大童話化學解密關卡定義
 * 每一關皆不提前劇透英文答案，透過門旁 3D 線索雕塑與謎語木牌引導探索。
 */
export const LEVELS = [
  {
    id: 1,
    targetWord: 'BANANA',
    meaningZh: '香蕉',
    clueTitle: '黃金大香蕉雕塑',
    riddle: '彎彎黃黃的水果，小猴子最愛吃！',
    propType: 'banana',
    required: ['Ba', 'Na', 'Na'],
    distractors: ['O', 'K', 'He'],
    themeSkyTint: '#fef9e7',
    spawnSlots: [
      { x: -11.5, z: 6.5 },
      { x: 10.5, z: 4.0 },
      { x: -16.5, z: -6.0 },
      { x: 15.5, z: -8.5 },
      { x: -7.5, z: -13.5 },
      { x: 12.0, z: 14.5 },
    ],
  },
  {
    id: 2,
    targetWord: 'BACON',
    meaningZh: '培根',
    clueTitle: '滋滋平底鍋與條紋培根',
    riddle: '紅白條紋煎肉片，早餐配蛋超好吃！',
    propType: 'bacon',
    required: ['Ba', 'Co', 'N'],
    distractors: ['C', 'H', 'Au'],
    themeSkyTint: '#fff2e6',
    spawnSlots: [
      { x: -13.0, z: 9.0 },
      { x: 13.5, z: 7.5 },
      { x: -17.5, z: -4.5 },
      { x: 17.0, z: -6.5 },
      { x: -9.5, z: -14.0 },
      { x: 8.5, z: -13.0 },
    ],
  },
  {
    id: 3,
    targetWord: 'LIFE',
    meaningZh: '生命',
    clueTitle: '發光愛心與盆栽小嫩芽',
    riddle: '愛心跳動與發芽，代表活著的力量！',
    propType: 'life',
    required: ['Li', 'Fe'],
    distractors: ['Ne', 'O', 'Na'],
    themeSkyTint: '#ecfdf5',
    spawnSlots: [
      { x: -12.0, z: 5.5 },
      { x: 12.5, z: 6.0 },
      { x: -15.5, z: -9.0 },
      { x: 14.5, z: -10.5 },
      { x: 0.0, z: 15.0 },
    ],
  },
  {
    id: 4,
    targetWord: 'CAFE',
    meaningZh: '咖啡廳',
    clueTitle: '冒著熱氣的大咖啡杯',
    riddle: '喝飲料配小點心，悠閒休息的小店！',
    propType: 'cafe',
    required: ['Ca', 'Fe'],
    distractors: ['C', 'Ba', 'He'],
    themeSkyTint: '#fef3c7',
    spawnSlots: [
      { x: -13.5, z: 7.0 },
      { x: 11.5, z: 8.0 },
      { x: -16.0, z: -7.5 },
      { x: 16.0, z: -7.0 },
      { x: -8.0, z: -14.5 },
    ],
  },
];

/**
 * 決定性或洗牌產生當前關卡卡片配置
 */
export function buildLevelCardList(level, rng = Math.random) {
  const symbols = [...level.required, ...level.distractors];
  const slots = [...level.spawnSlots];

  // Fisher-Yates shuffle on slots so card positions feel fresh each round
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
