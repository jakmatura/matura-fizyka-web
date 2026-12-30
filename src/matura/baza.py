import json
import re
from pathlib import Path


# Rozdziały podstawy programowej (zakres rozszerzony) -> dział. Rozdział I to wymagania przekrojowe.
DZIALY_PODSTAWY = {
    "II": "mechanika",
    "III": "bryla_sztywna",
    "IV": "grawitacja",
    "V": "drgania",
    "VI": "termodynamika",
    "VII": "elektrostatyka",
    "VIII": "prad_elektryczny",
    "IX": "magnetyzm",
    "X": "fale_optyka",
    "XI": "fizyka_atomowa",
    "XII": "fizyka_jadrowa",
}

NAZWY_DZIALOW = {
    "mechanika": "Mechanika",
    "bryla_sztywna": "Mechanika bryły sztywnej",
    "grawitacja": "Grawitacja i astronomia",
    "drgania": "Drgania",
    "termodynamika": "Termodynamika",
    "elektrostatyka": "Elektrostatyka",
    "prad_elektryczny": "Prąd elektryczny",
    "magnetyzm": "Magnetyzm i indukcja",
    "fale_optyka": "Fale i optyka",
    "fizyka_atomowa": "Fizyka atomowa",
    "fizyka_jadrowa": "Relatywistyka i fizyka jądrowa",
    "inne": "Inne",
}

DZIALY = tuple(NAZWY_DZIALOW)

POZIOMY = ("podstawa", "rozszerzenie")
SESJE = ("maj", "czerwiec", "sierpien", "grudzien")


class BladBazy(ValueError):
    """Błąd danych bazy zadań."""


def _id_zadania(zadanie):
    if isinstance(zadanie, dict):
        identyfikator = zadanie.get("id")
        if isinstance(identyfikator, str) and identyfikator:
            return identyfikator
    return "<brak>"


def _blad(zadanie, pole, komunikat):
    raise BladBazy(f"Zadanie {_id_zadania(zadanie)}: pole '{pole}' {komunikat}")


def _niepusty_string(zadanie, pole):
    wartosc = zadanie.get(pole)
    if not isinstance(wartosc, str):
        _blad(zadanie, pole, "musi być niepustym stringiem")
    if not wartosc.strip():
        _blad(zadanie, pole, "musi być niepustym stringiem")
    return wartosc


def _sprawdz_int(zadanie, pole, wartosc, minimum=None):
    if isinstance(wartosc, bool) or not isinstance(wartosc, int):
        _blad(zadanie, pole, "musi być liczbą całkowitą")
    if minimum is not None and wartosc < minimum:
        _blad(zadanie, pole, f"musi być liczbą całkowitą >= {minimum}")


def waliduj(zadanie: dict) -> None:
    if not isinstance(zadanie, dict):
        raise BladBazy("Zadanie <brak>: pole 'zadanie' musi być słownikiem")

    for pole in (
        "id",
        "dzial",
        "temat",
        "poziom",
        "zrodlo",
        "punkty",
        "tresc",
        "odpowiedz",
        "rozwiazanie",
        "szablon",
        "parametry",
        "tagi",
    ):
        if pole not in zadanie:
            _blad(zadanie, pole, "jest wymaganym polem")

    identyfikator = _niepusty_string(zadanie, "id")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", identyfikator):
        _blad(zadanie, "id", "ma niepoprawny format")

    dzial = zadanie["dzial"]
    if not isinstance(dzial, str) or dzial not in DZIALY:
        _blad(zadanie, "dzial", "ma nieznaną wartość")

    _niepusty_string(zadanie, "temat")

    poziom = zadanie["poziom"]
    if not isinstance(poziom, str) or poziom not in POZIOMY:
        _blad(zadanie, "poziom", "ma nieznaną wartość")

    zrodlo = zadanie["zrodlo"]
    if not isinstance(zrodlo, dict):
        _blad(zadanie, "zrodlo", "musi być słownikiem")
    for pole in ("rok", "sesja", "arkusz", "numer"):
        if pole not in zrodlo:
            _blad(zadanie, "zrodlo." + pole, "jest wymaganym polem")

    rok = zrodlo["rok"]
    if rok is not None:
        _sprawdz_int(zadanie, "zrodlo.rok", rok)

    sesja = zrodlo["sesja"]
    if sesja is not None and sesja not in SESJE:
        _blad(zadanie, "zrodlo.sesja", "ma nieznaną wartość")

    if not isinstance(zrodlo["arkusz"], str):
        _blad(zadanie, "zrodlo.arkusz", "musi być stringiem")

    numer = zrodlo["numer"]
    if numer is not None:
        _sprawdz_int(zadanie, "zrodlo.numer", numer)

    _sprawdz_int(zadanie, "punkty", zadanie["punkty"], minimum=0)
    _niepusty_string(zadanie, "tresc")

    for pole in ("obrazy", "obrazy_rozwiazania", "wymagania"):
        wartosc = zadanie.get(pole, [])
        if not isinstance(wartosc, list) or not all(isinstance(x, str) and x for x in wartosc):
            _blad(zadanie, pole, "musi być listą niepustych stringów")

    # Zadania CKE mają rozwiązanie jako wycinek z zasad oceniania zamiast tekstu.
    z_obrazem = bool(zadanie.get("obrazy_rozwiazania"))
    if not z_obrazem:
        _niepusty_string(zadanie, "odpowiedz")
    elif not isinstance(zadanie["odpowiedz"], str):
        _blad(zadanie, "odpowiedz", "musi być stringiem")

    rozwiazanie = zadanie["rozwiazanie"]
    if not isinstance(rozwiazanie, list) or not (rozwiazanie or z_obrazem):
        _blad(zadanie, "rozwiazanie", "musi być niepustą listą")
    for indeks, krok in enumerate(rozwiazanie):
        pole = f"rozwiazanie[{indeks}]"
        if not isinstance(krok, dict):
            _blad(zadanie, pole, "musi być słownikiem")
        for klucz in ("krok", "wzor", "uzasadnienie"):
            if klucz not in krok:
                _blad(zadanie, f"{pole}.{klucz}", "jest wymaganym polem")
            if not isinstance(krok[klucz], str):
                _blad(zadanie, f"{pole}.{klucz}", "musi być stringiem")
        if not krok["krok"].strip():
            _blad(zadanie, f"{pole}.krok", "musi być niepustym stringiem")
        if "$" in krok["wzor"]:
            _blad(zadanie, f"{pole}.wzor", "nie może zawierać znaków '$'")

    szablon = zadanie["szablon"]
    if szablon is not None and not isinstance(szablon, str):
        _blad(zadanie, "szablon", "musi być null albo stringiem")

    parametry = zadanie["parametry"]
    if parametry is not None and not isinstance(parametry, dict):
        _blad(zadanie, "parametry", "musi być null albo słownikiem")
    if isinstance(parametry, dict):
        for nazwa, wartosc in parametry.items():
            if not isinstance(nazwa, str):
                _blad(zadanie, "parametry", "nazwa parametru musi być stringiem")
            if isinstance(wartosc, bool) or not isinstance(wartosc, (int, float)):
                _blad(zadanie, "parametry", "wartości parametrów muszą być liczbami")

    tagi = zadanie["tagi"]
    if not isinstance(tagi, list):
        _blad(zadanie, "tagi", "musi być listą stringów")
    for indeks, tag in enumerate(tagi):
        if not isinstance(tag, str):
            _blad(zadanie, f"tagi[{indeks}]", "musi być stringiem")


