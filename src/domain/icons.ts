/** 遊戲圖示編號，圖片由 XIVAPI 提供 */
export const iconUrl = (id: number): string => {
  const name = String(id).padStart(6, '0')
  return `https://v2.xivapi.com/api/asset?path=ui/icon/${name.slice(0, 3)}000/${name}_hr1.tex&format=png`
}

export const ATTACK_ICONS = [61201, 61202, 61203, 61204] as const
/** 索引對應層數 */
export const DYNAMIS_ICONS = [null, 219657, 219658, 219659] as const
export const LINE_ICONS = { 1: 215401, 2: 215402 } as const
export const WORLD_ICONS = { near: 215141, far: 215142 } as const
