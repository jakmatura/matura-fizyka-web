"""Interaktywne animacje do rozwiązań: jeden plik JS na animację, bez zewnętrznych bibliotek.

Plik ``<nazwa>.js`` definiuje ``ANIMACJA = {fizyka, start(element, dane)}``; ``fizyka`` to czyste
funkcje, sprawdzane w testach z wynikami zadań.
"""

import json
from pathlib import Path

KATALOG = Path(__file__).parent

# Animacje do zadań CKE: dane przepisane ręcznie z arkusza, wyniki sprawdzane w testach z zasadami oceniania.
# Tam, gdzie arkusz nie podaje centymetrów, odległości są w jednostkach f i pochodzą z pomiaru rysunku:
# czerwiec 2023, 7.1 (położenie strzałki w kluczu), czerwiec 2024, 7.3 (linie l i l′ są 71 i 129 pikseli nad osią),
# grudzień 2024, 7 (podziałka co f/4). Animacja nie podaje wyniku następnego podpunktu.
CKE = {
    "2023-czerwiec-7-1": {"nazwa": "soczewka", "dane": {"widok": "lupa", "f": 1, "x": 0.62}},
    "2023-czerwiec-7-2": {"nazwa": "soczewka", "dane": {"widok": "powiekszenie", "f": 7.5, "x": 6, "p": 5}},
    "2024-maj-9-1": {"nazwa": "dwie-soczewki", "dane": {"widok": "wiazka", "f1": 15, "f2": 40, "L": 55, "d1": 2.25}},
    "2024-maj-9-2": {"nazwa": "dwie-soczewki", "dane": {"widok": "wiazka", "f1": -15, "f2": 40, "L": 25}},
    "2024-czerwiec-7-1": {"nazwa": "soczewka", "dane": {"widok": "rodzaj", "f": 10, "x": 8, "x1": 8, "x2": 12}},
    "2024-czerwiec-7-2": {"nazwa": "soczewka", "dane": {"widok": "ogniskowa", "f": 10, "x": 8, "x1": 8, "x2": 12}},
    "2024-czerwiec-7-3": {"nazwa": "soczewka", "dane": {"widok": "konstrukcja", "f": 1, "x": 0.45, "p": 1.82}},
    "2024-grudzien-7": {"nazwa": "dwie-soczewki", "dane": {"widok": "promien", "d": 1.5, "d2": 2.5, "h": 0.44}},
    "2025-maj-7-1": {"nazwa": "soczewka", "dane": {"widok": "typ", "f": 1, "x": 1.5, "p": 2}},
    "2025-maj-7-2": {"nazwa": "miejsce-soczewki", "dane": {"x": 9, "f": 6, "d": 27, "h": 5, "h2": 10}},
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
