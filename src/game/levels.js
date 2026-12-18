/**
 * 三大自由拼字光電潔淨室實驗關卡
 * 每關場上配置 16 張常見且易於拼字的化學元素卡，
 * 錯落分佈於寬闊的潔淨室中央通道之上，並配備多組可隨機切換的寫實 3D 展示台靈感模型。
 */
export const LEVELS = [
  {
    id: 1,
    title: '潔淨室一號光電艙',
    clueTitle: '自由拼字範例：香蕉與隨機標本',
    propWord: 'BANANA',
    propZh: '香蕉',
    signExample: '展示台靈感：香蕉（6 字母）',
    altHintWord: 'cat',
    riddle: '展示台提示是「香蕉」（點此可隨機切換標本），場上其他元素也能自由組成英文單字！',
    propType: 'banana',
    propPool: [
      {
        propType: 'banana',
        propWord: 'BANANA',
        propZh: '香蕉',
        signExample: '展示台靈感：香蕉（6 字母）',
        altHintWord: 'boat',
        riddle: '展示台提示是「香蕉」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
      {
        propType: 'boat',
        propWord: 'BOAT',
        propZh: '小船',
        signExample: '展示台靈感：小船（4 字母）',
        altHintWord: 'banana',
        riddle: '展示台提示是「小船」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
      {
        propType: 'cat',
        propWord: 'CAT',
        propZh: '貓咪',
        signExample: '展示台靈感：貓咪（3 字母）',
        altHintWord: 'banana',
        riddle: '展示台提示是「貓咪」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
      {
        propType: 'life',
        propWord: 'LIFE',
        propZh: '生命',
        signExample: '展示台靈感：生命（4 字母）',
        altHintWord: 'cat',
        riddle: '展示台提示是「生命」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
    ],
    elements: ['Ba', 'Na', 'Na', 'C', 'At', 'B', 'N', 'O', 'K', 'H', 'He', 'Li', 'Fe', 'In', 'S', 'P'],
    spawnSlots: [
      { x: -7.5, z: 30.0 },
      { x: 7.5, z: 30.0 },
      { x: -10.2, z: 18.0 },
      { x: 10.2, z: 18.0 },
      { x: -5.2, z: 6.0 },
      { x: 5.2, z: 6.0 },
      { x: -10.4, z: -6.0 },
      { x: 10.4, z: -6.0 },
      { x: -6.2, z: -18.0 },
      { x: 6.2, z: -18.0 },
      { x: -10.2, z: -30.0 },
      { x: 10.2, z: -30.0 },
      { x: -7.2, z: -42.0 },
      { x: 7.2, z: -42.0 },
      { x: -18.5, z: 12.0 },
      { x: 18.5, z: -12.0 },
    ],
  },
  {
    id: 2,
    title: '潔淨室二號鍍膜區',
    clueTitle: '自由拼字範例：早餐與機械標本',
    propWord: 'BACON',
    propZh: '培根',
    signExample: '展示台靈感：煎培根（5 字母）',
    altHintWord: 'cafe',
    riddle: '展示台提示是「培根」（點此隨機換標本），其他元素也能自由組成英文單字！',
    propType: 'bacon',
    propPool: [
      {
        propType: 'bacon',
        propWord: 'BACON',
        propZh: '培根',
        signExample: '展示台靈感：煎培根（5 字母）',
        altHintWord: 'cafe',
        riddle: '展示台提示是「培根」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
      {
        propType: 'cafe',
        propWord: 'CAFE',
        propZh: '咖啡',
        signExample: '展示台靈感：拿鐵咖啡（4 字母）',
        altHintWord: 'car',
        riddle: '展示台提示是「咖啡」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
      {
        propType: 'car',
        propWord: 'CAR',
        propZh: '跑車',
        signExample: '展示台靈感：跑車（3 字母）',
        altHintWord: 'bacon',
        riddle: '展示台提示是「跑車」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
    ],
    elements: ['Ba', 'Co', 'N', 'C', 'H', 'O', 'Au', 'Fe', 'S', 'I', 'Ca', 'Al', 'Mg', 'Ar', 'Cu', 'Cl'],
    spawnSlots: [
      { x: -7.8, z: 32.0 },
      { x: 7.8, z: 32.0 },
      { x: -10.0, z: 20.0 },
      { x: 10.0, z: 20.0 },
      { x: -5.5, z: 8.0 },
      { x: 5.5, z: 8.0 },
      { x: -10.2, z: -4.0 },
      { x: 10.2, z: -4.0 },
      { x: -6.5, z: -16.0 },
      { x: 6.5, z: -16.0 },
      { x: -10.0, z: -28.0 },
      { x: 10.0, z: -28.0 },
      { x: -7.5, z: -40.0 },
      { x: 7.5, z: -40.0 },
      { x: -18.5, z: -16.0 },
      { x: 18.5, z: 16.0 },
    ],
  },
  {
    id: 3,
    title: '潔淨室終極光學閘門',
    clueTitle: '自由拼字範例：生命與霓虹光電',
    propWord: 'NEON',
    propZh: '霓虹燈',
    signExample: '展示台靈感：霓虹燈（4 字母）',
    altHintWord: 'life',
    riddle: '展示台提示是「霓虹燈」（點此隨機換標本），其他元素也能自由組成英文單字！',
    propType: 'neon',
    propPool: [
      {
        propType: 'neon',
        propWord: 'NEON',
        propZh: '霓虹燈',
        signExample: '展示台靈感：霓虹燈（4 字母）',
        altHintWord: 'life',
        riddle: '展示台提示是「霓虹燈」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
      {
        propType: 'life',
        propWord: 'LIFE',
        propZh: '生命',
        signExample: '展示台靈感：生命（4 字母）',
        altHintWord: 'neon',
        riddle: '展示台提示是「生命」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
      {
        propType: 'boat',
        propWord: 'BOAT',
        propZh: '小船',
        signExample: '展示台靈感：小船（4 字母）',
        altHintWord: 'cat',
        riddle: '展示台提示是「小船」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
      {
        propType: 'cat',
        propWord: 'CAT',
        propZh: '貓咪',
        signExample: '展示台靈感：貓咪（3 字母）',
        altHintWord: 'life',
        riddle: '展示台提示是「貓咪」（點此隨機換標本），其他元素也能自由組成英文單字！',
      },
    ],
    elements: ['Li', 'Fe', 'Ne', 'O', 'Na', 'P', 'Si', 'N', 'C', 'At', 'In', 'B', 'K', 'He', 'F', 'Ti'],
    spawnSlots: [
      { x: -7.2, z: 28.0 },
      { x: 7.2, z: 28.0 },
      { x: -10.4, z: 15.0 },
      { x: 10.4, z: 15.0 },
      { x: -6.8, z: 2.0 },
      { x: 6.8, z: 2.0 },
      { x: -10.2, z: -10.0 },
      { x: 10.2, z: -10.0 },
      { x: -6.0, z: -22.0 },
      { x: 6.0, z: -22.0 },
      { x: -10.0, z: -34.0 },
      { x: 10.0, z: -34.0 },
      { x: -7.8, z: -44.0 },
      { x: 7.8, z: -44.0 },
      { x: -18.5, z: 4.0 },
      { x: 18.5, z: -24.0 },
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
