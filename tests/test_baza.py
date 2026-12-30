import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

from matura.arkusze import ustal_dzialy
from matura.baza import (
    BladBazy,
    dodaj,
    filtruj,
    nastepne_id,
    waliduj,
    wczytaj,
    zapisz,
)


@pytest.fixture
def zadanie():
    return {
        "id": "mech-rzut-001",
        "dzial": "mechanika",
        "temat": "rzut ukośny",
        "poziom": "rozszerzenie",
        "zrodlo": {"rok": 2023, "sesja": "maj", "arkusz": "CKE", "numer": 25},
        "punkty": 4,
        "tresc": "Treść zadania",
        "odpowiedz": "20 m",
        "rozwiazanie": [
            {"krok": "Pierwszy krok", "wzor": "v = s/t", "uzasadnienie": "Z definicji"}
        ],
        "szablon": None,
        "parametry": None,
        "tagi": ["rzut", "energia"],
    }


def test_waliduj_poprawne(zadanie):
    waliduj(zadanie)


@pytest.mark.parametrize(
    ("pole", "wartosc"),
    [
        ("tresc", ""),
        ("dzial", "nieznany"),
        ("punkty", -1),
        ("rozwiazanie", []),
    ],
)
def test_waliduj_odrzuca_bledne_pola(zadanie, pole, wartosc):
    zadanie[pole] = wartosc
    with pytest.raises(BladBazy) as exc:
        waliduj(zadanie)
    assert pole in str(exc.value)
    assert zadanie["id"] in str(exc.value)


def test_waliduj_odrzuca_brak_poziomu(zadanie):
    del zadanie["poziom"]
    with pytest.raises(BladBazy) as exc:
        waliduj(zadanie)
    assert "poziom" in str(exc.value)


def test_dodaj_i_wczytaj_round_trip(tmp_path, zadanie):
    sciezka = tmp_path / "podkatalog" / "zadania.json"
    dodaj(sciezka, zadanie)
    assert wczytaj(sciezka) == [zadanie]


def test_duplikat_nie_modyfikuje_pliku(tmp_path, zadanie):
    sciezka = tmp_path / "zadania.json"
    zapisz(sciezka, [zadanie])
    pierwotna = sciezka.read_bytes()
    with pytest.raises(BladBazy):
        dodaj(sciezka, zadanie)
    assert sciezka.read_bytes() == pierwotna


def test_filtruj_kombinacje(zadanie):
    druga = {
        **zadanie,
        "id": "term-cieplo-002",
        "dzial": "termodynamika",
        "temat": "ciepło",
        "poziom": "podstawa",
        "zrodlo": {"rok": 2024, "sesja": "maj", "arkusz": "CKE", "numer": 2},
        "tagi": ["cieplo"],
    }
    zadania = [zadanie, druga]
    assert filtruj(zadania, dzial="mechanika", poziom="rozszerzenie", rok=2023) == [zadanie]
    assert filtruj(zadania, tekst="CIEP") == [druga]
    assert filtruj(zadania, tag="ENERGIA") == [zadanie]


def test_nastepne_id_pusta_i_luka(zadanie):
    assert nastepne_id([], "mech-rzut") == "mech-rzut-001"
    zadania = [
        zadanie,
        {**zadanie, "id": "mech-rzut-003"},
        {**zadanie, "id": "mech-rzut-009"},
        {**zadanie, "id": "inne-rzut-005"},
    ]
    assert nastepne_id(zadania, "mech-rzut") == "mech-rzut-010"


def test_cli_waliduj(tmp_path):
    repo = Path(__file__).resolve().parents[1]
    bledny = tmp_path / "bledny.json"
    bledny.write_text(
        '[{"id":"mech-rzut-001","dzial":"nieznany","temat":"T","poziom":"podstawa",'
        '"zrodlo":{"rok":null,"sesja":null,"arkusz":"CKE","numer":null},'
        '"punkty":1,"tresc":"T","odpowiedz":"O","rozwiazanie":[{"krok":"K","wzor":"","uzasadnienie":""}],'
        '"szablon":null,"parametry":null,"tagi":[]}]',
        encoding="utf-8",
    )
    env = os.environ.copy()
    env["PYTHONPATH"] = str(repo / "src")

    poprawny = tmp_path / "poprawny.json"
    poprawny.write_text(
        '[{"id":"mech-rzut-001","dzial":"mechanika","temat":"T","poziom":"podstawa",'
        '"zrodlo":{"rok":null,"sesja":null,"arkusz":"wygenerowane","numer":null},'
        '"punkty":1,"tresc":"T","odpowiedz":"O","rozwiazanie":[{"krok":"K","wzor":"","uzasadnienie":""}],'
        '"szablon":null,"parametry":null,"tagi":[]}]',
        encoding="utf-8",
    )
    bledny_rezultat = subprocess.run(
        [sys.executable, "-m", "matura", "waliduj", str(bledny)],
        cwd=repo,
        env=env,
        capture_output=True,
        text=True,
    )
    poprawny_rezultat = subprocess.run(
        [sys.executable, "-m", "matura", "waliduj", str(poprawny)],
        cwd=repo,
        env=env,
        capture_output=True,
        text=True,
    )
    assert bledny_rezultat.returncode == 1
    assert poprawny_rezultat.returncode == 0


def test_podpunkty_jednego_zadania_maja_ten_sam_dzial():
    baza = wczytaj(Path(__file__).parents[1] / "data" / "zadania.json")
    przeliczone = json.loads(json.dumps(baza))
    ustal_dzialy(przeliczone)
    assert przeliczone == baza
    dzialy = {}
    for z in baza:
        dzialy.setdefault((z["zrodlo"]["rok"], z["zrodlo"]["sesja"], z["zrodlo"]["numer"]), set()).add(z["dzial"])
    assert all(len(d) == 1 for d in dzialy.values())
    po_id = {z["id"]: z["dzial"] for z in baza}
    # Klucz podaje tu tylko sprawność urządzeń (II.21) albo głównie siły i energię, a zadania są z innych działów.
    assert po_id["2024-czerwiec-6-2"] == "termodynamika" and po_id["2023-maj-3-2"] == "bryla_sztywna"
    assert po_id["2023-maj-4-1"] == "fale_optyka" and po_id["2026-maj-9"] == "magnetyzm"
    assert po_id["2024-grudzien-1-2"] == po_id["2026-maj-2-3"] == "mechanika"
