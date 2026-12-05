# Paladium Package Explorer

Visualiseur de l'export de données d'un compte Paladium, dans l'esprit de discordpackage.com.

**Tout est traité dans le navigateur** : l'app est un export statique Next.js (`output: "export"`),
sans serveur ni API. Les fichiers sont lus avec l'API File + `fflate` (zip), gardés en mémoire
uniquement, et disparaissent à la fermeture de l'onglet.

Les seules requêtes réseau envoient des UUID Minecraft (jamais le reste de l'export) :
ton skin dans la barre latérale et les skins de tes amis via mc-heads.net, leurs pseudos via playerdb.co.

## Lancer

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # génère le site statique dans out/
```

## Docker

```bash
docker build -t paladium-package-explorer .
docker run -p 8080:80 paladium-package-explorer   # http://localhost:8080
# ou l'image publiée :
docker run -p 8080:80 ghcr.io/palaguidebot/paladium-package-explorer
```

Le workflow `.github/workflows/docker.yml` build et publie l'image sur le GitHub Container Registry
(`ghcr.io/palaguidebot/paladium-package-explorer`) à chaque push sur `main`. Aucun secret à configurer :
le workflow utilise le `GITHUB_TOKEN` fourni par GitHub Actions.

## Structure

- `src/lib/parse.ts` — lecture zip / dossier / JSON, mapping des fichiers connus
- `src/lib/format.ts` — décodage des formats Paladium (objets base64, cadeaux, raisons PB, IP…)
- `src/lib/demo.ts` — export fictif pour le bouton « démo »
- `src/components/sections/*` — une vue par section
- `src/components/charts.tsx` — graphiques SVG sans dépendance
