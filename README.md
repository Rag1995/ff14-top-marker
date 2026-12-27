# 絕歐自標模擬器

練習在 FF14 絕歐米茄 P5 由一個人幫全隊標記。打法為 LilyDoll，只使用攻擊 1～4。

## 玩法

1. 拖曳或用箭頭調整隊伍列表，讓順序和遊戲內一致。
2. 選 Sigma、Omega 1 或 Omega 2，發 debuff 後開始計時。
3. 用面板標記，1～8 對應隊伍列表的第 1～8 位，全部正確就停錶。

| 裝置 | 操作 |
| --- | --- |
| 手把 | 十字鍵或左搖桿移動，○✕△□／ABXY 確認，OPTIONS／START 重新開始，LB／RB（L1／R1、L／R）切換機制 |
| 鍵盤 | 1～8 標記，0 清除全部，方向鍵移動，Enter 確認 |
| 滑鼠 | 直接點面板 |

## 開發

```bash
npm install
npm run dev
npm test
npm run build
npx eslint . --fix
```

| 位置 | 內容 |
| --- | --- |
| `src/domain/` | 發 debuff、標記、判定規則（純函式） |
| `src/stores/drill.ts` | 一局的狀態、計時、最佳時間、隊伍順序 |
| `src/input/` | 鍵盤與手把輸入 |

## 打法說明

各階段的說明文字與站位在 `src/domain/guide.ts`，整理自 [LilyDoll 的絕歐巨集](https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178791/)。

## 圖示

職業、標記與 buff 圖示直接從 [XIVAPI](https://v2.xivapi.com/) 載入，編號在 `src/domain/icons.ts` 與 `src/domain/buffs.ts`。圖示版權屬於 SQUARE ENIX，依其素材使用規範僅供非營利使用，頁尾的版權標示請保留。

## 部署

推到 `main` 會自動部署到 GitHub Pages。第一次要先到 repo 的 Settings → Pages，把 Source 設為 GitHub Actions。

綁定自訂網域後，把 `vite.config.ts` 的 `base` 改成 `'/'`。
