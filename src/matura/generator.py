"""Nowe zadania z szablonów: losowanie danych, rekord bazy, sprawdzanie odpowiedzi."""

import hashlib
import json
import random
import re

from .baza import wczytaj, zapisz
from .szablony import SZABLONY, liczba

TOLERANCJA = 0.02  # zaokrąglanie wyników pośrednich nie może psuć poprawnej odpowiedzi


def z_parametrow(szablon_id, parametry):
    """Buduje rekord zadania; te same parametry dają zawsze to samo zadanie i id."""
    s = SZABLONY[szablon_id]
    tresc, wyniki, kroki, *dodatki = s.zbuduj(parametry)
    skrot = hashlib.sha1(json.dumps(parametry, sort_keys=True).encode()).hexdigest()[:8]
    return {
        "id": f"nowe-{s.id}-{skrot}",
        "dzial": s.dzial,
        "temat": s.temat,
        "poziom": "rozszerzenie",
        "zrodlo": {"rok": None, "sesja": None, "arkusz": "wygenerowane", "numer": None},
        "punkty": s.punkty,
        "tresc": tresc,
        "odpowiedz": ", ".join(
            f"${symbol} \\approx {liczba(wartosc)}$" + (jednostka if jednostka == "°" else f" {jednostka}" if jednostka else "")
            for symbol, wartosc, jednostka in wyniki
        ),
        "wyniki": [
            {"symbol": symbol, "wartosc": wartosc, "jednostka": jednostka}
            for symbol, wartosc, jednostka in wyniki
        ],
        "rozwiazanie": [{"krok": k, "wzor": w, "uzasadnienie": u} for k, w, u in kroki],
        "szablon": s.id,
        "parametry": parametry,
        "tagi": [],
        **(dodatki[0] if dodatki else {}),
    }


def generuj(szablon_id, n=1, seed=None):
    """Zwraca ``n`` różnych zadań (mniej, jeśli szablon nie ma tylu wariantów)."""
    rng = random.Random(seed)
    zadania = {}
    for _ in range(50 * n):
        if len(zadania) == n:
            break
        zadanie = z_parametrow(szablon_id, SZABLONY[szablon_id].losuj(rng))
        zadania[zadanie["id"]] = zadanie
    return list(zadania.values())


def zapisz_wygenerowane(sciezka, zadania):
    """Dopisuje zadania do pliku, pomijając już zapisane."""
    baza = {z["id"]: z for z in wczytaj(sciezka)}
    baza.update((z["id"], z) for z in zadania)
    zapisz(sciezka, list(baza.values()))


def na_liczbe(tekst):
    """Czyta liczbę wpisaną przez ucznia: ``3,2``, ``3,2e-7``, ``3,2*10^-7``. Zwraca None, gdy się nie da."""
    t = re.sub(r"\s", "", tekst).replace(",", ".").replace("−", "-")
    t = re.sub(r"[*·x×]10\^?\(?([+-]?\d+)\)?$", r"e\1", t)
    if not re.fullmatch(r"[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?", t):
        return None
    return float(t)


def poprawna(odpowiedz, wartosc):
    return abs(odpowiedz - wartosc) <= TOLERANCJA * abs(wartosc)
