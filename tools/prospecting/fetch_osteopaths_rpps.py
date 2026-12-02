#!/usr/bin/env python3
"""
Extrait les ostéopathes depuis l'open data RPPS (Annuaire Santé / data.gouv.fr).

Colonnes utiles : nom, adresse structure, téléphone structure, email structure.
Beaucoup de lignes n'ont pas de téléphone/email renseignés — on filtre.

Usage:
  python3 tools/prospecting/fetch_osteopaths_rpps.py --dept 75 --out paris_rpps.csv
  python3 tools/prospecting/fetch_osteopaths_rpps.py --require-phone --out osteo_phone.csv
  python3 tools/prospecting/fetch_osteopaths_rpps.py --city "Lyon" --require-contact --out lyon.csv

Source : Licence Ouverte 2.0 — Agence du Numérique en Santé.
Prospection B2B : respectez RGPD / droit d'opposition.
"""

from __future__ import annotations

import argparse
import csv
import io
import sys
import urllib.request
from typing import Iterable

# URL "latest" data.gouv (redirige vers le fichier du jour)
DEFAULT_URL = (
    "https://www.data.gouv.fr/api/1/datasets/r/fffda7e9-0ea2-4c35-bba0-4496f3af935d"
)

# Code profession ostéopathe (RPPS)
OSTEO_CODE = "71"


def open_stream(url: str):
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "OsteoZen-Prospecting/1.0 (B2B research; RPPS open data)"},
    )
    return urllib.request.urlopen(req, timeout=600)


def iter_rows(stream) -> Iterable[dict[str, str]]:
    # Le fichier est en latin-1 / cp1252 selon les exports ANS ; utf-8 avec replace au besoin
    text = io.TextIOWrapper(stream, encoding="utf-8", errors="replace", newline="")
    reader = csv.DictReader(text, delimiter="|")
    for row in reader:
        yield row


def build_address(row: dict[str, str]) -> str:
    parts = [
        row.get("Numéro Voie (coord. structure)", ""),
        row.get("Indice répétition voie (coord. structure)", ""),
        row.get("Libellé type de voie (coord. structure)", ""),
        row.get("Libellé Voie (coord. structure)", ""),
    ]
    return " ".join(p for p in parts if p).strip()


def main() -> int:
    parser = argparse.ArgumentParser(description="Ostéopathes RPPS open data")
    parser.add_argument("--url", default=DEFAULT_URL)
    parser.add_argument("--out", default="osteopaths_rpps.csv")
    parser.add_argument("--dept", help="Code département (ex: 75) — via champ dept OU préfixe CP")
    parser.add_argument("--postcode-prefix", help="Préfixe code postal (ex: 75, 690, 13)")
    parser.add_argument("--city", help="Libellé commune (contient, insensible casse)")
    parser.add_argument("--require-phone", action="store_true")
    parser.add_argument("--require-email", action="store_true")
    parser.add_argument(
        "--require-contact",
        action="store_true",
        help="Au moins un téléphone OU un email",
    )
    parser.add_argument("--limit", type=int, default=0, help="Max lignes (0 = illimité)")
    args = parser.parse_args()

    print(f"Téléchargement / stream RPPS…\n{args.url}", file=sys.stderr)

    fieldnames = [
        "rpps",
        "civility",
        "last_name",
        "first_name",
        "profession",
        "mode",
        "structure",
        "street",
        "postcode",
        "city",
        "department",
        "phone",
        "phone2",
        "email",
        "source",
    ]

    kept = 0
    scanned = 0
    with_phone = 0
    with_email = 0

    with open_stream(args.url) as raw, open(args.out, "w", newline="", encoding="utf-8") as out:
        writer = csv.DictWriter(out, fieldnames=fieldnames)
        writer.writeheader()
        for row in iter_rows(raw):
            scanned += 1
            if scanned % 200_000 == 0:
                print(f"… {scanned:,} lignes scannées, {kept:,} gardées", file=sys.stderr)

            if (row.get("Code profession") or "").strip() != OSTEO_CODE:
                continue

            phone = (row.get("Téléphone (coord. structure)") or "").strip()
            phone2 = (row.get("Téléphone 2 (coord. structure)") or "").strip()
            email = (row.get("Adresse e-mail (coord. structure)") or "").strip()
            city = (row.get("Libellé commune (coord. structure)") or "").strip()
            dept = (row.get("Code Département (structure)") or "").strip()
            postcode = (row.get("Code postal (coord. structure)") or "").strip()

            # Le champ département est souvent vide → on se rabat sur le CP
            if args.dept:
                want = args.dept.lstrip("0") or "0"
                dept_ok = dept and (dept.lstrip("0") == want or dept == args.dept or dept.zfill(3) == args.dept.zfill(3))
                cp_ok = postcode.startswith(args.dept) or postcode.startswith(want.zfill(2))
                if not (dept_ok or cp_ok):
                    continue
            if args.postcode_prefix and not postcode.startswith(args.postcode_prefix):
                continue
            if args.city and args.city.lower() not in city.lower():
                continue
            if args.require_phone and not (phone or phone2):
                continue
            if args.require_email and not email:
                continue
            if args.require_contact and not (phone or phone2 or email):
                continue

            record = {
                "rpps": (row.get("Identifiant PP") or "").strip(),
                "civility": (row.get("Libellé civilité d'exercice") or row.get("Libellé civilité") or "").strip(),
                "last_name": (row.get("Nom d'exercice") or "").strip(),
                "first_name": (row.get("Prénom d'exercice") or "").strip(),
                "profession": (row.get("Libellé profession") or "").strip(),
                "mode": (row.get("Libellé mode exercice") or "").strip(),
                "structure": (row.get("Raison sociale site") or row.get("Enseigne commerciale site") or "").strip(),
                "street": build_address(row),
                "postcode": (row.get("Code postal (coord. structure)") or "").strip(),
                "city": city,
                "department": dept,
                "phone": phone,
                "phone2": phone2,
                "email": email,
                "source": "RPPS Annuaire Santé (data.gouv.fr)",
            }
            writer.writerow(record)
            kept += 1
            if phone or phone2:
                with_phone += 1
            if email:
                with_email += 1
            if args.limit and kept >= args.limit:
                break

    print(
        f"OK → {args.out}\n"
        f"Scannées: {scanned:,} | Ostéopathes gardés: {kept:,} "
        f"({with_phone:,} tél, {with_email:,} email)",
        file=sys.stderr,
    )
    print(
        "Source: ANS / data.gouv.fr — Licence Ouverte 2.0. "
        "Usage prospection: base légale + information + opposition.",
        file=sys.stderr,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
