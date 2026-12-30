### `README_ja_JP.md` (日本語)

```markdown
[English](README.md) | [简体中文](README_zh_CN.md) | [繁體中文](README_zh_TW.md) | [Deutsch](README_de_DE.md) | [Español](README_es_ES.md) | [Français](README_fr_FR.md) | [**日本語**](README_ja_JP.md) | [한국어](README_ko_KR.md) | [Русский](README_ru_RU.md)
```
# Schematic Tidy

軽量なクライアント専用 Mindustry MOD：重複したスキマティックを非表示にし、スキマティックのないタグを隠します。表示のみを変更し、ファイルの変更や削除は一切行いません。

## 機能

- **重複スキマティックを非表示** — 各スキマティックのシリアライズ内容（サイズ、ブロック、設定、タグ）を MD5 フィンガープリントで比較します。すべてのスキマティックはメモリに保持されるため、設定をオフにすると完全なリストが即座に復元されます。
- **空のタグを非表示** — 表示中のスキマティックで実際に使用されているタグのみを残します。元のタグリストは保持され、マシン/アイコンのタグは通常通り機能します。
- **クライアント専用** — `mod.hjson` で `hidden: true` を宣言：ゲームコンテンツを追加せず、マルチプレイヤーで他のプレイヤーにインストールを要求しません。

## インストール

Releases から `schematic-tidy-1.0.zip` をダウンロードし、ゲームの `mods/` フォルダへ入れて（解凍不要）再起動します。

| OS | データディレクトリ |
|---|---|
| Windows | `%APPDATA%\Mindustry\mods` |
| Linux | `~/.local/share/Mindustry/mods` |
| macOS | `~/Library/Application Support/Mindustry/mods` |
| Android | 設定 → データフォルダを開く → `mods` |

Mindustry **160+** が必要です。

## 設定

**設定 → Schematic Tidy** を開きます：

| オプション | 既定 | 説明 |
|---|---|---|
| 重複スキマティックを非表示 | オン | 内容が同一のスキマティックを非表示。表示のみ |
| 空のタグを非表示 | オフ | 現在表示中のスキマティックがないタグを非表示 |

## Schematic Sync との互換性

`schematic-sync` がインストールされ有効な場合、この MOD は `ClientLoadEvent` で検出して自動的に譲ります。重複非表示と空タグ非表示はそちらで提供済みのため、設定の重複や UI 更新の競合を防ぎます。`schematic-sync` を削除すると、この MOD が自動的に引き継ぎます。

## ビルド

純粋な JavaScript MOD のため、コンパイルは不要です。リポジトリのルートで実行：

```bash
zip -r schematic-tidy-1.0.zip mod.hjson scripts assets bundles
```