# ca-cpp-oas 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `ca-cpp-oas` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓加拿大居民在 100% 本機零上傳的極簡介面中，一眼看懂 CPP 60／65／70 歲請領的累積損益兩平點，並即時察覺延後領取 CPP 是否撞上 15% OAS 回收稅（Clawback）門檻。

### 🏛️ 不可動憲法原則
- 歸類為 **(A) 硬法規地區限定**，公開清單固定標記 `data-region="CA"`，並明確顯示「僅供本機試算參考，非正式法律／財務／稅務意見」與資料年度來源。
- 嚴守 `TASTE.md` 無印良品式實體工具極簡美學：零外部 CDN、等寬數字防抖動、純 SVG 互動圖表、`offline.html` 單檔完整離線可用。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「Plots cumulative CPP payout breakeven across ages 60 (-0.6%/mo), 65, and 70 (+0.7%/mo) and warns when retirement income hits the 15% OAS clawback threshold.」
- `2026-12-26`：「地區代碼 `CA`，介面語系僅提供目標地區英文（en，可選附法文 fr），免硬翻 18 語 UI；公開清單 `tools/directory-names.json` 仍須填齊 18 語系簡短名稱。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜CRA Line 23400 與 OAS Clawback 順序｜加拿大所得稅申報時，Line 23400（Net income before adjustments）**包含** CPP、OAS 總額與其他應稅所得；先以 Line 23400 減去門檻乘 15% 算出 OAS 回收稅（填於 Line 23500 扣除），避免對被扣回的 OAS 重複課稅。本工具依此官方順序計算｜預設為實質購買力不折現（constant dollars），未來若轉正式版可視需求評估是否加折現率選項。
- `2026-12-26`｜Beta 語系與轉正條件｜為節省開發期 Token，Beta 期 UI 僅實作加拿大雙官方語（`en`、`fr`），故 `tools/verify.mjs` 暫驗證 `['en', 'fr']`；日後若要移除 `Beta` 轉正式版，須依 `languages.md` 補齊 18 語系並跑 5 角色黑盒驗貨。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-26`｜預設情境設定｜預設 `CPP @65 = $1,507.65`（2026 Max）、其他所得 `$75,000`、OAS 65–74 `$762.50/mo`、2026 門檻 `$95,323`｜讓初次開啟的使用者立即看到 60→65→70 歲請領如何從微幅超出逐步擴大為顯著的 15% OAS 扣減，不用自己摸索才觸發警告。
- `2026-12-26`｜純 SVG 繪圖＋可拖曳檢視年齡條｜不依賴 Chart.js 等外部套件，且同時支援桌機指標拖曳與手機無障礙滑桿檢視 60–95 歲任一點的精確累積金額，確保 `offline.html` 單檔零依賴。

### 踩坑與解法（防重踩）
- `2026-12-26`｜`offline.html` 白名單檢查｜`<footer>` 加入 R042 `otherApps`（`https://peterkuo.github.io/webApps/`）連結後，`tools/verify.mjs` 的離線外部連結掃描須同步放行 `#otherApps`（與 `#feedback` 同屬 `webApps` 官方安全前綴），不額外開啟其他外部連結。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
