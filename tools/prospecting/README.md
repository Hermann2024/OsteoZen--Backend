# Prospection ostéopathes

## Ce que l’outil fournit

Script `fetch_osteopaths_osm.py` : extrait depuis **OpenStreetMap** les cabinets/praticiens tagués ostéopathe, avec **téléphone**, **email** (rare) et **site web**.

```bash
cd OsteoZen--Backend
python3 tools/prospecting/fetch_osteopaths_osm.py --city Paris --out paris.csv
python3 tools/prospecting/fetch_osteopaths_osm.py --city Lyon --require-phone --out lyon_phone.csv
```

## Sources & limites

| Source | Nom / adresse | Téléphone | Email prospection |
|--------|---------------|-----------|-------------------|
| OpenStreetMap | souvent | parfois | rare |
| RPPS (data.gouv / Annuaire Santé) | oui | non (libre accès) | non commercial |
| MSSanté | — | — | messagerie santé, **pas** pour prospecter |

Les e-mails complets sont rares en open data. En pratique : téléphone + site → contact manuel ou formulaire du site.

## Conformité (important)

- Base légale B2B, information claire, droit d’opposition.
- Ne pas scrappeur Pages Jaunes / Doctolib en masse (CGU + RGPD).
- Ne pas utiliser les BAL MSSanté pour du marketing.

## Enrichissement manuel

1. Lancer le script sur vos villes cibles.
2. Filtrer `--require-phone`.
3. Visiter le `website` pour récupérer un email de contact cabinet (s’il est publié).
4. Exporter vers votre CRM / séquence d’emailing conforme.
