import type { Phase } from './types'

/** 站位圖上的角色：攻擊編號、Hello, World 持有者或沒有標記的人 */
export type Spot = { who: 1 | 2 | 3 | 4 | 'near' | 'far' | 'none'; x: number; y: number }

export type Guide = {
  phase: Phase
  title: string
  timing: string
  north: string
  steps: { marks: string; who: string; job: string }[]
  tips: string[]
  spots: Spot[]
}

/** 三個階段站位相同。座標為百分比，左上角是 (0, 0) */
const SPOTS: Spot[] = [
  { who: 1, x: 30, y: 14 },
  { who: 2, x: 70, y: 14 },
  { who: 3, x: 12, y: 42 },
  { who: 'far', x: 60, y: 42 },
  { who: 4, x: 88, y: 42 },
  { who: 'near', x: 50, y: 65 },
  { who: 'none', x: 38, y: 88 },
  { who: 'none', x: 62, y: 88 },
]

export const GUIDES: readonly Guide[] = [
  {
    phase: 'sigma',
    title: 'Sigma',
    timing: '踩塔結束前標完',
    north: 'Omega-F',
    steps: [
      { marks: '攻擊 1、2', who: 'Dynamis 1，沒有 Near／Far', job: '到北側左右，誘導手臂' },
      { marks: '攻擊 3、4', who: 'Dynamis 1，沒有 Near／Far', job: '到左右兩側，接 Far 的傳遞' },
      { marks: '不標', who: '剩下沒有 Near／Far 的 2 人', job: '到南側，接 Near 的傳遞' },
    ],
    tips: [
      '沒有 Dynamis 的人不能標，他們要去接 Hello, World 補層數。',
      '符合條件的人有 4～6 位，標滿 4 位就好，順序不拘。',
      '3、4 和 Far 會依旋轉方向左右對調。',
    ],
    spots: SPOTS,
  },
  {
    phase: 'omega1',
    title: 'Omega 1',
    timing: '第 1 組 Hello, World 處理前標完',
    north: 'Boss 檢知的一側',
    steps: [
      { marks: '攻擊 1、2', who: '先 Ⅱ＋Dynamis 2，不足再補沒有 Ⅰ／Ⅱ 的 Dynamis 2', job: '到北側左右，處理檢知' },
      { marks: '攻擊 3、4', who: '剩下不是 Ⅰ 的人，任選 2 位', job: '到左右兩側，接 Far 的傳遞' },
      { marks: '不標', who: '剩下不是 Ⅰ 的 2 人', job: '到南側，接 Near 的傳遞' },
    ],
    tips: [
      '這一輪由 Ⅰ 的 2 人處理 Near／Far，所以 Ⅰ 不標。',
      'Ⅱ＋Dynamis 2 一定要去檢知，否則下一輪輪到他時會多拿一層，別人就會少一層。',
      '原文的優先順序是 Ⅱ＋Dynamis 2、Dynamis 2、Dynamis 1。3、4 照這個順序標也算對。',
      '處理完先按「清除全部」，再標第 2 輪。',
    ],
    spots: SPOTS,
  },
  {
    phase: 'omega2',
    title: 'Omega 2',
    timing: '第 1 輪標記清除後，馬上重標',
    north: '蟑螂型態的歐米伽',
    steps: [
      { marks: '攻擊 1、2', who: 'Dynamis 3 的 2 人', job: '到北側左右，處理檢知' },
      { marks: '攻擊 3、4', who: '剩下不是 Ⅱ 的人，任選 2 位', job: '到左右兩側，接 Far 的傳遞' },
      { marks: '不標', who: '剩下不是 Ⅱ 的 2 人', job: '到南側，接 Near 的傳遞' },
    ],
    tips: [
      '這一輪由 Ⅱ 的 2 人處理 Near／Far，所以 Ⅱ 不標。',
      'Dynamis 3 已經滿層，去檢知剛好不會再被 Hello, World 打到。',
      '正確處理後，全員都是 Dynamis 3。',
    ],
    spots: SPOTS,
  },
]

export const SOURCES = [
  {
    name: 'LilyDoll 絕歐巨集（日文）',
    url: 'https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178791/',
  },
  { name: 'Sigma 參考影片', url: 'https://youtu.be/pNS1WBbs89w' },
  { name: 'Omega 解說影片', url: 'https://youtu.be/316MZKSBXdc' },
] as const
