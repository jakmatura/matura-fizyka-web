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

# Orbity eliptyczne: odległości w au, okres w latach.
_S2 = {"cialo": "S2", "rP": 120, "rA": 1820, "T": 16}
_CHIRON = {"cialo": "Chiron", "rP": 8.5, "rA": 18.9}
_R = {"cialo": "R", "rP": 0.81, "PA": 5.62}

_PRETY = {"B": 0.2, "d": 0.4, "v": 1.5, "R1": 3, "R2": 6}
_POMIARY = {"I": [1.5, 4, 6, 8.5, 10.5], "U": [8.8, 7.6, 7.3, 6.3, 5.9], "dU": 0.3}
_KLOCKI = {"aA": 2, "aB": 4, "ro": 1, "mC": 56, "m": 92, "M": 98, "h": 15}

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
    # Orbity: czerwiec 2024, 4.3 (satelita E) ma odległości odczytane z rysunku, w promieniach Ziemi. Maj 2024, 5.1: wahania
    # odległości Ziemia–Księżyc z tablic. Maj 2023, 5.4: liczby przykładowe, bo zadanie jest na symbolach.
    "2023-maj-5-1": {"nazwa": "orbita-elipsa", "dane": {**_S2, "widok": "wektor", "litera": "a"}},
    "2023-maj-5-2": {"nazwa": "orbita-elipsa", "dane": {**_S2, "widok": "predkosci"}},
    "2023-maj-5-3": {"nazwa": "orbita-elipsa", "dane": {**_S2, "widok": "masa"}},
    "2023-maj-5-4": {"nazwa": "orbita-dwa-centra", "dane": {"M1": 4, "a1": 2, "M2": 1, "a2": 1}},
    "2023-czerwiec-8-1": {"nazwa": "orbita-kolowa", "dane": {"widok": "ksiezyce", "TI": 1, "TE": 2, "TG": 4, "TK": 28 / 3}},
    "2023-czerwiec-8-2": {"nazwa": "orbita-kolowa", "dane": {"widok": "promienie", "TI": 1, "TG": 4}},
    "2023-czerwiec-8-3": {"nazwa": "orbita-kolowa", "dane": {"widok": "masa", "rE": 6.711, "TE": 3.551}},
    "2024-maj-5-1": {"nazwa": "orbita-ziemia-ksiezyc", "dane": {"widok": "srodek", "k": 81.28, "e": 5.5}},
    "2024-maj-5-2": {"nazwa": "orbita-ziemia-ksiezyc", "dane": {"widok": "zero", "k": 81.28, "d": 384.4}},
    "2024-czerwiec-4-1": {"nazwa": "orbita-kolowa", "dane": {"widok": "predkosc", "rD": 9, "M": 1}},
    "2024-czerwiec-4-2": {"nazwa": "orbita-kolowa", "dane": {"widok": "okresy", "rC": 4.05, "rD": 9}},
    "2024-czerwiec-4-3": {"nazwa": "orbita-elipsa", "dane": {"widok": "energia", "cialo": "E", "rP": 4, "rA": 10}},
    "2024-grudzien-4-1": {"nazwa": "orbita-kolowa", "dane": {"widok": "ocena", "rA": 3, "rB": 9, "m": 1}},
    "2024-grudzien-4-2": {"nazwa": "orbita-kolowa", "dane": {"widok": "sila", "rA": 3, "rB": 9, "m": 1}},
    "2024-grudzien-4-3": {"nazwa": "orbita-kolowa", "dane": {"widok": "praca", "rA": 3, "rB": 9}},
    "2025-maj-5-1": {"nazwa": "orbita-elipsa", "dane": {**_CHIRON, "widok": "porownanie"}},
    "2025-maj-5-2": {"nazwa": "orbita-elipsa", "dane": {**_CHIRON, "widok": "predkosci"}},
    "2025-maj-5-3": {"nazwa": "orbita-elipsa", "dane": {**_CHIRON, "widok": "okres"}},
    "2026-maj-5-1": {"nazwa": "orbita-elipsa", "dane": {**_R, "widok": "wektor", "litera": "F"}},
    "2026-maj-5-2": {"nazwa": "orbita-elipsa", "dane": {**_R, "widok": "okres"}},
    "2026-maj-5-3": {"nazwa": "orbita-elipsa", "dane": {**_R, "widok": "przyspieszenia"}},
    "2026-maj-5-4": {"nazwa": "orbita-elipsa", "dane": {**_R, "widok": "predkosci"}},
    # Bryła sztywna. Maj 2025, 2: zadanie jest na symbolach; kąt i promień otworu (w częściach R) odczytane z rysunku.
    "2025-maj-2-1": {"nazwa": "walec-rownia", "dane": {"widok": "wyscig", "w": 0.6, "beta": 23}},
    "2025-maj-2-2": {"nazwa": "walec-rownia", "dane": {"widok": "przyspieszenie", "w": 0.6, "beta": 23, "m": 1}},
    # Grudzień 2024, 3.2: zadanie jest na symbolach, więc siła i masa są takie jak w maju 2024.
    "2024-maj-2-1": {"nazwa": "walec-poziom", "dane": {"widok": "energia", "F": 30, "m": 10, "w": 0}},
    "2024-maj-2-2": {"nazwa": "walec-poziom", "dane": {"widok": "przyspieszenie", "F": 30, "m": 10, "w": 0}},
    "2024-grudzien-3-1": {"nazwa": "walec-poziom", "dane": {"widok": "punkty", "v": 2.5}},
    "2024-grudzien-3-2": {"nazwa": "walec-poziom", "dane": {"widok": "tarcie", "F": 30, "m": 10, "h": 1}},
    # Maj 2023, 3 i maj 2026, 3: zadania są na symbolach; masy i promień są przykładowe, kąt 45° odczytany z rysunku.
    "2023-maj-3-1": {"nazwa": "walec-stol", "dane": {"widok": "energia", "mw": 1, "mc": 1, "R": 6}},
    "2023-maj-3-2": {"nazwa": "walec-stol", "dane": {"widok": "przyspieszenie", "mw": 1, "mc": 1, "R": 6}},
    "2026-maj-3-1": {"nazwa": "walec-bloczek", "dane": {"widok": "rownowaga", "mc": 3, "mw": 2, "alfa": 45, "q": 1}},
    "2026-maj-3-2": {"nazwa": "walec-bloczek", "dane": {"widok": "przyspieszenie", "mc": 4, "mw": 2, "alfa": 45, "p": 0.5}},
    # Czerwiec 2023, 3: arkusz podaje tylko krawędzie klocków; masy m i M (g) oraz pół długości belki h (cm) są przykładowe.
    "2023-czerwiec-3-1": {"nazwa": "belka-klocki", "dane": {"widok": "ciezarek", **_KLOCKI}},
    "2023-czerwiec-3-2": {"nazwa": "belka-klocki", "dane": {"widok": "zdania", **_KLOCKI}},
    "2024-czerwiec-2-1": {"nazwa": "belka-podpory", "dane": {"widok": "sily", "m": 120, "l": 2.8, "d": 1, "g": 9.8}},
    "2024-czerwiec-2-2": {"nazwa": "belka-podpory", "dane": {"widok": "obliczenia", "m": 120, "l": 2.8, "d": 1, "g": 9.8, "os": "B"}},
    # Zjawisko Dopplera. Czerwiec 2024, 5 i maj 2024, 4.1: prędkości przykładowe, żeby nie podać wyniku 4.2 (340/11 m/s).
    # Maj 2023, 4: ``b`` to prędkość sondy na rysunku w częściach c, celowo przesadzona; f w GHz, df w kHz, v w km/s.
    "2023-maj-4-1": {"nazwa": "doppler-sonda", "dane": {"widok": "wyscig", "b": 0.2}},
    "2023-maj-4-2": {"nazwa": "doppler-sonda", "dane": {"widok": "czestotliwosc", "f": 3, "df": 750}},
    "2023-maj-4-3": {"nazwa": "doppler-sonda", "dane": {"widok": "dlugosc", "f": 3, "b": 0.25}},
    "2023-maj-4-4": {"nazwa": "doppler-sonda", "dane": {"widok": "predkosc", "f": 3, "v": 75}},
    "2024-maj-4-1": {"nazwa": "doppler-dzwiek", "dane": {"widok": "zdania", "vd": 340, "v0": 60, "v1": 10}},
    "2024-maj-4-2": {"nazwa": "doppler-dzwiek", "dane": {"widok": "predkosc", "vd": 340, "v0": 30.9}},
    "2024-czerwiec-5": {"nazwa": "doppler-dzwiek", "dane": {"widok": "glosnik", "vd": 340, "v0": 60, "v1": 10}},
    # Drgania. Czerwiec 2023, 4.2: masa i k przykładowe, dają x = 7,8 cm i T = 0,56 s. Maj 2024, 3.2: położenie punktu P
    # (w częściach A) odczytane z rysunku. Maj 2024 i czerwiec 2024: największa wartość i okres odczytane z wykresów.
    "2023-czerwiec-4-1": {"nazwa": "drgania-pomiar", "dane": {"widok": "liczba", "tn": 11.2, "T": 0.56}},
    "2023-czerwiec-4-2": {"nazwa": "drgania-pomiar", "dane": {"widok": "g", "m": 100, "k": 12.6}},
    "2024-maj-3-1": {"nazwa": "drgania-wykres", "dane": {"widok": "zdania", "v": 0.6, "T": 0.4, "m": 100}},
    "2024-maj-3-2": {"nazwa": "drgania-wykres", "dane": {"widok": "sily", "v": 0.6, "T": 0.4, "m": 100, "p": -0.69}},
    "2024-maj-3-3": {"nazwa": "drgania-wykres", "dane": {"widok": "sila", "v": 0.6, "T": 0.4, "m": 100}},
    "2024-czerwiec-3-1": {"nazwa": "drgania-cialo", "dane": {"widok": "zdania", "a": 0.25, "T": 3.2, "m": 0.1}},
    "2024-czerwiec-3-2": {"nazwa": "drgania-cialo", "dane": {"widok": "liczby", "a": 0.25, "T": 3.2, "m": 0.1}},
    "2024-czerwiec-3-3": {"nazwa": "drgania-cialo", "dane": {"widok": "predkosc", "a": 0.25, "T": 3.2, "m": 0.1}},
    # Magnetyzm. Grudzień 2024: ``w`` to prędkość kątowa w π rad/s. Maj 2025: długość wektora B1 (8 kratek) odczytana z rysunku,
    # r w jednostkach r1. Maj 2026: prędkości elektronów (10⁶ m/s) przykładowe, bo okres od nich nie zależy.
    "2023-czerwiec-5-1": {"nazwa": "magnes-poprzeczka", "dane": {"widok": "rozped", **_PRETY}},
    "2023-czerwiec-5-2": {"nazwa": "magnes-poprzeczka", "dane": {"widok": "zdania", **_PRETY}},
    "2023-czerwiec-5-3": {"nazwa": "magnes-poprzeczka", "dane": {"widok": "kierunki", **_PRETY}},
    "2023-czerwiec-5-4": {"nazwa": "magnes-poprzeczka", "dane": {"widok": "moc", **_PRETY}},
    "2023-maj-7-1": {"nazwa": "magnes-proton", "dane": {"widok": "zdania"}},
    "2023-maj-7-2": {"nazwa": "magnes-proton", "dane": {"widok": "praca"}},
    "2023-maj-7-3": {"nazwa": "magnes-proton", "dane": {"widok": "indukcja", "B": 0.2, "AD": 1}},
    "2024-grudzien-6-1": {"nazwa": "magnes-pradnica", "dane": {"widok": "kierunek", "w": 100}},
    "2024-grudzien-6-2": {"nazwa": "magnes-pradnica", "dane": {"widok": "wykres", "w": 100, "U": 24, "R": 10}},
    "2024-grudzien-6-3": {"nazwa": "magnes-pradnica", "dane": {"widok": "skuteczne", "w": 100, "U": 24, "w2": 120}},
    "2025-maj-8": {"nazwa": "magnes-przewodnik", "dane": {"B1": 8, "r": 4}},
    "2026-maj-9": {"nazwa": "magnes-elektron", "dane": {"B": 1.7, "v1": 2, "v2": 5}},
    # Obwody. Maj 2023: krzywa R/R0 odczytana z rysunku, T to przykładowy punkt odczytu z klucza. Maj 2024: zadanie jest na symbolach,
    # więc U i R są przykładowe. Czerwiec 2024, 9.2: opór R przykładowy, daje punkt P1.
    "2023-maj-8-1": {"nazwa": "obwod-zarowka", "dane": {"widok": "alfa", "R0": 65, "T": 900}},
    "2023-maj-8-2": {"nazwa": "obwod-zarowka", "dane": {"widok": "temperatura", "R0": 65, "P": 60, "U": 230}},
    "2023-maj-8-3": {"nazwa": "obwod-zarowka", "dane": {"widok": "dlugosc", "R0": 65, "d": 30, "ro": 5.6e-8}},
    "2024-maj-7-1": {"nazwa": "obwod-oporniki", "dane": {"widok": "zdania", "U": 6, "R": 10}},
    "2024-maj-7-2": {"nazwa": "obwod-oporniki", "dane": {"widok": "moc", "U": 6, "R": 10}},
    "2024-maj-7-3": {"nazwa": "obwod-oporniki", "dane": {"widok": "iloraz", "U": 6, "R": 10}},
    "2024-czerwiec-9-1": {"nazwa": "obwod-bateria", "dane": {"widok": "prosta", **_POMIARY}},
    "2024-czerwiec-9-2": {"nazwa": "obwod-bateria", "dane": {"widok": "bateria", **_POMIARY, "I1": 5, "U1": 7.5, "I2": 10, "U2": 6, "R": 1.5}},
    # Elektrostatyka. Ładunki w jednostkach q albo Q. Czerwiec 2024: C = F·r², z punktu A wykresu 2·10⁻⁴ N · (0,1 m)²; masa w g.
    "2024-maj-6": {"nazwa": "ladunki-kwadrat", "dane": {"widok": "srodek", "Q": [-2, -1, -2]}},
    "2026-maj-7-1": {"nazwa": "ladunki-kwadrat", "dane": {"widok": "sila", "Q": [1, -1, 1]}},
    "2026-maj-7-2": {"nazwa": "ladunki-kwadrat", "dane": {"widok": "pole", "Q": [1, -1, 1]}},
    "2024-czerwiec-8-1": {"nazwa": "ladunki-kulki", "dane": {"widok": "przyspieszenie", "C": 2e-6, "m": 5, "rA": 0.1, "rB": 0.05}},
    "2024-czerwiec-8-2": {"nazwa": "ladunki-kulki", "dane": {"widok": "predkosc", "C": 2e-6, "m": 5, "rA": 0.1, "rB": 0.05}},
    # Fale i światło. Maj 2023: n = |BC|/|BD| z długości podanych w zadaniu. Maj 2025, 3.1: częstotliwość przykładowa. Maj 2025, 9.1: kąt
    # odczytany z rysunku. Maj 2026, 4: N to liczba odstępów między a i b na rysunku, d i l w częściach długości fali z rysunku.
    "2023-maj-9-1": {"nazwa": "swiatlo-krazek", "dane": {"widok": "odbicie", "alfa": 60, "n": 1.625, "d": 9}},
    "2023-maj-9-2": {"nazwa": "swiatlo-krazek", "dane": {"widok": "predkosc", "alfa": 60, "n": 1.625, "d": 9}},
    "2025-maj-3-1": {"nazwa": "fala-granica", "dane": {"widok": "dlugosc", "v1": 340, "v2": 1450, "f": 40}},
    "2025-maj-3-2": {"nazwa": "fala-granica", "dane": {"widok": "bieg", "v1": 340, "v2": 1450, "kat": 45}},
    "2025-maj-4-1": {"nazwa": "fala-glosniki", "dane": {"widok": "natezenie", "P": 40, "r": 10}},
    "2025-maj-4-2": {"nazwa": "fala-glosniki", "dane": {"widok": "interferencja", "r1": 10.5, "r2": 11.5, "f": 850, "v": 340}},
    "2025-maj-9-1": {"nazwa": "swiatlo-polaryzator", "dane": {"widok": "wektor", "alfa": 53}},
    "2025-maj-9-2": {"nazwa": "swiatlo-polaryzator", "dane": {"widok": "zaleznosci", "alfa": 45}},
    "2026-maj-4-1": {"nazwa": "fala-plaska", "dane": {"widok": "czestotliwosc", "dt": 0.07, "N": 9}},
    "2026-maj-4-2": {"nazwa": "fala-plaska", "dane": {"widok": "natezenie", "x": 0.5}},
    "2026-maj-4-3": {"nazwa": "fala-plaska", "dane": {"widok": "szczelina", "d": 0.3, "l": 1}},
    "2026-maj-4-4": {"nazwa": "fala-granica", "dane": {"widok": "powierzchnie", "kat": 45, "k": 2}},
    "2026-maj-8-1": {"nazwa": "swiatlo-kula", "dane": {"widok": "kat", "kat": 30, "nsz": 1.5}},
    "2026-maj-8-2": {"nazwa": "swiatlo-kula", "dane": {"widok": "woda", "kat": 50, "nsz": 1.5, "no": 1.33}},
}


