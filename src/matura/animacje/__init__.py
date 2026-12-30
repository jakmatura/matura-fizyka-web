"""Interaktywne animacje do rozwiązań: jeden plik JS na animację, bez zewnętrznych bibliotek.

Plik ``<nazwa>.js`` definiuje ``ANIMACJA = {fizyka, start(element, dane)}``; ``fizyka`` to czyste
funkcje, sprawdzane w testach z wynikami zadań.
"""

import json
from pathlib import Path

KATALOG = Path(__file__).parent

# Animacje do zadań CKE: dane przepisane ręcznie z arkusza, wyniki sprawdzane w testach z zasadami oceniania.
# W 7.1 ogniskowa nie jest podana, bo to wynik 7.2. W 7.3 odległości są w jednostkach f, a wysokości linii l i l′
# (71 i 129 pikseli nad osią) zmierzono na rysunku.
CKE = {
    "2024-czerwiec-7-1": {"nazwa": "soczewka", "dane": {"widok": "rodzaj", "f": 10, "x": 8, "x1": 8, "x2": 12}},
    "2024-czerwiec-7-2": {"nazwa": "soczewka", "dane": {"widok": "ogniskowa", "f": 10, "x": 8, "x1": 8, "x2": 12}},
    "2024-czerwiec-7-3": {"nazwa": "soczewka", "dane": {"widok": "konstrukcja", "f": 1, "x": 0.45, "p": 1.82}},
}


def skrypt(nazwa):
    return "\n".join((KATALOG / f"{n}.js").read_text(encoding="utf-8") for n in ("wspolne", nazwa))


def nazwy():
    return sorted(p.stem for p in KATALOG.glob("*.js") if p.stem != "wspolne")


def strona(nazwa, dane=None, styl_dodatkowy=""):
    """Samodzielna strona HTML z animacją startującą z danych zadania; bez ``dane`` czyta je z adresu po ``#``."""
    styl = (KATALOG / "styl.css").read_text(encoding="utf-8")
    # Adres z ``skrot`` pokazuje samą scenę, bez suwaków i wykresów.
    dane_js = "JSON.parse(decodeURIComponent(location.hash.slice(1)))" if dane is None else json.dumps(dane).replace("</", "<\\/")
    return (
        '<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f'<style>{styl}{styl_dodatkowy}</style></head><body><div id="animacja"></div>'
        '<script>document.body.classList.toggle("skrot", /[?&]skrot/.test(location.search));</script>'
        f'<script>{skrypt(nazwa)}\nANIMACJA.start(document.getElementById("animacja"), {dane_js});</script></body></html>'
    )
