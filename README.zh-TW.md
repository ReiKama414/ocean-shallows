# Ocean Shallows

[English](./README.md) · **繁體中文**

> 瀏覽器裡的**淺海生態箱** — 俯視五種生物、日間到月夜，以及攝影模式

<p align="center">
  <a href="https://github.com/ReiKama414/ocean-shallows">Star</a>
  ·
  <a href="https://reikama414.vercel.app/">個人網站</a>
  ·
  <a href="#快速開始">快速開始</a>
  ·
  <a href="#license--權限">授權</a>
</p>

---

## 為什麼做

一片可以自己放入生物、撥出洋流、再拍下來的海岸。不需要帳號、後端，也不保存進度

## 亮點

- **五種生物** — 鬼蝠魟、藍點魟、海月水母、礁區熱帶魚、綠蠵龜
- **放入與撥水** — 點海面、從工具列拖出，或一次生成整群；在水面上拖曳會牽出洋流
- **介紹卡** — 點選生物可看名稱、學名、習性、速度與水深
- **日間、黃昏、月夜** — 畫質可自行降階；音效以程式合成，預設關閉
- **攝影模式** — 收起介面，把目前畫面存成圖片

## 物種

| 按鍵 | 名稱 | 學名 |
| --- | --- | --- |
| 1 | 鬼蝠魟 | *Mobula birostris* |
| 2 | 藍點魟 | *Neotrygon kuhlii* |
| 3 | 海月水母 | *Aurelia aurita* |
| 4 | 礁區熱帶魚 | Pomacentridae · Acanthuridae |
| 5 | 綠蠵龜 | *Chelonia mydas* |

介紹卡是場景文案。體型、食性與習性經過簡化，不是野外圖鑑

## 技術棧

| 範圍 | 選用 |
| --- | --- |
| 應用 | Vite · React 18 · TypeScript |
| 場景 | three.js · React Three Fiber · 自寫 GLSL |
| 動效 | GSAP，用於日間、黃昏與月夜切換 |
| 狀態 | Zustand |
| 聲音 | Web Audio，沒有音檔 |
| 字型 | Outfit · Noto Sans TC，由 Google Fonts 載入 |

## 快速開始

需要 Node.js 18 或以上

```bash
npm install
npm run dev
```

正式建置（`dist/` 使用相對資源路徑）：

```bash
npm run build
npm run preview
```

沒有環境變數

## 操作

| 動作 | 方式 |
| --- | --- |
| 選擇物種 | 工具列，或數字鍵 1–5 |
| 生成 | 點海面，或把物種從工具列拖到海上 |
| 成群 | 「成群」按鈕 |
| 洋流 | 在水面上拖曳 |
| 介紹卡 | 點選生物 · Esc 或再點一次關閉 |
| 暫停 | 空白鍵 |
| 攝影模式 | P · Esc 離開 · 快門儲存 PNG |
| 全螢幕 | F |
| 時段、音效、設定 | 右上角按鈕 |

設定裡可調生物密度、游泳速度、洋流強度、音量、畫質、自動畫質、自動生態、FPS，以及工具列自動隱藏

## 專案結構

| 路徑 | 角色 |
| --- | --- |
| `src/Ocean.tsx` | 畫布、指標與鍵盤 |
| `src/ui/Overlay.tsx` | 工具列、設定、介紹卡、攝影模式 |
| `src/sim/simulation.ts` | 游泳、群聚、生態 |
| `src/sim/species.ts` | 物種參數與介紹文案 |
| `src/sim/world.ts` | 岸線、水深、礁石 |
| `src/gl/` | 水面、海床、生物與光線 |
| `src/audio.ts` | 程式合成的浪聲與氣泡 |
| `src/store.ts` | 介面狀態 |

## 第三方出處

本倉庫的程式與文案適用下方[授權](#license--權限)。依賴套件維持各自的授權條款：

| 套件 | 角色 |
| --- | --- |
| React · React DOM · Vite · Zustand · @react-three/fiber | 應用外殼與場景宿主 |
| three.js | WebGL 繪製 |
| TypeScript | 型別檢查 |
| [GSAP](https://gsap.com) | 環境光色過渡 |
| [Outfit](https://fonts.google.com/specimen/Outfit) · [Noto Sans TC](https://fonts.google.com/noto/specimen/Noto+Sans+TC) | 介面字型，SIL Open Font License，由 Google Fonts 提供 |

## 連結

| | |
| --- | --- |
| 倉庫 | [ocean-shallows](https://github.com/ReiKama414/ocean-shallows) |
| 作者 | [ReiKama414](https://github.com/ReiKama414) |
| 個人網站 | [作品集](https://reikama414.vercel.app/) |
| 授權全文 | [LICENSE](./LICENSE) |

## License / 權限

Copyright (c) ReiKama414. All rights reserved.

本專案僅供個人瀏覽與學習。未經著作權人書面同意，
不得使用、複製、修改、散布或併入其他專案（含非商業用途）

- [GitHub](https://github.com/ReiKama414/ocean-shallows)
- [個人網站](https://reikama414.vercel.app/)
- [授權全文](./LICENSE)

---

<sub>淺海生態箱 · ReiKama414 · 2026</sub>
