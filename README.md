# Studio Log

Suivi de production musicale : projets/albums → titres → étapes → pistes par instrument.

Application statique, sans compilation ni dépendances. Les données restent sur
l'appareil (localStorage), avec export/import JSON pour les sauvegardes.

## Contenu

| Fichier | Rôle |
| --- | --- |
| `index.html` | L'application entière (HTML + CSS + JS) |
| `manifest.webmanifest` | Métadonnées d'installation PWA |
| `sw.js` | Service worker : mise en cache pour le hors-ligne |
| `fonts/`, `fonts.css` | Polices auto-hébergées (Oswald, Inter, IBM Plex Mono) |
| `icons/` | Icônes d'installation |

## Développement

Le service worker exige HTTP(S) : ouvrir `index.html` en double-clic (`file://`)
affiche bien l'app, mais sans installation ni cache hors-ligne. Pour tout tester :

```sh
python3 -m http.server 8765
# puis http://127.0.0.1:8765/
```

Après une modification de `index.html`, `sw.js` ou des assets, incrémenter
`VERSION` dans `sw.js` pour que les appareils déjà installés reçoivent la mise à
jour (un bandeau « Nouvelle version disponible » s'affiche alors).

## Déploiement

### GitHub Pages

`.github/workflows/pages.yml` publie à chaque push sur `main`. Une fois le dépôt
poussé sur GitHub : **Settings → Pages → Source : GitHub Actions**.

```sh
git remote add origin git@github.com:<compte>/studio-log.git
git push -u origin main
```

L'app fonctionne aussi bien à la racine d'un domaine que dans un sous-dossier
(`https://<compte>.github.io/studio-log/`) : tous les chemins sont relatifs.

### Netlify / Cloudflare Pages

Glisser-déposer le dossier sur <https://app.netlify.com/drop>, ou connecter le
dépôt. Aucune commande de build, aucun dossier de publication à préciser.

## Sauvegardes

Le format d'export est stable :

```json
{ "format": "studio-log", "version": 1, "exportedAt": "…",
  "projectsIndex": [], "albumsIndex": [], "projects": {}, "albums": {} }
```

Les sauvegardes existantes restent réimportables. Toute évolution du modèle de
données doit conserver la lecture de `version: 1`.

> **Changer d'URL = repartir de zéro.** Les données sont liées à l'origine
> (`file://`, `localhost`, `github.io`…). En passant d'un fichier local au site
> déployé, rien n'est transféré automatiquement : **Exporter** depuis l'ancien,
> **Restaurer** sur le nouveau.

## Licences

Code de l'application : usage personnel. Polices Oswald, Inter et IBM Plex Mono
sous SIL Open Font License 1.1.
