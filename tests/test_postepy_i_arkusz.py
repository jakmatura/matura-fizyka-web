from pathlib import Path

import pytest

from matura.arkusz_probny import kolejnosc, uloz
from matura.baza import wczytaj
from matura.postepy import podsumowanie, wczytaj_postepy, zapisz_wynik
from matura.szablony import SZABLONY

DANE = Path(__file__).parents[1] / "data"
BAZA = wczytaj(DANE / "zadania.json")


def test_kazda_sesja_ma_60_punktow():
    sesje = {}
    for z in BAZA:
        klucz = z["zrodlo"]["rok"], z["zrodlo"]["sesja"]
        sesje[klucz] = sesje.get(klucz, 0) + z["punkty"]
    assert len(sesje) == 7 and set(sesje.values()) == {60}


def test_obrazy_istnieja():
    for z in BAZA:
        for o in z["obrazy"] + z["obrazy_rozwiazania"]:
            assert (DANE / "obrazy" / o).stat().st_size > 500, o


def test_wzorce_szablonow_istnieja():
    dzialy = {z["id"]: z["dzial"] for z in BAZA}
    for s in SZABLONY.values():
        assert s.wzorzec is None or s.wzorzec in dzialy, s.id


@pytest.mark.parametrize("seed", range(5))
def test_arkusz_probny(seed):
    arkusz = uloz(BAZA, seed)
    zadania = [z for grupa in arkusz for z in grupa]
    assert sum(z["punkty"] for z in zadania) == 60
    assert len({z["id"] for z in zadania}) == len(zadania)
    assert len({grupa[0]["dzial"] for grupa in arkusz}) >= 8


def test_kolejnosc_liczbowa():
    ids = [z["id"] for z in sorted(BAZA, key=kolejnosc) if z["id"].startswith("2023-maj")]
    assert ids[0] == "2023-maj-1" and ids[-1] == "2023-maj-11-3"


def test_postepy_licza_ostatnie_podejscie(tmp_path):
    plik, z = tmp_path / "p.json", BAZA[0]
    zapisz_wynik(plik, z, 0)
    zapisz_wynik(plik, z, z["punkty"])
    assert len(wczytaj_postepy(plik)) == 2
    assert podsumowanie(wczytaj_postepy(plik)) == {z["dzial"]: (z["punkty"], z["punkty"])}
    with pytest.raises(ValueError):
        zapisz_wynik(plik, z, z["punkty"] + 1)
