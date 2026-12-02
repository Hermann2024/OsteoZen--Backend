# OsteoZen (front + back unifiés)

Application SaaS de dossier patient pour ostéopathes : **React (Vite)** + **Spring Boot** dans un seul dépôt, un seul JAR / un seul service déployé.

```
OsteoZen--Backend/
├── frontend/          # React (Vite)
├── src/               # Spring Boot API
├── tools/prospecting/ # Liste ostéopathes (OSM)
├── Dockerfile
├── docker-compose.yml
└── render.yaml        # Déploiement gratuit Render
```

## Démarrage local

### Option A — front et back séparés (dev)

```bash
# Terminal 1 — MySQL local + API
# DB_URL / credentials dans .env (voir .env.example)
./mvnw spring-boot:run -Dskip.frontend=true

# Terminal 2 — Vite
cd frontend && npm install && npm run dev
```

### Option B — tout-en-un (comme en prod)

```bash
./mvnw -DskipTests package
java -jar target/*.jar
# → http://localhost:5000
```

### Option C — Docker

```bash
docker compose up --build
# → http://localhost:5000
```

## Déploiement gratuit (Render)

1. Pousser ce repo sur GitHub.
2. Sur [render.com](https://render.com) : **New → Blueprint** → sélectionner le repo (`render.yaml`).
3. Plan **Free** pour le web service + Postgres free.
4. Renseigner les secrets :
   - `APP_CRYPTO_KEY` / `APP_CRYPTO_IV` (16 caractères chacun)
   - `FRONTEND_URL` = URL Render (ex. `https://osteozen.onrender.com`)
   - Stripe optionnel
5. Attendre le build Docker (~5–10 min).

**Limites free** : le service s’endort après ~15 min d’inactivité (réveil ~1 min). Le Postgres free expire à 30 jours.

## Prospection ostéopathes

```bash
python3 tools/prospecting/fetch_osteopaths_osm.py --city Paris --out paris.csv
```

Voir `tools/prospecting/README.md` (sources, RGPD).

## Variables d’environnement

Voir `.env.example`. Ne jamais committer `.env` (clés Stripe, JWT, etc.).