def wczytaj(sciezka) -> list[dict]:
    sciezka = Path(sciezka)
    if not sciezka.exists():
        return []
    try:
        tekst = sciezka.read_text(encoding="utf-8")
        dane = json.loads(tekst)
    except json.JSONDecodeError as exc:
        raise BladBazy(f"Błąd JSON w pliku {sciezka}: {exc}") from exc
    except OSError as exc:
        raise BladBazy(f"Nie można odczytać pliku {sciezka}: {exc}") from exc
    if not isinstance(dane, list):
        raise BladBazy(f"Plik {sciezka}: pole 'baza' musi być listą zadań")

    for zadanie in dane:
        waliduj(zadanie)

    identyfikatory = set()
    for zadanie in dane:
        identyfikator = zadanie["id"]
        if identyfikator in identyfikatory:
            _blad(zadanie, "id", "nie jest unikalne")
        identyfikatory.add(identyfikator)
    return dane


def zapisz(sciezka, zadania: list[dict]) -> None:
    if not isinstance(zadania, list):
        raise BladBazy("Pole 'baza' musi być listą zadań")
    identyfikatory = set()
    for zadanie in zadania:
        waliduj(zadanie)
        identyfikator = zadanie["id"]
        if identyfikator in identyfikatory:
            _blad(zadanie, "id", "nie jest unikalne")
        identyfikatory.add(identyfikator)

    sciezka = Path(sciezka)
    sciezka.parent.mkdir(parents=True, exist_ok=True)
    uporzadkowane = sorted(zadania, key=lambda zadanie: zadanie["id"])
    tekst = json.dumps(uporzadkowane, ensure_ascii=False, indent=2)
    sciezka.write_text(tekst + "\n", encoding="utf-8")


def dodaj(sciezka, zadanie: dict) -> None:
    zadania = wczytaj(sciezka)
    identyfikator = zadanie.get("id") if isinstance(zadanie, dict) else None
    if any(pozycja["id"] == identyfikator for pozycja in zadania):
        _blad(zadanie if isinstance(zadanie, dict) else {}, "id", "jest zduplikowane")
    waliduj(zadanie)
    zadania.append(zadanie)
    zapisz(sciezka, zadania)


def filtruj(zadania, *, dzial=None, poziom=None, rok=None, tag=None, tekst=None) -> list[dict]:
    wynik = []
    tekst_porownanie = tekst.lower() if isinstance(tekst, str) else None
    tag_porownanie = tag.lower() if isinstance(tag, str) else None

    for zadanie in zadania:
        if dzial is not None and zadanie.get("dzial") != dzial:
            continue
        if poziom is not None and zadanie.get("poziom") != poziom:
            continue
        zrodlo = zadanie.get("zrodlo") or {}
        if rok is not None and zrodlo.get("rok") != rok:
            continue
        if tag_porownanie is not None:
            tagi = [str(pozycja).lower() for pozycja in zadanie.get("tagi", [])]
            if tag_porownanie not in tagi:
                continue
        if tekst_porownanie is not None:
            pola = [
                str(zadanie.get("tresc", "")),
                str(zadanie.get("temat", "")),
                " ".join(str(pozycja) for pozycja in zadanie.get("tagi", [])),
            ]
            if not any(tekst_porownanie in pole.lower() for pole in pola):
                continue
        wynik.append(zadanie)
    return wynik


def nastepne_id(zadania, prefiks: str) -> str:
    wzorzec = re.compile(rf"^{re.escape(prefiks)}-(\d+)$")
    maksimum = 0
    for zadanie in zadania:
        identyfikator = zadanie.get("id") if isinstance(zadanie, dict) else zadanie
        if not isinstance(identyfikator, str):
            continue
        dopasowanie = wzorzec.match(identyfikator)
        if dopasowanie:
            maksimum = max(maksimum, int(dopasowanie.group(1)))
    return f"{prefiks}-{maksimum + 1:03d}"
