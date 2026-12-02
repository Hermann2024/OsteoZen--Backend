#!/usr/bin/env python3
"""
Liste des ostéopathes publics (OpenStreetMap) avec téléphone / email / site.

Usage:
  python3 tools/prospecting/fetch_osteopaths_osm.py --city Paris --out prospects.csv
  python3 tools/prospecting/fetch_osteopaths_osm.py --bbox 48.8,2.2,48.9,2.4 --out ile-de-france.csv

Conformité:
  - Données OSM (ODbL) : attribution OpenStreetMap contributors.
  - La prospection B2B e-mail/SMS reste encadrée (RGPD / ePrivacy) :
    base légale, information, droit d'opposition, pas de listes revendues.
  - Les e-mails MSSanté (annuaire santé) ne sont PAS destinés à la prospection commerciale.
"""

from __future__ import annotations

import argparse
import csv
import json
import sys
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

OVERPASS_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]

CITY_BBOX = {
    "paris": (48.815, 2.225, 48.902, 2.470),
    "lyon": (45.707, 4.772, 45.808, 4.899),
    "marseille": (43.230, 5.320, 43.360, 5.500),
    "lille": (50.600, 3.000, 50.680, 3.150),
    "bordeaux": (44.800, -0.650, 44.900, -0.520),
    "toulouse": (43.540, 1.380, 43.670, 1.520),
    "nantes": (47.180, -1.620, 47.270, -1.480),
    "nice": (43.650, 7.180, 43.740, 7.320),
    "strasbourg": (48.540, 7.700, 48.620, 7.810),
    "rennes": (48.080, -1.730, 48.150, -1.620),
}


def build_query(south: float, west: float, north: float, east: float) -> str:
    bbox = f"{south},{west},{north},{east}"
    return f"""
[out:json][timeout:90];
(
  node["healthcare"="osteopath"]({bbox});
  way["healthcare"="osteopath"]({bbox});
  node["amenity"="doctors"]["healthcare:speciality"~"osteopath",i]({bbox});
  way["amenity"="doctors"]["healthcare:speciality"~"osteopath",i]({bbox});
  node["office"="therapist"]["healthcare:speciality"~"osteopath",i]({bbox});
  node["name"~"[Oo]stéo",i]["phone"]({bbox});
  node["name"~"[Oo]steopath",i]["phone"]({bbox});
);
out center tags;
"""


def fetch_overpass(query: str) -> dict[str, Any]:
    data = urllib.parse.urlencode({"data": query}).encode("utf-8")
    last_error: Exception | None = None
    for url in OVERPASS_ENDPOINTS:
        try:
            req = urllib.request.Request(
                url,
                data=data,
                headers={"User-Agent": "OsteoZen-Prospecting/1.0 (legitimate B2B research)"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=120) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as exc:  # noqa: BLE001 — on bascule sur le miroir suivant
            last_error = exc
            print(f"Miroir Overpass en échec ({url}): {exc}", file=sys.stderr)
    raise RuntimeError(f"Tous les miroirs Overpass ont échoué: {last_error}")


def normalize(el: dict[str, Any]) -> dict[str, str] | None:
    tags = el.get("tags") or {}
    name = tags.get("name") or tags.get("operator") or ""
    phone = tags.get("phone") or tags.get("contact:phone") or tags.get("mobile") or ""
    email = tags.get("email") or tags.get("contact:email") or ""
    website = tags.get("website") or tags.get("contact:website") or tags.get("url") or ""
    city = tags.get("addr:city") or tags.get("addr:municipality") or ""
    postcode = tags.get("addr:postcode") or ""
    street = " ".join(
        x for x in [tags.get("addr:housenumber", ""), tags.get("addr:street", "")] if x
    ).strip()

    if not name and not phone and not email:
        return None
    if not phone and not email and not website:
        return None

    lat = el.get("lat") or (el.get("center") or {}).get("lat") or ""
    lon = el.get("lon") or (el.get("center") or {}).get("lon") or ""

    return {
        "name": name,
        "phone": phone,
        "email": email,
        "website": website,
        "street": street,
        "postcode": postcode,
        "city": city,
        "lat": str(lat),
        "lon": str(lon),
        "osm_id": f"{el.get('type')}/{el.get('id')}",
        "source": "OpenStreetMap",
    }


def parse_bbox(raw: str) -> tuple[float, float, float, float]:
    parts = [float(x.strip()) for x in raw.split(",")]
    if len(parts) != 4:
        raise ValueError("bbox attendu: south,west,north,east")
    return parts[0], parts[1], parts[2], parts[3]


def main() -> int:
    parser = argparse.ArgumentParser(description="Prospects ostéopathes via OpenStreetMap")
    parser.add_argument("--city", help=f"Ville prédéfinie: {', '.join(CITY_BBOX)}")
    parser.add_argument("--bbox", help="south,west,north,east")
    parser.add_argument("--out", default="osteopaths_prospects.csv")
    parser.add_argument("--require-phone", action="store_true", help="Garder seulement ceux avec téléphone")
    parser.add_argument("--require-email", action="store_true", help="Garder seulement ceux avec email")
    args = parser.parse_args()

    if args.bbox:
        south, west, north, east = parse_bbox(args.bbox)
    elif args.city:
        key = args.city.strip().lower()
        if key not in CITY_BBOX:
            print(f"Ville inconnue. Choix: {', '.join(CITY_BBOX)}", file=sys.stderr)
            return 2
        south, west, north, east = CITY_BBOX[key]
    else:
        # Île-de-France élargi par défaut
        south, west, north, east = 48.70, 2.00, 49.05, 2.70

    print(f"Requête Overpass bbox=({south},{west},{north},{east}) …", file=sys.stderr)
    try:
        payload = fetch_overpass(build_query(south, west, north, east))
    except urllib.error.HTTPError as exc:
        print(f"Erreur Overpass HTTP {exc.code}: {exc.reason}", file=sys.stderr)
        return 1
    except Exception as exc:
        print(f"Échec requête: {exc}", file=sys.stderr)
        return 1

    rows: list[dict[str, str]] = []
    seen: set[str] = set()
    for el in payload.get("elements", []):
        row = normalize(el)
        if not row:
            continue
        if args.require_phone and not row["phone"]:
            continue
        if args.require_email and not row["email"]:
            continue
        key = (row["name"] + "|" + row["phone"] + "|" + row["email"]).lower()
        if key in seen:
            continue
        seen.add(key)
        rows.append(row)

    rows.sort(key=lambda r: (r["city"], r["name"]))

    fieldnames = [
        "name", "phone", "email", "website", "street", "postcode", "city",
        "lat", "lon", "osm_id", "source",
    ]
    with open(args.out, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    with_phone = sum(1 for r in rows if r["phone"])
    with_email = sum(1 for r in rows if r["email"])
    print(
        f"OK → {args.out} : {len(rows)} fiches "
        f"({with_phone} tél, {with_email} email)",
        file=sys.stderr,
    )
    print(
        "Attribution: © OpenStreetMap contributors (ODbL). "
        "Usage prospection: respectez RGPD / droit d'opposition.",
        file=sys.stderr,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
