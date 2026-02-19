# 神言靈語說給人聽 — Cloudflare Pages 部署指南

## 專案結構

```
god-translator/
├── functions/
│   └── api/
│       └── save-session.js    ← Cloudflare Pages Function（R2 儲存後端）
├── public/
│   └── _headers               ← 安全標頭設定
├── src/
│   ├── GodTranslator.jsx      ← 主程式（已加入 R2 儲存邏輯）
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## R2 JSON 儲存格式

**路徑命名規則：**
```
sessions/{deityId}/{YYYY-MM-DD}/{sessionId}.json
```

**範例：**
```
sessions/guanyin/2025-01-15/a1b2c3d4-xxxx.json
sessions/other/2025-01-15/f9e8d7c6-xxxx.json
```

**deityId 對應表：**
| 神靈 | deityId |
|------|---------|
| 觀世音菩薩 | guanyin |
| 媽祖 | matsu |
| 土地公 | tudigong |
| 關聖帝君 | guangong |
| 黑面媽祖 | mazu_black |
| 城隍爺 | chenghuang |
| 九天玄女 | jiutian |
| 自選神靈 | other |

**JSON Schema (`_schema: god-translator-session-v1`)：**
```json
{
  "_schema": "god-translator-session-v1",
  "sessionId": "uuid",
  "startedAt": "ISO8601",
  "endedAt": "ISO8601",
  "meta": {
    "deity": "觀世音菩薩",
    "deityId": "guanyin",
    "isCustomDeity": false,
    "inputMode": "virtual",
    "totalTurns": 5,
    "followUpCount": 1,
    "resultDistribution": { "HOLY": 3, "LAUGH": 1, "YIN": 1 }
  },
  "worshipper": {
    "name": "王小明",
    "region": "台北市",          // 地址只保留縣市
    "intention": "求問工作轉職"
  },
  "persona": { ... },             // 神格（自選神靈動態生成）
  "memory": {
    "longTermSummary": "...",     // 智慧壓縮摘要
    "confidenceScore": 75,
    "filterBlocked": 0
  },
  "dialogue": [
    {
      "id": 1234567890,
      "timestamp": "14:30",
      "isFollowUp": false,
      "result": "HOLY",
      "query": "這份工作適合我嗎？",
      "speech": "對，正是如此。",
      "explanation": "聖筊表示筊象為肯定。",
      "oracle": "我看你與這份工作有緣..."
    }
  ]
}
```

---

## 步驟一：GitHub 建立 Repo

1. 前往 https://github.com/new
2. 建立新 Repository（例如：`god-translator`），設為 Private
3. 把這個資料夾推上去：
```bash
cd god-translator
git init
git add .
git commit -m "init: 神言靈語說給人聽"
git remote add origin https://github.com/你的帳號/god-translator.git
git push -u origin main
```

---

## 步驟二：Cloudflare Pages 連接 GitHub

1. 前往 https://dash.cloudflare.com
2. 左側選「**Workers & Pages**」→「**Create**」→「**Pages**」
3. 選「**Connect to Git**」→ 授權 GitHub → 選擇你的 `god-translator` repo
4. 設定 Build：

| 項目 | 值 |
|------|-----|
| Framework preset | Vite |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/`（預設） |

5. 點「**Save and Deploy**」

---

## 步驟三：設定環境變數（最重要）

部署完成後：
1. 進入 Pages 專案 → **Settings** → **Environment variables**
2. 點「**Add variable**」，逐一加入：

| Variable name | Value | 適用環境 |
|---------------|-------|---------|
| `R2_ACCOUNT_ID` | `395829b66b9818cf815c015ea840e88c` | Production + Preview |
| `R2_ACCESS_KEY_ID` | `039c53603343011c87d8c693c54835ff` | Production + Preview |
| `R2_SECRET_ACCESS_KEY` | `acb20b2f40f06862c1ab6350606af17447b31d53c71aa685ac18ad59d8b18ce2` | Production + Preview |
| `R2_BUCKET_NAME` | `__ai-buabei__` | Production + Preview |

3. 儲存後，點「**Deployments**」→ 最新的 deployment → **Retry deployment**（讓環境變數生效）

> ⚠️ **重要**：`R2_SECRET_ACCESS_KEY` 記得選「**Encrypt**」保護

---

## 步驟四：確認 Functions 正常

部署後測試 API：
```bash
curl -X POST https://你的網域.pages.dev/api/save-session \
  -H "Content-Type: application/json" \
  -d '{"prayerInfo":{"name":"測試","address":"台北市","deity":"觀世音菩薩","deityId":"guanyin","intention":"測試"},"history":[{"id":1,"query":"測試問題","result":"HOLY","speech":"對","explanation":"聖筊","oracle":"...","timestamp":"12:00","isFollowUp":false}],"inputMode":"virtual"}'
```

成功回傳：
```json
{ "ok": true, "sessionId": "uuid", "r2Key": "sessions/guanyin/2025-01-15/uuid.json" }
```

---

## 何時會觸發儲存？

| 動作 | 說明 |
|------|------|
| 點「清除對話」🗑️ | 儲存當前 session，然後清空對話 |
| 點「重新設定」🔥 | 儲存當前 session，然後回到設定頁 |

> 背景送出，不會卡住畫面。對話至少 1 輪才會送出。

---

## 後續往 R2 取資料（訓練用）

透過 R2 S3 API 列出所有 session：
```bash
# 列出某神靈的所有 session
curl "https://395829b66b9818cf815c015ea840e88c.r2.cloudflarestorage.com/__ai-buabei__?prefix=sessions/guanyin/&list-type=2" \
  -H "Authorization: AWS4-HMAC-SHA256 ..."

# 或直接在 Cloudflare Dashboard → R2 → __ai-buabei__ → 瀏覽檔案
```

---

## 常見問題

**Q: 第一次部署後 Function 沒有執行？**
A: 確認 `functions/` 資料夾在 GitHub repo 根目錄，並且環境變數已設定且重新部署。

**Q: R2 上傳失敗 403？**
A: 檢查 Access Key 的 R2 權限是否包含「Object Read & Write」。

**Q: 本地開發要測試 API？**
A: 安裝 Wrangler：`npm install -g wrangler`，然後：
```bash
wrangler pages dev dist --compatibility-date=2024-01-01
```
並在 `.env` 設定環境變數（不會被 git 追蹤）。
