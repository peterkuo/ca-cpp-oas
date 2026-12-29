# ca-cpp-oas 接手紀錄

> **發布交接狀態：待 GH 發布員統一建倉發布**
> - 目標遠端：`peterkuo/ca-cpp-oas`（公開 GitHub Pages：`https://peterkuo.github.io/ca-cpp-oas/`，分支 `main` 根目錄）
> - 公開清單地區標記：**(A) 類硬地區限定**，`data-region="CA"`
> - 公開清單名稱檔：`tools/directory-names.json`（已填齊 18 語系，含 `Beta` 標籤同步需求）

## 目標與使用情境

- 專為加拿大退休規劃設計的 100% 本機靜態試算工具，比較 **60 歲（−0.6%/月，−36%）、65 歲（基準 100%）、70 歲（+0.7%/月，+42%）** 領取 CPP 的累積給付曲線與交叉損益兩平年齡（73.9 / 78.2 / 81.9 歲），並即時監控延後請領 CPP 是否推升 CRA Line 23400 淨所得跨越 **15% OAS 回收稅（Clawback）門檻**。
- 全裝置通用（桌機與手機皆可使用），無需後端或帳號，支援 `offline.html` 離線單檔與 `Ctrl+S` / `⌘S` 另存。

## 地區分類、語系與免責設計

- **地區代碼**：`CA`（(A) 類硬地區限定、`data-region="CA"`）。
- **UI 語系（Beta 例外）**：`v001 · Beta` 期間僅提供加拿大英文（`en`）與加拿大法文（`fr`），轉正式版前須依 `languages.md` 補齊 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。
- **法規常數來源（2026 Service Canada & CRA）**：
  - CPP 2026 基準（65 歲）：最高 `$1,507.65/月`、平均 `$858.34/月`；提早 −0.6%/月、延後 +0.7%/月。
  - OAS 2026 Q4 最高額：65–74 歲 `$762.50/月`（`$9,150/年`）、75+ `$838.75/月`（`$10,065/年`）。
  - OAS Recovery Tax（15%）：2026 所得年度門檻 `$95,323`（影響 2027/07–2028/06 給付）；2025 所得年度門檻 `$93,454`（影響 2026/07–2027/06 給付）。
- **免責聲明**：結果區底部與「？」說明彈窗皆明確標示「僅供本機試算參考，非正式法律／財務／稅務意見」及上述常數來源。

## 預覽編號與檔案結構

- 目前版號：`v001`（頁首顯示 `v001 · Beta by TaiOne`，`version.js` 維持嚴格 `const RELEASE = 'v001';`）。
- 主要檔案：`index.html`、`style.css`、`app.js`、`locales.js`、`site.js`、`download.js`、`versions.js`、`sw.js`、`version.js`、`manifest.webmanifest`、`icons/app-{180,192,512}.png`、`offline.html`、`tools/{icons,offline,prepare-preview,preview,verify,history,publish,smoke,directory-names}.mjs`、`tools/directory-names.json`。

## 施工前查核與適用條件

- 查核日期：2026-12-26
- 規範依據：`webapp-kit/AGENTS.md`、`design.md`、`languages.md`、`legal.md`、`publishing.md`、`docs/TASTE.md`。
- 適用特例：`v001 · Beta` 依 `publishing.md` 暫緩 18 語系 UI 翻譯（保留 `en` 與 `fr` 兩官方語系），待轉正式版前補齊；`tools/directory-names.json` 已先完成 18 語系名稱。

## 已測項目與結果、實機待測項目

- 已通過 `node tools/prepare-preview.mjs`
- 已通過 `node --test tools/verify.mjs`
- 已通過 `node ../webapp-kit/tools/stability-lint.mjs ca-cpp-oas`
- 已通過 `node ../webapp-kit/tools/stability-smoke.mjs ca-cpp-oas`（無頭 Chromium/Edge 5 關測試：clean-load、corrupt-storage、desktop/mobile-portrait/mobile-landscape 零水平溢位、offline-mode、rapid-clicks）
- 實機待測：iPhone Safari / Android Chrome 實機加入主畫面圖示名稱與安全區視覺複檢、線上部署後 GoatCounter `/ca-cpp-oas/` 計數驗收。

## GitHub 儲存庫、公開目錄與待辦

- **待 GH 發布員統一建倉發布**：本機已完成 `v001 · Beta` `main` 提交與 `catalog.mjs --add ca-cpp-oas` 本機清單登記，未執行 `gh repo create`、`git push`、Pages 啟用或 `publish-app.mjs --publish`。
- GH 發布員後續動作：建立 `peterkuo/ca-cpp-oas` 公開庫 → 推送 `main` → 啟用 GitHub Pages (`main` root) → 投遞/同步 `webApps` 公開清單（帶 `data-region="CA"` 與 `Beta` 標記）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T11:03:16.010Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ca-cpp-oas（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ca-cpp-oas/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ca-cpp-oas --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002 回歸檢查

寬字型或德文介面下允許窄螢幕換行，檢查 360px 和 390px 不超出視窗。網頁與離線版都須可操作。
