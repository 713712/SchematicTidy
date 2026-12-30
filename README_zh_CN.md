### `README_zh_CN.md` (简体中文)

```markdown
[English](README.md) | [**简体中文**](README_zh_CN.md) | [繁體中文](README_zh_TW.md) | [Deutsch](README_de_DE.md) | [Español](README_es_ES.md) | [Français](README_fr_FR.md) | [日本語](README_ja_JP.md) | [한국어](README_ko_KR.md) | [Русский](README_ru_RU.md)

# Schematic Tidy

轻量客户端 Mindustry 模组：屏蔽重复蓝图、隐藏无蓝图的标签。仅影响显示，不修改或删除任何文件。

## 功能

- **屏蔽重复蓝图** — 通过 MD5 指纹比较每个蓝图的序列化内容（尺寸、方块、配置、标签）。所有蓝图均保留在内存中，关闭设置后立即恢复完整列表。
- **隐藏无蓝图的标签** — 只保留当前可见蓝图实际使用的标签。原始标签列表不受影响，机器/图标标签照常工作。
- **纯客户端** — 在 `mod.hjson` 中声明 `hidden: true`：不添加游戏内容，多人游戏中不需要其他玩家安装。

## 安装

从 Releases 下载 `schematic-tidy-1.0.zip`，放进游戏数据目录的 `mods/` 文件夹（无需解压），重启游戏。

| 系统 | 数据目录 |
|---|---|
| Windows | `%APPDATA%\Mindustry\mods` |
| Linux | `~/.local/share/Mindustry/mods` |
| macOS | `~/Library/Application Support/Mindustry/mods` |
| Android | 设置 → 打开数据文件夹 → `mods` |

需要 Mindustry **160+**。

## 设置

打开 **设置 → 蓝图整理**：

| 选项 | 默认 | 说明 |
|---|---|---|
| 屏蔽重复蓝图 | 开 | 隐藏内容完全相同的蓝图，仅影响显示 |
| 隐藏无蓝图的标签 | 关 | 隐藏当前没有可见蓝图的标签 |

## 与蓝图同步模组共存

若已安装并启用 `schematic-sync`，本模组会在 `ClientLoadEvent` 时检测并自动让位——重复屏蔽与空标签隐藏已由该模组提供，避免重复设置与重复 UI 刷新。移除 `schematic-sync` 后本模组自动接管。

## 打包

纯 JavaScript 模组，无需编译。在仓库根目录执行：

```bash
zip -r schematic-tidy-1.0.zip mod.hjson scripts assets bundles
```