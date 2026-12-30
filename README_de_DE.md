### `README_de_DE.md` (Deutsch)

```markdown
[English](README.md) | [简体中文](README_zh_CN.md) | [繁體中文](README_zh_TW.md) | [**Deutsch**](README_de_DE.md) | [Español](README_es_ES.md) | [Français](README_fr_FR.md) | [日本語](README_ja_JP.md) | [한국어](README_ko_KR.md) | [Русский](README_ru_RU.md)
```
# Schematic Tidy

Eine leichte clientseitige Mindustry-Mod: doppelte Schaltpläne ausblenden und Tags ohne Schaltpläne verbergen. Nur Anzeige — sie verändert oder löscht niemals Dateien.

## Funktionen

- **Doppelte Schaltpläne ausblenden** — vergleicht den serialisierten Inhalt jedes Schaltplans (Größe, Blöcke, Konfiguration, Tags) anhand eines MD5-Fingerabdrucks. Alle Schaltpläne bleiben im Speicher, sodass das Deaktivieren der Einstellung die vollständige Liste sofort wiederherstellt.
- **Leere Tags ausblenden** — behält nur Tags, die tatsächlich von sichtbaren Schaltplänen verwendet werden. Die ursprüngliche Tag-Liste bleibt erhalten; Maschinen-/Symbol-Tags funktionieren wie gewohnt.
- **Nur clientseitig** — in `mod.hjson` als `hidden: true` deklariert: fügt keine Spielinhalte hinzu und erfordert im Mehrspielermodus keine Installation bei anderen Spielern.

## Installation

Lade `schematic-tidy-1.0.zip` aus den Releases herunter, lege sie in den `mods/`-Ordner deines Spiels (nicht entpacken) und starte das Spiel neu.

| OS | Datenverzeichnis |
|---|---|
| Windows | `%APPDATA%\Mindustry\mods` |
| Linux | `~/.local/share/Mindustry/mods` |
| macOS | `~/Library/Application Support/Mindustry/mods` |
| Android | Einstellungen → Datenordner öffnen → `mods` |

Erfordert Mindustry **160+**.

## Einstellungen

Öffne **Einstellungen → Schematic Tidy**:

| Option | Standard | Beschreibung |
|---|---|---|
| Doppelte Schaltpläne ausblenden | An | Identische Schaltpläne ausblenden; nur Anzeige |
| Leere Tags ausblenden | Aus | Tags ohne sichtbare Schaltpläne ausblenden |

## Kompatibilität mit Schematic Sync

Wenn `schematic-sync` installiert und aktiviert ist, erkennt diese Mod es bei `ClientLoadEvent` und tritt automatisch zurück — das Ausblenden von Duplikaten und leeren Tags wird dort bereits bereitgestellt, um doppelte Einstellungen und doppelte UI-Aktualisierungen zu vermeiden. Entferne `schematic-sync`, und diese Mod übernimmt automatisch.

## Build

Reine JavaScript-Mod, keine Kompilierung erforderlich. Im Repository-Stammverzeichnis:

```bash
zip -r schematic-tidy-1.0.zip mod.hjson scripts assets bundles
```