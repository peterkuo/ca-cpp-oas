# ca-cpp-oas 專案規則

此為獨立的 GitHub Pages Web App「CPP 60/65/70 & OAS Clawback（Canada CPP Breakeven & OAS Clawback）」。先讀共用庫 `../webapp-kit/AGENTS.md` 及其共用章節，無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 地區限定與語系分類（(A) 類硬地區限定）

- **類別**：**(A) 硬法規／硬格式地區限定**（依 `../webapp-kit/languages.md` 與 `publishing.md`）
- **地區代碼（ISO 3166-1 alpha-2）**：`CA`（公開清單 `webApps` 必須標記 `data-region="CA"`）
- **分類依據**：綁定加拿大聯邦 Service Canada CPP（-0.6%/月提前、+0.7%/月延後、2026 上限 $1,507.65/月與平均 $858.34/月）及 CRA Line 23400 OAS 15% 回收稅（$95,323／$93,454 門檻與 Q4 2026 OAS 上限 $762.50／$838.75/月）制度。
- **Beta 期語系例外**：目前為 `v001 · Beta`，UI 提供目標地區英文（`en`，加拿大英文術語）與加拿大法文（`fr`）；依 `publishing.md` 規定，**轉正式版前（去除 `Beta` 標記前）須補齊全 18 語系 UI 與完成 5 角色黑盒假人驗貨（Persona QA）**。`tools/directory-names.json` 已先填齊 18 語系簡短公開名稱供公開目錄批次收錄使用。

## 專案工作與驗收指令

- 每次施工先依共用開工流程檢查規範更新，再查本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（必先讀完第一、二層）與 `docs/RIGHTS.md`。
- 本機預覽前執行 `node tools/prepare-preview.mjs` 建置單檔 `offline.html`，再跑 `node --test tools/verify.mjs` 及共用庫 `stability-lint.mjs ca-cpp-oas`、`stability-smoke.mjs ca-cpp-oas`。
- 版號格式：`version.js` 維持 `const RELEASE = 'v001';`，頁首顯示低調的 `v001 · Beta` 與純文字 `by TaiOne`（不可點擊）。
- 結果區與「？」說明頁須保留清楚的試算免責聲明與 2026 官方常數來源說明。
