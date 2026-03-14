# Spine CLI

使用 spine-ts 執行緒的指令列工具，可檢視、列出與驗證 Spine 骨架與 atlas 資料（inspect / list / validate / atlas）。

---

## 環境需求

- **Node.js 18+**
- **spine-ts 建置產物**：需存在 `spine-ts/build/spine-core.js`。若沒有，請先建置 spine-ts：

  ```bash
  cd spine-ts && npm run build
  ```

  （或依照 [spine-ts/README.md](spine-ts/README.md) 的建置說明操作。）

---

## 安裝

**本機（專案目錄）：**

```bash
npm install
```

**全域使用**（任意目錄都能執行 `spine-ts`）：

```bash
npm link
# 或
npm install -g .
```

之後即可在任何目錄執行 `spine-ts`。

---

## 使用方式

| 指令 | 說明 |
|--------|--------------|
| `spine-ts inspect <檔案> [--atlas <路徑>] [--json]` | 輸出骨架/atlas 摘要（版本、hash、邊界、數量）。 |
| `spine-ts list <檔案> --type <animations\|skins\|bones\|slots\|events\|all> [--prefix <前綴>] [--json]` | 依類型列出名稱；`--prefix` 可只顯示以該字串開頭的名稱（大小寫不敏感，例如 `--prefix HP_` 可匹配 HP_、hp_ 等）。 |
| `spine-ts validate <檔案> [--atlas <路徑>] [--json]` | 解析並驗證；加上 `--atlas` 可做 atlas 相關檢查。 |
| `spine-ts atlas inspect <檔案> [--json]` | 檢視 atlas 檔案（pages、regions）。 |

- 任一指令加上 `--json` 可輸出機器可讀的 JSON。`list` 可加 `--prefix <前綴>` 篩選名稱（大小寫不敏感；例如 bone 太多時用 `--prefix HP_` 只列 HP_ 開頭）。
- 骨架 `<檔案>` 可為 `.json` 或 `.skel`；atlas 為 `.atlas`。

---

## 結束碼

| 代碼 | 意義 |
|------|--------|
| `0` | 成功 |
| `1` | 解析錯誤（檔案無效或無法讀取） |
| `2` | 參數錯誤（例如缺少必要選項） |

---

## Spine 版本

支援的骨架資料為 **Spine 3.8.xx**。更多說明與執行緒注意事項請見 [spine-ts/README.md](spine-ts/README.md)。

---

## 授權

本 CLI 使用 spine-ts 執行緒。spine-ts 的授權條款請見 **SEE LICENSE IN spine-ts**（或 [spine-ts/LICENSE](spine-ts/LICENSE)）。本專案未修改 spine-ts 上游原始碼。
