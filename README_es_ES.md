### `README_es_ES.md` (Español)

```markdown
[English](README.md) | [简体中文](README_zh_CN.md) | [繁體中文](README_zh_TW.md) | [Deutsch](README_de_DE.md) | [**Español**](README_es_ES.md) | [Français](README_fr_FR.md) | [日本語](README_ja_JP.md) | [한국어](README_ko_KR.md) | [Русский](README_ru_RU.md)
```
# Schematic Tidy

Un mod ligero del lado del cliente para Mindustry: oculta esquemas duplicados y etiquetas sin esquemas. Solo afecta a la visualización: nunca modifica ni elimina archivos.

## Funciones

- **Ocultar esquemas duplicados** — compara el contenido serializado de cada esquema (tamaño, bloques, configuración, etiquetas) mediante una huella MD5. Todos los esquemas se mantienen en memoria, por lo que desactivar la opción restaura la lista completa de inmediato.
- **Ocultar etiquetas vacías** — conserva solo las etiquetas usadas por los esquemas visibles. La lista original de etiquetas se conserva y las etiquetas de máquinas/iconos funcionan como de costumbre.
- **Solo cliente** — declarado `hidden: true` en `mod.hjson`: no añade contenido al juego y no requiere que otros jugadores en multijugador lo instalen.

## Instalación

Descarga `schematic-tidy-1.0.zip` desde Releases y colócalo en la carpeta `mods/` de tu juego (sin descomprimir), luego reinicia.

| SO | Directorio de datos |
|---|---|
| Windows | `%APPDATA%\Mindustry\mods` |
| Linux | `~/.local/share/Mindustry/mods` |
| macOS | `~/Library/Application Support/Mindustry/mods` |
| Android | Ajustes → Abrir carpeta de datos → `mods` |

Requiere Mindustry **160+**.

## Ajustes

Abre **Ajustes → Schematic Tidy**:

| Opción | Predeterminado | Descripción |
|---|---|---|
| Ocultar esquemas duplicados | Activado | Oculta esquemas idénticos; solo visualización |
| Ocultar etiquetas vacías | Desactivado | Oculta etiquetas sin esquemas visibles actualmente |

## Compatibilidad con Schematic Sync

Si `schematic-sync` está instalado y activado, este mod lo detecta en `ClientLoadEvent` y cede automáticamente — la ocultación de duplicados y de etiquetas vacías ya está incluida allí, evitando ajustes duplicados y refrescos de UI redundantes. Elimina `schematic-sync` y este mod tomará el control automáticamente.

## Compilación

Mod de JavaScript puro, no requiere compilación. Desde la raíz del repositorio:

```bash
zip -r schematic-tidy-1.0.zip mod.hjson scripts assets bundles
```