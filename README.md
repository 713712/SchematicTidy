[**English**](README.md) | [简体中文](README_zh_CN.md) | [繁體中文](README_zh_TW.md) | [Deutsch](README_de_DE.md) | [Español](README_es_ES.md) | [Français](README_fr_FR.md) | [日本語](README_ja_JP.md) | [한국어](README_ko_KR.md) | [Русский](README_ru_RU.md)

# Schematic Tidy

A lightweight client-side Mindustry mod: hide duplicate schematics and hide tags with no schematics. Display-only — it never modifies or deletes any files.

## Features

- **Hide duplicate schematics** — compares the serialized content of each schematic (size, blocks, configuration, tags) using an MD5 fingerprint. All schematics are kept in memory, so turning the setting off restores the full list immediately.
- **Hide empty tags** — keeps only tags actually used by currently visible schematics. The original tag list is preserved, and machine/icon tags work as usual.
- **Client-only** — declared `hidden: true` in `mod.hjson`: adds no game content and does not require other players in multiplayer to install it.

## Install

Download `schematic-tidy-1.0.zip` from Releases and put it in your game's `mods/` folder (no need to unzip), then restart.

| OS | Data directory |
|---|---|
| Windows | `%APPDATA%\Mindustry\mods` |
| Linux | `~/.local/share/Mindustry/mods` |
| macOS | `~/Library/Application Support/Mindustry/mods` |
| Android | Settings → Open Data Folder → `mods` |

Requires Mindustry **160+**.

## Settings

Open **Settings → Schematic Tidy**:

| Option | Default | Description |
|---|---|---|
| Hide duplicate schematics | On | Hide identical schematics; display-only |
| Hide empty tags | Off | Hide tags with no currently visible schematics |

## Compatibility with Schematic Sync

If `schematic-sync` is installed and enabled, this mod detects it on `ClientLoadEvent` and automatically yields — duplicate hiding and empty tag hiding are already provided there, avoiding duplicate settings and duplicate UI refreshes. Remove `schematic-sync` and this mod automatically takes over.

## Build

Pure JavaScript mod, no compilation required. From the repository root:

```bash
zip -r schematic-tidy-1.0.zip mod.hjson scripts assets bundles
```