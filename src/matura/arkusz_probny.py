"""Składanie próbnego arkusza na 60 punktów z całych zadań CKE."""

import random
from collections import defaultdict

PUNKTY_ARKUSZA = 60


def grupy(zadania):
    """Łączy podpunkty jednego zadania: ``(rok, sesja, numer) -> [zadania]``."""
    wynik = defaultdict(list)
    for z in zadania:
        if z["zrodlo"]["rok"]:
            wynik[z["zrodlo"]["rok"], z["zrodlo"]["sesja"], z["zrodlo"]["numer"]].append(z)
    for lista in wynik.values():
        lista.sort(key=kolejnosc)
    return dict(wynik)


def kolejnosc(z):
    """Klucz sortowania: sesja od najnowszej, potem numer i podpunkt liczbowo (2 przed 10)."""
    czesci = [int(x) for x in z["id"].split("-")[2:]]
    return (-z["zrodlo"]["rok"], z["zrodlo"]["sesja"], czesci)


def uloz(zadania, seed=None, punkty=PUNKTY_ARKUSZA):
    """Losuje całe zadania dające dokładnie ``punkty``, możliwie z wszystkich działów."""
    rng = random.Random(seed)
    pula = list(grupy(zadania).values())
    najlepszy, najlepszy_wynik = None, None
    for _ in range(400):
        rng.shuffle(pula)
        wybor, suma, uzycia = [], 0, defaultdict(int)
        # Najpierw po jednym zadaniu z działu, potem dopełnianie.
        for limit in (1, 2, 3):
            for grupa in pula:
                dzial = grupa[0]["dzial"]
                pkt = sum(z["punkty"] for z in grupa)
                if grupa in wybor or uzycia[dzial] >= limit or suma + pkt > punkty:
                    continue
                wybor.append(grupa)
                uzycia[dzial] += 1
                suma += pkt
        if suma == punkty:
            wynik = (len(uzycia), -max(uzycia.values()))
            if najlepszy is None or wynik > najlepszy_wynik:
                najlepszy, najlepszy_wynik = list(wybor), wynik
    if najlepszy is None:
        raise ValueError(f"Nie da się ułożyć arkusza na {punkty} pkt z podanych zadań")
    return najlepszy
