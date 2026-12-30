### `README_fr_FR.md` (Français)

```markdown
[English](README.md) | [简体中文](README_zh_CN.md) | [繁體中文](README_zh_TW.md) | [Deutsch](README_de_DE.md) | [Español](README_es_ES.md) | [**Français**](README_fr_FR.md) | [日本語](README_ja_JP.md) | [한국어](README_ko_KR.md) | [Русский](README_ru_RU.md)
```
# Schematic Tidy

Un mod léger côté client pour Mindustry : masquer les schémas en double et masquer les balises sans schémas. Uniquement visuel — ne modifie ni ne supprime jamais de fichiers.

## Fonctionnalités

- **Masquer les schémas en double** — compare le contenu sérialisé de chaque schéma (taille, blocs, configuration, balises) à l'aide d'une empreinte MD5. Tous les schémas sont conservés en mémoire, donc désactiver l'option restaure immédiatement la liste complète.
- **Masquer les balises vides** — ne conserve que les balises réellement utilisées par les schémas visibles. La liste d'origine est préservée et les balises de machines/icônes fonctionnent normalement.
- **Client uniquement** — déclaré `hidden: true` dans `mod.hjson` : n'ajoute aucun contenu de jeu et ne nécessite pas que les autres joueurs en multijoueur l'installent.

## Installation

Téléchargez `schematic-tidy-1.0.zip` depuis Releases et placez-le dans le dossier `mods/` de votre jeu (sans le décompresser), puis redémarrez.

| OS | Répertoire de données |
|---|---|
| Windows | `%APPDATA%\Mindustry\mods` |
| Linux | `~/.local/share/Mindustry/mods` |
| macOS | `~/Library/Application Support/Mindustry/mods` |
| Android | Paramètres → Ouvrir le dossier de données → `mods` |

Nécessite Mindustry **160+**.

## Paramètres

Ouvrez **Paramètres → Schematic Tidy** :

| Option | Par défaut | Description |
|---|---|---|
| Masquer les schémas en double | Activé | Masque les schémas identiques ; visuel uniquement |
| Masquer les balises vides | Désactivé | Masque les balises sans schémas visibles actuellement |

## Compatibilité avec Schematic Sync

Si `schematic-sync` est installé et activé, ce mod le détecte lors de `ClientLoadEvent` et s'efface automatiquement — le masquage des doublons et des balises vides y est déjà fourni, évitant les paramètres en double et les rafraîchissements d'interface redondants. Supprimez `schematic-sync` et ce mod prendra automatiquement le relais.

## Compilation

Mod JavaScript pur, aucune compilation requise. Depuis la racine du dépôt :

```bash
zip -r schematic-tidy-1.0.zip mod.hjson scripts assets bundles
```