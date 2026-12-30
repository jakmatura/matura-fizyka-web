"""Wersja webowa: samodzielny katalog plików statycznych, bez Pythona po stronie serwera."""

import hashlib
import json
import shutil
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from . import animacje
from .arkusz_probny import kolejnosc
from .baza import NAZWY_DZIALOW, wczytaj
from .generator import generuj
from .szablony import SZABLONY

KORZEN = Path(__file__).resolve().parents[2]
WARIANTY = 30
POLA_NOWE = (
    "id", "dzial", "temat", "punkty", "tresc", "odpowiedz", "wyniki", "rozwiazanie",
    "szablon", "wybory", "zasady", "rysunek", "animacja",
)  # fmt: skip
ZNACZNIK = ".strona-matura"


def dane(warianty=WARIANTY):
    cke = [
        {
            **{k: z[k] for k in ("id", "dzial", "temat", "punkty", "tresc", "obrazy", "obrazy_rozwiazania", "wymagania")},
            **{k: z["zrodlo"][k] for k in ("rok", "sesja", "numer")},
            **({"animacja": animacje.CKE[z["id"]]} if z["id"] in animacje.CKE else {}),
        }
        for z in sorted(wczytaj(KORZEN / "data" / "zadania.json"), key=kolejnosc)
    ]
    nowe = [
        {
            "id": s.id, "dzial": s.dzial, "temat": s.temat, "wzorzec": s.wzorzec, "zycie": s.zycie,
            "zadania": [{k: z[k] for k in POLA_NOWE if k in z} for z in generuj(s.id, warianty, seed=2027)],
        }
        for s in SZABLONY.values()
    ]  # fmt: skip
    return {"dzialy": NAZWY_DZIALOW, "cke": cke, "nowe": nowe}


def _ikona(cel, bok):
    from PIL import Image

    Image.open(KORZEN / "web" / "logo.jpg").convert("RGB").resize((bok, bok), Image.LANCZOS).save(cel, optimize=True)


def _przytnij(zrodlo, cel):
    """Obcina puste marginesy boczne wycinka; stały zakres utrzymuje jednakową wielkość tekstu."""
    from PIL import Image, ImageChops

    obraz = Image.open(zrodlo)
    ramka = ImageChops.invert(obraz.convert("L")).point(lambda v: 255 if v > 25 else 0).getbbox()
    lewo, prawo = min(60, max(0, ramka[0] - 6)), max(904, min(obraz.width, ramka[2] + 6))
    cel.parent.mkdir(parents=True, exist_ok=True)
    obraz.crop((lewo, 0, prawo, obraz.height)).save(cel, optimize=True)


def zbuduj(cel, warianty=WARIANTY):
    """Tworzy stronę w katalogu ``cel``; zastępuje tylko katalog utworzony wcześniej przez tę funkcję."""
    cel = Path(cel)
    if cel.exists():
        if any(cel.iterdir()) and not (cel / ZNACZNIK).exists():
            raise ValueError(f"Katalog {cel} nie jest pusty i nie zawiera strony. Podaj inny.")
        shutil.rmtree(cel)
    shutil.copytree(KORZEN / "web", cel)
    styl_animacji = (cel / "animacje.css").read_text(encoding="utf-8")
    (cel / "animacje.css").unlink()
    (cel / ZNACZNIK).touch()
    (cel / "dane.json").write_text(json.dumps(dane(warianty), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    zrodlo = KORZEN / "data" / "obrazy"
    wycinki = sorted(zrodlo.rglob("*.png"))
    with ThreadPoolExecutor(4) as pula:
        list(pula.map(_przytnij, wycinki, [cel / "obrazy" / p.relative_to(zrodlo) for p in wycinki]))
    shutil.copytree(Path(__file__).parent / "szablony" / "rysunki", cel / "rysunki")
    (cel / "animacje").mkdir()
    for nazwa in animacje.nazwy():
        (cel / "animacje" / f"{nazwa}.html").write_text(animacje.strona(nazwa, styl_dodatkowy=styl_animacji), encoding="utf-8")
    for bok in (192, 512):
        _ikona(cel / f"ikona-{bok}.png", bok)
    (cel / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")
    (cel / ".nojekyll").touch()

    # Poza obrazami wszystko jest dostępne bez internetu od pierwszego otwarcia.
    pliki = sorted(p.relative_to(cel).as_posix() for p in cel.rglob("*") if p.is_file() and not p.name.startswith("."))
    podstawa = [p for p in pliki if not p.startswith("obrazy/") and p not in ("sw.js", "robots.txt")]
    skrot = hashlib.sha256()
    for p in pliki:
        skrot.update(p.encode() + (cel / p).read_bytes())
    for nazwa in ("sw.js", "index.html", "aplikacja.js"):
        tekst = (cel / nazwa).read_text(encoding="utf-8").replace("WERSJA_PLIKOW", skrot.hexdigest()[:12])
        (cel / nazwa).write_text(tekst.replace("= PLIKI;", f"= {json.dumps(['./', *podstawa], ensure_ascii=False)};"), encoding="utf-8")
    return cel
