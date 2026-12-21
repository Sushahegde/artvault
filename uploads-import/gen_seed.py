"""Builds the V2 seed migration from manifest.tsv.

Run from the project root:  python3 -I uploads-import/gen_seed.py
Each image must exist at web/public/sketches/<slug-of-title>.jpg.

V2 has already run on the production database (Neon). Regenerating it changes its checksum, and Flyway
then refuses to start the API. For changes after launch, write a new migration (V5, V6...) instead.
This script only runs with --force, for a database you are about to wipe.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "uploads-import" / "manifest.tsv"
SKETCHES = ROOT / "web" / "public" / "sketches"
OUT = ROOT / "src" / "main" / "resources" / "db" / "migration" / "V2__seed_sample_artworks.sql"

# When each sketch was photographed (album order), used as created_at so the gallery shows newest first.
DATES = {"05": "2022-10-23 00:43:18", "06": "2022-11-10 10:55:25", "07": "2022-11-10 10:55:30",
         "08": "2022-11-10 10:56:22", "09": "2022-11-10 10:56:32", "10": "2022-11-10 10:56:40",
         "11": "2022-11-10 10:56:48", "12": "2022-11-10 10:56:55", "13": "2022-11-10 10:57:18",
         "14": "2022-11-10 10:57:47", "15": "2022-11-10 10:57:54", "16": "2022-12-12 12:02:59",
         "17": "2022-12-12 12:03:13", "18": "2022-12-12 12:07:31", "19": "2022-12-12 12:16:47",
         "20": "2022-12-12 12:17:06", "21": "2022-12-12 12:17:19", "23": "2023-02-12 22:17:44",
         "25": "2025-04-11 15:51:17", "01": "2025-04-11 15:51:20", "02": "2025-04-11 15:51:22",
         "03": "2025-06-12 18:47:35", "27": "2025-06-13 22:31:58", "28": "2025-06-20 16:33:36",
         "30": "2026-04-12 22:06:47", "31": "2026-04-24 15:09:09", "32": "2026-04-24 15:10:19",
         "34": "2026-09-12 21:31:43", "35": "2026-09-13 10:29:25", "36": "2026-12-17 18:37:52"}


def slug(title):
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")


def q(s):
    return "'" + s.replace("'", "''") + "'"


if "--force" not in sys.argv:
    sys.exit(__doc__)

rows = [l.rstrip("\n").split("\t") for l in MANIFEST.open() if l.strip() and not l.startswith("#")]
titles = [r[1] for r in rows]
if len(set(titles)) != len(titles):
    sys.exit("Titles must be unique (the tag links match on title)")
missing = [slug(t) for t in titles if not (SKETCHES / f"{slug(t)}.jpg").exists()]
if missing:
    sys.exit("Missing images in web/public/sketches/: " + ", ".join(missing))

tags = sorted({t.strip().lower() for r in rows for t in r[3].split(",") if t.strip()})
L = ["-- Seed data: Susha's sketches, so a fresh database starts with the real gallery.",
     "-- Generated from uploads-import/manifest.tsv by uploads-import/gen_seed.py.",
     "-- The images live in the website (web/public/sketches/), so image_url is a path on the site, not a full URL.",
     "-- created_at is the date each sketch was photographed. image_public_id stays NULL: these files aren't in",
     "-- the upload storage, so deleting one in the admin removes the row and leaves the file alone.",
     "",
     "INSERT INTO tags (name) VALUES",
     "    " + ", ".join(f"({q(t)})" for t in tags) + ";",
     "",
     "INSERT INTO artworks (title, description, medium, image_url, featured, created_at) VALUES"]
L.append(",\n".join(
    f"    ({q(t)}, {q(d)}, {q(m)},\n     {q('/sketches/' + slug(t) + '.jpg')}, "
    f"{'TRUE ' if fe == 'true' else 'FALSE'}, TIMESTAMPTZ {q(DATES[f] + '+05:30')})"
    for f, t, m, tg, fe, d in rows) + ";")
L += ["", "INSERT INTO artwork_tags (artwork_id, tag_id)", "SELECT a.id, t.id", "FROM (VALUES"]
L.append(",\n".join(f"    ({q(r[1])}, {q(tg.strip().lower())})" for r in rows for tg in r[3].split(",") if tg.strip()))
L += [") AS seed(title, tag)", "JOIN artworks a ON a.title = seed.title", "JOIN tags t ON t.name = seed.tag;", ""]
OUT.write_text("\n".join(L))
print(f"Wrote {OUT.relative_to(ROOT)}: {len(rows)} artworks, {len(tags)} tags")
