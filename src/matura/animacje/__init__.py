"""Interaktywne animacje do rozwiązań: jeden plik JS na animację, bez zewnętrznych bibliotek.

Plik ``<nazwa>.js`` definiuje ``ANIMACJA = {fizyka, start(element, dane)}``; ``fizyka`` to czyste
funkcje, sprawdzane w testach z wynikami zadań.
"""

import json
from pathlib import Path

KATALOG = Path(__file__).parent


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
