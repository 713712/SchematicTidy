### `README_ko_KR.md` (한국어)

```markdown
[English](README.md) | [简体中文](README_zh_CN.md) | [繁體中文](README_zh_TW.md) | [Deutsch](README_de_DE.md) | [Español](README_es_ES.md) | [Français](README_fr_FR.md) | [日本語](README_ja_JP.md) | [**한국어**](README_ko_KR.md) | [Русский](README_ru_RU.md)
```
# Schematic Tidy

가벼운 클라이언트 전용 Mindustry 모드: 중복 스키매틱을 숨기고, 스키매틱이 없는 태그를 숨깁니다. 표시만 변경하며 파일을 수정하거나 삭제하지 않습니다.

## 기능

- **중복 스키매틱 숨기기** — 각 스키매틱의 직렬화된 내용(크기, 블록, 설정, 태그)을 MD5 지문으로 비교합니다. 모든 스키매틱은 메모리에 유지되므로 설정을 끄면 전체 목록이 즉시 복원됩니다.
- **빈 태그 숨기기** — 현재 표시되는 스키매틱에서 실제로 사용하는 태그만 남깁니다. 원래 태그 목록은 유지되며 기계/아이콘 태그는 평소처럼 작동합니다.
- **클라이언트 전용** — `mod.hjson`에 `hidden: true`로 선언: 게임 콘텐츠를 추가하지 않으며 멀티플레이어에서 다른 플레이어가 설치할 필요가 없습니다.

## 설치

Releases에서 `schematic-tidy-1.0.zip`을 다운로드해 게임의 `mods/` 폴더에 넣고(압축 해제 불필요) 재시작하세요.

| OS | 데이터 디렉터리 |
|---|---|
| Windows | `%APPDATA%\Mindustry\mods` |
| Linux | `~/.local/share/Mindustry/mods` |
| macOS | `~/Library/Application Support/Mindustry/mods` |
| Android | 설정 → 데이터 폴더 열기 → `mods` |

Mindustry **160+** 필요.

## 설정

**설정 → Schematic Tidy** 열기:

| 옵션 | 기본값 | 설명 |
|---|---|---|
| 중복 스키매틱 숨기기 | 켬 | 내용이 동일한 스키매틱 숨김, 표시 전용 |
| 빈 태그 숨기기 | 끔 | 현재 표시되는 스키매틱이 없는 태그 숨김 |

## Schematic Sync 호환성

`schematic-sync`가 설치되어 활성화되어 있으면 이 모드는 `ClientLoadEvent`에서 이를 감지하고 자동으로 양보합니다. 중복 숨기기와 빈 태그 숨기기는 이미 해당 모드에서 제공하므로 중복 설정과 중복 UI 새로고침을 방지합니다. `schematic-sync`를 제거하면 이 모드가 자동으로 이어받습니다.

## 빌드

순수 JavaScript 모드이므로 컴파일이 필요 없습니다. 리포지토리 루트에서:

```bash
zip -r schematic-tidy-1.0.zip mod.hjson scripts assets bundles
```
