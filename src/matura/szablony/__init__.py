"""Szablony nowych zadań: jeden plik na grupę działów, rejestr w ``SZABLONY``.

Szablon to funkcja ``losuj(rng) -> parametry`` oraz funkcja ``zbuduj(p) -> (treść, wyniki, kroki)``:

- wyniki: lista ``(symbol, wartość, jednostka)`` z pełną dokładnością,
- kroki: lista ``(tytuł, wzór z podstawieniem, wyjaśnienie)``,
- opcjonalnie czwarty element: słownik z polami ``wybory``, ``zasady``, ``animacja`` (docs/INTERFACES.md).
"""

import math
from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal
from typing import Callable

# Stałe jak w „Wybranych wzorach i stałych fizykochemicznych” CKE.
g = 9.81
G = 6.67e-11
c = 3.00e8
h = 6.63e-34
e = 1.60e-19
m_e = 9.11e-31
m_p = 1.673e-27
R = 8.31
k_e = 8.99e9


@dataclass(frozen=True)
class Szablon:
    id: str
    dzial: str
    temat: str
    punkty: int
    wzorzec: str | None  # id zadania CKE, na którym szablon jest wzorowany
    losuj: Callable
    zbuduj: Callable
    zycie: bool = False  # sytuacja z życia, z animacją w rozwiązaniu


SZABLONY: dict[str, Szablon] = {}


def szablon(id, dzial, temat, punkty, losuj, wzorzec=None, zycie=False):
    def rejestruj(zbuduj):
        if id in SZABLONY:
            raise ValueError(f"Powtórzony szablon: {id}")
        SZABLONY[id] = Szablon(id, dzial, temat, punkty, wzorzec, losuj, zbuduj, zycie)
        return zbuduj

    return rejestruj


def krok(rng, od, do, co):
    """Losuje liczbę z siatki ``od, od + co, ..., do`` bez błędów zaokrągleń."""
    return round(od + co * rng.randint(0, round((do - od) / co)), 6)


def dana(x) -> str:
    """Dana z treści zadania, zapisana dokładnie: ``1.5`` -> ``1{,}5``."""
    x = float(x)
    if x != 0 and (abs(x) >= 1e5 or abs(x) < 1e-3):
        mantysa, wykladnik = f"{x:.6e}".split("e")
        return dana(float(mantysa)) + rf"\cdot 10^{{{int(wykladnik)}}}"
    return str(int(x)) if x.is_integer() else repr(x).replace(".", "{,}")


def razy(x) -> str:
    """Krotność z poprawną odmianą: ``2`` -> „2 razy”, ``2.5`` -> „2,5 raza”."""
    return f"${dana(x)}$ " + ("razy" if float(x).is_integer() else "raza")


def liczba(x, cyfry=3) -> str:
    """Wynik zaokrąglony do ``cyfry`` cyfr znaczących."""
    x = float(x)
    if x == 0:
        return "0"
    # Zaokrąglanie szkolne (5 w górę), odporne na błąd binarny typu 562,4999999999.
    dokladna = Decimal(f"{x:.12e}")
    dokladna = dokladna.quantize(Decimal(1).scaleb(dokladna.adjusted() - cyfry + 1), ROUND_HALF_UP)
    mantysa, wykladnik = f"{dokladna:.{cyfry - 1}e}".split("e")
    wykladnik = int(wykladnik)
    if wykladnik >= max(cyfry, 4) or wykladnik < -2:
        return mantysa.replace(".", "{,}") + rf"\cdot 10^{{{wykladnik}}}"
    miejsca = max(cyfry - 1 - wykladnik, 0)
    zaokraglona = float(f"{mantysa}e{wykladnik}")
    return f"{zaokraglona:.{miejsca}f}".replace(".", "{,}")


def stopnie(x):
    return math.radians(x)


from . import elektrycznosc, fale_atom_jadro, mechanika, termodynamika, zycie  # noqa: E402,F401