# Pliki wspólne dla grupy animacji; grupę wskazuje początek nazwy.
_GRUPY = {
    "gaz": ["wspolne-wykres", "wspolne-gaz"],
    "orbita": ["wspolne-wykres", "wspolne-orbita"],
    "doppler": ["wspolne-wykres", "wspolne-orbita", "wspolne-walec", "wspolne-doppler"],
    "drgania": ["wspolne-wykres", "wspolne-orbita", "wspolne-walec", "wspolne-drgania"],
    "magnes": ["wspolne-wykres", "wspolne-orbita", "wspolne-walec", "wspolne-drgania", "wspolne-magnes"],
    "obwod": ["wspolne-wykres", "wspolne-orbita", "wspolne-walec", "wspolne-drgania", "wspolne-magnes", "wspolne-obwod"],
    "ladunki": ["wspolne-wykres", "wspolne-orbita", "wspolne-walec", "wspolne-drgania", "wspolne-magnes"],
    "fala": ["wspolne-wykres", "wspolne-orbita", "wspolne-walec", "wspolne-drgania", "wspolne-magnes", "wspolne-fale"],
    "swiatlo": ["wspolne-wykres", "wspolne-orbita", "wspolne-walec", "wspolne-drgania", "wspolne-magnes", "wspolne-fale"],
    "belka": ["wspolne-wykres", "wspolne-orbita", "wspolne-walec"],
    "walec": ["wspolne-wykres", "wspolne-orbita", "wspolne-walec"],  # z orbit bierze rysowanie wektorów
}


def skrypt(nazwa):
    czesci = ["wspolne", *_GRUPY.get(nazwa.split("-")[0], []), nazwa]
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
        '<meta name="robots" content="noindex,indexifembedded">'  # w wyszukiwarce tylko jako część strony z zadaniem
        f'<style>{styl}{styl_dodatkowy}</style></head><body><div id="animacja"></div>'
        '<script>document.body.classList.toggle("skrot", /[?&]skrot/.test(location.search));</script>'
        f'<script>{skrypt(nazwa)}\nANIMACJA.start(document.getElementById("animacja"), {dane_js});</script></body></html>'
    )
