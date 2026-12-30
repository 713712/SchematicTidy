### `README_zh_TW.md` (繁體中文)

```markdown
[English](README.md) | [简体中文](README_zh_CN.md) | [**繁體中文**](README_zh_TW.md) | [Deutsch](README_de_DE.md) | [Español](README_es_ES.md) | [Français](README_fr_FR.md) | [日本語](README_ja_JP.md) | [한국어](README_ko_KR.md) | [Русский](README_ru_RU.md)
```
# Schematic Tidy

輕量客戶端 Mindustry 模組：隱藏重複藍圖、隱藏沒有藍圖的標籤。僅影響顯示，不修改或刪除任何檔案。

## 功能

- **隱藏重複藍圖** — 透過 MD5 指紋比較每個藍圖的序列化內容（尺寸、方塊、設定、標籤）。所有藍圖皆保留在記憶體中，關閉設定後立即恢復完整清單。
- **隱藏空標籤** — 只保留目前可見藍圖實際使用的標籤。原始標籤清單不受影響，機器/圖示標籤照常運作。
- **純客戶端** — 在 `mod.hjson` 中宣告 `hidden: true`：不新增遊戲內容，多人遊戲中不需要其他玩家安裝。

## 安裝

從 Releases 下載 `schematic-tidy-1.0.zip`，放進遊戲資料目錄的 `mods/` 資料夾（無需解壓縮），重新啟動遊戲。

| 系統 | 資料目錄 |
|---|---|
| Windows | `%APPDATA%\Mindustry\mods` |
| Linux | `~/.local/share/Mindustry/mods` |
| macOS | `~/Library/Application Support/Mindustry/mods` |
| Android | 設定 → 開啟資料資料夾 → `mods` |

需要 Mindustry **160+**。

## 設定

開啟 **設定 → 藍圖整理**：

| 選項 | 預設 | 說明 |
|---|---|---|
| 隱藏重複藍圖 | 開 | 隱藏內容完全相同的藍圖，僅影響顯示 |
| 隱藏空標籤 | 關 | 隱藏目前沒有可見藍圖的標籤 |

## 與藍圖同步模組共存

若已安裝並啟用 `schematic-sync`，本模組會在 `ClientLoadEvent` 時偵測並自動讓位——重複隱藏與空標籤隱藏已由該模組提供，避免重複設定與重複 UI 重新整理。移除 `schematic-sync` 後本模組自動接管。

## 打包

純 JavaScript 模組，無需編譯。在倉庫根目錄執行：

```bash
zip -r schematic-tidy-1.0.zip mod.hjson scripts assets bundles
```