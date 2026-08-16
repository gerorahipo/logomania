# LogoMania

Jeu web/PWA « devine la marque à partir de son logo », mêlant marques
**ivoiriennes** (SOLIBRA, Moov, NSIA…) et internationales. SPA vanilla JS,
sans serveur, stockage local (IndexedDB via Dexie). Cf. `PRD_LogoMania_v1.docx`.

## Lancer en local
```bash
python -m http.server 8123
```
Puis ouvrir http://localhost:8123 (un service worker rend l'app installable/offline).

## Architecture
| Fichier | Rôle |
|---|---|
| `index.html` | Point d'entrée, charge Dexie (CDN) + scripts |
| `css/styles.css` | Design system (claymorphism + bento, palette 🇨🇮, typo Baloo 2/Nunito) |
| `js/data.js` | Catalogue de marques (PRD §10), logos SVG embarqués |
| `js/db.js` | IndexedDB (Dexie) + économie : vies, pièces, indices, progression |
| `js/app.js` | Routeur SPA, HUD, écrans (accueil, catégories, niveaux, jeu) |
| `js/modes/letters.js` | Mode 1 — lettres à assembler (PRD §5.2) |
| `js/modes/puzzle.js` | Mode 2 — puzzle rotation 90° (PRD §5.3) |
| `manifest.json`, `sw.js` | PWA installable + cache offline |

## Économie (PRD §6, valeurs à équilibrer en playtest)
3 vies · régén 1/30 min · reset quotidien · +5 pièces/bonne réponse ·
bonus quotidien +20 · indice (révèle une lettre) = 10 pièces.
Économie **partagée** entre les deux modes.

## À faire pour la production
- Remplacer les wordmarks SVG générés par les **logos officiels normalisés**
  (Simple Icons pour l'international, logos CI maison — cf. PRD §4).
- Affiner l'éligibilité `puzzle:false` des logos à grand aplat uni (PRD point 11).
- Générer les icônes PWA PNG (192/512) si besoin au-delà du SVG.
