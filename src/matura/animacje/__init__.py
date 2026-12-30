"""Interaktywne animacje do rozwiązań: jeden plik JS na animację, bez zewnętrznych bibliotek.

Plik ``<nazwa>.js`` definiuje ``ANIMACJA = {fizyka, start(element, dane)}``; ``fizyka`` to czyste
funkcje, sprawdzane w testach z wynikami zadań.
"""

import json
from pathlib import Path

KATALOG = Path(__file__).parent

# Prostokątne cykle p(V): nazwy stanów, dolne i górne ciśnienie oraz większa objętość.
_CYKL = {
    "2024-maj-8": {"stany": ["1", "2", "3", "4"], "pn": 1, "pw": 2, "V2": 3},
    "2024-czerwiec-6": {"stany": ["A", "B", "C", "D"], "pn": 1, "pw": 2.45, "V2": 2, "px": True},
    "2024-grudzien-5": {"stany": ["1", "2", "3", "4"], "pn": 2, "pw": 3, "V2": 3},
}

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
    # Gaz: ciśnienia i objętości w jednostkach p1 i V1. Czerwiec 2024: pₓ odczytane z rysunku (240 i 98 pikseli nad osią),
    # w 6.2 podany iloraz 7/2. Maj 2023, 6.1 i 6.3: zadanie nie podaje temperatury ani ciśnienia, tu 300 K i 2000 hPa.
    "2023-maj-6-1": {"nazwa": "gaz-ogrzewanie", "dane": {"widok": "proporcje", "T": 450}},
    "2023-maj-6-2": {"nazwa": "gaz-ogrzewanie", "dane": {"widok": "przyrosty", "n": 1, "cv": 1.5, "Q": 100}},
    "2023-maj-6-3": {"nazwa": "gaz-ogrzewanie", "dane": {"widok": "praca", "n": 1, "cv": 1.5, "Q": 100, "p": 2000}},
    "2023-czerwiec-6-1": {"nazwa": "gaz-tlok", "dane": {"widok": "pomiary", "pat": 1020, "V": [60, 50, 40, 30, 20], "dp": [100, 300, 600, 1200, 2300]}},
    "2023-czerwiec-6-2": {"nazwa": "gaz-tlok", "dane": {"widok": "zawor", "dp": 2300, "tau": 0.1}},
    "2023-czerwiec-6-3": {"nazwa": "gaz-tlok", "dane": {"widok": "gestosc", "p": 3320, "V": 20, "t": 22}},
    "2024-maj-8-1": {"nazwa": "gaz-cykl", "dane": {**_CYKL["2024-maj-8"], "widok": "bilans"}},
    "2024-maj-8-2": {"nazwa": "gaz-cykl", "dane": {**_CYKL["2024-maj-8"], "widok": "energia"}},
    "2024-czerwiec-6-1": {"nazwa": "gaz-cykl", "dane": {**_CYKL["2024-czerwiec-6"], "widok": "relacje"}},
    "2024-czerwiec-6-2": {"nazwa": "gaz-cykl", "dane": {**_CYKL["2024-czerwiec-6"], "widok": "udzial", "pw": 3.5, "pmax": 6.4}},
    "2024-czerwiec-6-3": {"nazwa": "gaz-cykl", "dane": {**_CYKL["2024-czerwiec-6"], "widok": "sprawnosc", "pmax": 6.4}},
    "2024-grudzien-5-1": {"nazwa": "gaz-cykl", "dane": {**_CYKL["2024-grudzien-5"], "widok": "ilorazy"}},
    "2024-grudzien-5-2": {"nazwa": "gaz-cykl", "dane": {**_CYKL["2024-grudzien-5"], "widok": "temperatury"}},
    "2024-grudzien-5-3": {"nazwa": "gaz-cykl", "dane": {**_CYKL["2024-grudzien-5"], "widok": "sprawnosc"}},
    "2025-maj-6-1": {"nazwa": "gaz-cykl-pt", "dane": {"widok": "ocena", "k": 3}},
    "2025-maj-6-2": {"nazwa": "gaz-cykl-pt", "dane": {"widok": "objetosci", "k": 3, "pX": 2}},
    "2025-maj-6-3": {"nazwa": "gaz-cykl-pt", "dane": {"widok": "oddane", "k": 3}},
    "2026-maj-6-1": {"nazwa": "gaz-odcinek", "dane": {"widok": "kwadrat", "A": [10, 2], "B": [25, 5]}},
    "2026-maj-6-2": {"nazwa": "gaz-odcinek", "dane": {"widok": "iloraz", "A": [10, 2], "B": [25, 5]}},
    "2026-maj-6-3": {"nazwa": "gaz-odcinek", "dane": {"widok": "cieplo", "A": [10, 2], "B": [25, 5]}},
}


def skrypt(nazwa):
    czesci = ["wspolne", *(["wspolne-gaz"] if nazwa.startswith("gaz-") else []), nazwa]
    return "\n".join((KATALOG / f"{n}.js").read_text(encoding="utf-8") for n in czesci)


def nazwy():
    return sorted(p.stem for p in KATALOG.glob("*.js") if not p.stem.startswith("wspolne"))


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
