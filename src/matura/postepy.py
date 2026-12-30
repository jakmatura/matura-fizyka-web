"""Historia wyników ucznia (``data/postepy.json``)."""

import json
from datetime import datetime
from pathlib import Path


def wczytaj_postepy(sciezka):
    sciezka = Path(sciezka)
    return json.loads(sciezka.read_text(encoding="utf-8")) if sciezka.exists() else []


def zapisz_wynik(sciezka, zadanie, punkty):
    """Dopisuje jedno podejście do zadania."""
    if not 0 <= punkty <= zadanie["punkty"]:
        raise ValueError(f"Punkty muszą być od 0 do {zadanie['punkty']}")
    wpisy = wczytaj_postepy(sciezka)
    wpisy.append(
        {
            "id": zadanie["id"],
            "dzial": zadanie["dzial"],
            "szablon": zadanie["szablon"],
            "punkty": punkty,
            "maks": zadanie["punkty"],
            "kiedy": datetime.now().isoformat(timespec="seconds"),
        }
    )
    sciezka = Path(sciezka)
    sciezka.parent.mkdir(parents=True, exist_ok=True)
    tymczasowy = sciezka.with_suffix(".tmp")
    tymczasowy.write_text(json.dumps(wpisy, ensure_ascii=False, indent=1), encoding="utf-8")
    tymczasowy.replace(sciezka)


def ostatnie(wpisy):
    """Ostatnie podejście do każdego zadania."""
    return {w["id"]: w for w in wpisy}


def podsumowanie(wpisy, dzialy=None):
    """``dział -> (zdobyte, możliwe)``, licząc ostatnie podejście do każdego zadania.

    ``dzialy`` (id zadania -> dział) ma pierwszeństwo przed działem zapisanym razem z wynikiem.
    """
    wynik = {}
    for w in ostatnie(wpisy).values():
        dzial = (dzialy or {}).get(w["id"], w["dzial"])
        zdobyte, maks = wynik.get(dzial, (0, 0))
        wynik[dzial] = (zdobyte + w["punkty"], maks + w["maks"])
    return wynik
