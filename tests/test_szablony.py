"""Każdy szablon ma wynik sprawdzony inną drogą niż w kodzie szablonu albo z wartością tablicową."""

import math
import re

import pytest

from matura.baza import DZIALY, waliduj, wczytaj
from matura.generator import SZABLONY, generuj, na_liczbe, poprawna, z_parametrow, zapisz_wygenerowane
from matura.szablony import dana, liczba

g, G, c, h, e, me, mp, R, k = 9.81, 6.67e-11, 3e8, 6.63e-34, 1.6e-19, 9.11e-31, 1.673e-27, 8.31, 8.99e9


def _symuluj(pochodna, stan, koniec, dt=1e-4):
    """Metoda punktu środkowego; ``koniec(stan)`` zatrzymuje obliczenia. Zwraca (t, stan)."""
    t = 0.0
    while not koniec(stan, t):
        srodek = [s + d * dt / 2 for s, d in zip(stan, pochodna(stan))]
        stan = [s + d * dt for s, d in zip(stan, pochodna(srodek))]
        t += dt
    return t, stan


def rzut(p):
    a = math.radians(p["alfa"])
    najwyzej = [0.0]

    def koniec(s, t):
        najwyzej[0] = max(najwyzej[0], s[1])
        return s[1] <= 0

    _, s = _symuluj(lambda s: (s[2], s[3], 0, -g), [0, p["h0"], p["v0"] * math.cos(a), p["v0"] * math.sin(a)], koniec, 1e-3)
    return najwyzej[0], s[0]


def rownia(p):
    a = math.radians(p["alfa"])
    # energia: mgs sin a - mu mg s cos a = mv^2/2
    v2 = 2 * g * p["s"] * math.sin(a) - 2 * p["mi"] * g * p["s"] * math.cos(a)
    return v2 / (2 * p["s"]), math.sqrt(v2)


def zderzenie(p):
    # strata energii z masy zredukowanej i prędkości względnej
    m1, m2, v1, v2 = p["m1"], p["m2"], p["v1"], p["v2"]
    strata = m1 * m2 / (m1 + m2) * (v1 + v2) ** 2 / 2
    e0 = m1 * v1**2 / 2 + m2 * v2**2 / 2
    return math.sqrt(2 * (e0 - strata) / (m1 + m2)), strata / e0


def wypor(p):
    V = (p["F0"] - p["Fw"]) / (1000 * g)
    return (p["F0"] - p["Fx"]) / (g * V), p["F0"] / g / V


def toczenie(p):
    kk = {1: 0.5, 2: 0.4, 3: 1.0}[p["bryla"]]
    # energia na drodze 1 m: g sin b = (1+k) v^2/2, a = v^2/2
    a = 2 * g * math.sin(math.radians(p["beta"])) / (1 + kk) / 2
    return a, p["m"] * g * math.sin(math.radians(p["beta"])) - p["m"] * a


def bloczek(p):
    v = math.sqrt(p["m"] * g * p["h"] / (p["m"] / 2 + p["M"] / 4))  # energia
    return p["m"] * (g - v**2 / (2 * p["h"])), v


def kepler(p):
    GM = 4 * math.pi**2  # au^3/rok^2; prędkości z vis-viva
    a = (p["rp"] + p["ra"]) / 2
    vis = lambda r: math.sqrt(GM * (2 / r - 1 / a))
    return 2 * math.pi * math.sqrt(a**3 / GM), vis(p["rp"]) / vis(p["ra"])


def planeta(p):
    w = 2 * math.pi / (p["T"] * 24 * 3600)
    return w * p["r"], w**2 * p["r"] ** 3 / G


def sprezyna(p):
    w = 2 * math.pi / p["T"]
    # siła = m(g + a) w najniższym położeniu
    return w * p["A"] / 100, p["m"] * (g + w**2 * p["A"] / 100)


def wahadlo(p):
    w = 2 * math.pi * p["n"] / p["t"]
    gp = w**2 * p["l"]
    return gp, 2 * math.pi * math.sqrt(4 * p["l"] / gp)


def cykl(p):
    # n R = 1: temperatury z pV, ciepło z I zasady
    p1, V1, p2, V2 = p["p1"], p["V1"], p["p1"] * p["a"], p["V1"] * p["b"]
    U = lambda pp, V: p["i"] / 2 * pp * V
    pobrane = (U(p2, V2) - U(p1, V1)) + p2 * (V2 - V1)
    W = p2 * (V2 - V1) - p1 * (V2 - V1)
    return W, W / pobrane


def izobara(p):
    T2 = p["T1"] * p["x"]
    Cp = (p["i"] + 2) / 2 * R
    Q = p["n"] * Cp * (T2 - p["T1"])
    return Q, Q * p["i"] / (p["i"] + 2)


def gestosc(p):
    n = p["p"] * 1e3 * p["V"] * 1e-3 / (R * (p["t"] + 273))
    m = n * p["M"]
    return m / p["V"], m


def ladunki(p):
    Q, a, d = p["Q"] * 1e-9, p["a"] / 100, p["d"] / 100
    V = lambda y: 2 * k * Q / math.sqrt(a**2 + y**2)
    return -(V(d + 1e-6) - V(d - 1e-6)) / 2e-6, V(d)  # E = -dV/dy


def kondensator(p):
    U0, U, L, d = p["U0"], p["U"], p["L"] / 100, p["d"] / 100
    return math.sqrt(2 * U0 * e / me), U * L**2 / (4 * U0 * d) * 1000


def ogniwo(p):
    a = (p["U2"] - p["U1"]) / (p["I2"] - p["I1"])
    return -a, p["U2"] - a * p["I2"]


def zarowka(p):
    I = p["P"] / p["U"]
    Rg = p["U"] / I
    T = 293 + (Rg - p["R0"]) / (4.5e-3 * p["R0"])
    return Rg, T


def cyklotron(p):
    # pęd z energii kinetycznej, omega = eB/m
    ped = math.sqrt(2 * mp * e * p["U"] * 1e3)
    return ped / (e * p["B"]) * 100, 2 * math.pi / (e * p["B"] / mp)


def poprzeczka(p):
    F = p["B"] ** 2 * (p["l"] / 100) ** 2 * p["v"] / p["R"]
    return F * p["v"], F


def soczewka(p):
    f = p["D"] / (p["p"] + 2 + 1 / p["p"])  # D = f(2 + p + 1/p)
    return f * (1 + 1 / p["p"]), f


def doppler(p):
    # długości fal: lam1 = (vd - v)/f0, lam2 = (vd + v)/f0
    l1, l2 = 340 / p["f1"], 340 / p["f2"]
    f0 = 2 * 340 / (l1 + l2)
    return (l2 - l1) / 2 * f0, f0


def dzwiek(p):
    I = p["P"] / (4 * math.pi) / p["r"] ** 2
    return I, 120 + 10 * math.log10(I)


def wodor(p):
    lam = 1 / (13.6 * e / (h * c) * (1 / p["m"] ** 2 - 1 / p["n"] ** 2))
    return h * c / lam / e, lam * 1e9


def fotoefekt(p):
    f, fg = c / (p["lam"] * 1e-9), p["W"] * e / h
    return h * (f - fg) / e, c / fg * 1e9


def relatywistyka(p):
    ped = math.sqrt(p["U"] * (p["U"] + 2 * 511))  # (pc)^2 = Ek(Ek + 2E0)
    return ped / (p["U"] + 511), ped


def rozpad(p):
    lam = math.log(2) / p["T"]
    return p["A0"] * math.exp(-lam * p["t"]), math.log(10) / lam


def hustawka(p):
    ruch = lambda s: (s[1], -g / p["l"] * math.sin(s[0]))
    cwierc, _ = _symuluj(ruch, [0.01, 0], lambda s, t: s[0] <= 0)
    _, s = _symuluj(ruch, [math.radians(p["alfa"]), 0], lambda s, t: s[0] <= 0)
    return 4 * cwierc, abs(s[1]) * p["l"], p["m"] * (g + s[1] ** 2 * p["l"])


def skrzynia(p):
    mu, a, m, s = p["mu"], math.radians(p["alfa"]), p["m"], p["s"]
    od, do = 0.0, math.pi / 2  # bisekcja: czy składowa ciężaru przekracza tarcie
    for _ in range(50):
        kat = (od + do) / 2
        od, do = (od, kat) if m * g * math.sin(kat) > mu * m * g * math.cos(kat) else (kat, do)
    v2 = 2 / m * (m * g * s * math.sin(a) - mu * m * g * math.cos(a) * s)  # praca i energia
    return math.degrees(od), v2 / (2 * s), math.sqrt(v2)


def sciemniacz(p):
    zewn = p["R"] + p["RZ"]
    U = p["E"] * zewn / (zewn + p["r"])  # dzielnik napięcia
    UZ = U * p["RZ"] / zewn
    return U / zewn, U, UZ**2 / p["RZ"]


def telefon(p):
    v, am = p["v0"] / 3.6, p["mu"] * g
    # ruch samochodu i telefonu względem jezdni, aż telefon wyprzedzi samochód o x
    ruch = lambda s: (s[2], s[3], -p["a1"], -am)
    _, s = _symuluj(ruch, [0, 0, v, v], lambda s, t: s[1] - s[0] >= p["x"])
    assert s[2] > 0  # samochód jeszcze jedzie
    return am, v * (v / am) / 2, s[3] - s[2]


def kosz(p):
    a, tg = math.radians(p["alfa"]), math.tan(math.radians(p["alfa"]))

    def wysokosc_przy_koszu(v0):
        t = p["d"] / (v0 * math.cos(a))
        return p["h0"] + v0 * math.sin(a) * t - g * t * t / 2

    od, do = 3.0, 30.0
    for _ in range(60):
        v0 = (od + do) / 2
        od, do = (v0, do) if wysokosc_przy_koszu(v0) < 3.05 else (od, v0)
    # wierzchołek paraboli y = h0 + x tg a - k x^2, wyznaczonej przez punkt obręczy
    k = (p["d"] * tg - (3.05 - p["h0"])) / p["d"] ** 2
    assert tg / (2 * k) < p["d"]  # piłka wpada do kosza z góry
    return od, p["h0"] + tg**2 / (4 * k)


def butelka(p):
    V = p["V"] / 1000
    n = p["p1"] * 100 * V / (R * (273 + p["t1"]))
    p2 = n * R * (273 + p["t2"]) / V
    S = math.pi * (p["d"] / 200) ** 2
    return p2 / 100, p2 * S - p["p1"] * 100 * S


def stacja(p):
    GM, r = G * 5.97e24, (6370 + p["h"]) * 1e3

    def ruch(s):
        d3 = math.hypot(s[0], s[1]) ** 3
        return s[2], s[3], -GM * s[0] / d3, -GM * s[1] / d3

    # ćwierć okrążenia z prędkością orbitalną; przyspieszenie z ruchu po okręgu
    cwierc, _ = _symuluj(ruch, [r, 0, 0, math.sqrt(GM / r)], lambda s, t: s[0] <= 0, 0.5)
    T = 4 * cwierc
    return (2 * math.pi / T) ** 2 * r, T / 60


def balony(p):
    ciezar, pol = p["m"] / 1000 * g, p["x"] / 200
    N = ciezar * p["L"] / math.sqrt(p["L"] ** 2 - pol**2)  # siła nitki z podobieństwa trójkątów
    F = math.sqrt(N**2 - ciezar**2)
    return F * 1e3, math.sqrt(F * (2 * pol) ** 2 / k) * 1e9


def dynamo(p):
    f = p["v"] * 1000 / 3600 / (math.pi * 2 * p["rd"] / 100)
    strumien = lambda t: p["N"] * p["B"] * p["S"] / 1e4 * math.cos(2 * math.pi * f * t)
    n = 2000
    dt = 1 / f / n
    sem = [(strumien((i + 1) * dt) - strumien(i * dt)) / dt for i in range(n)]  # szybkość zmian strumienia
    return f, max(sem), math.sqrt(sum(x * x for x in sem) / n)


def basen(p):
    # składowa wektora falowego równoległa do powierzchni jest taka sama w obu ośrodkach
    od, do = 0.0, math.pi / 2
    for _ in range(50):
        a = (od + do) / 2
        od, do = (a, do) if p["n"] * math.sin(a) < 1 else (od, a)
    kx = p["n"] * math.sin(math.radians(p["beta"]))
    return math.degrees(od), p["h"] * math.sin(od) / math.cos(od), math.degrees(math.atan2(kx, math.sqrt(1 - kx**2)))


def dioda(p):
    f = c / (p["lam"] * 1e-9)
    eV = h * f / e
    return eV, eV, p["P"] / 1000 / (eV * e)


def banan(p):
    N = p["mK"] * 1e-6 / (39.1 * 1.6605e-27) * 0.0117 / 100
    return N, N * -math.expm1(-math.log(2) / (1.25e9 * 3.16e7))  # ubytek jąder w ciągu sekundy


NIEZALEZNE = {
    "stacja-kosmiczna": stacja, "naelektryzowane-balony": balony, "dynamo-rowerowe": dynamo,
    "lampa-w-basenie": basen, "swiecaca-dioda": dioda, "promieniotworczy-banan": banan,
    "telefon-na-desce": telefon, "rzut-do-kosza": kosz, "butelka-z-lodowki": butelka,
    "skrzynia-na-pochylni": skrzynia, "sciemniacz": sciemniacz,
    "hustawka": hustawka,
    "rzut-ukosny": rzut, "rownia-tarcie": rownia, "zderzenie-niesprezyste": zderzenie, "gestosc-z-wyporu": wypor,
    "toczenie-rownia": toczenie, "ciezarek-na-walcu": bloczek, "kepler-elipsa": kepler, "masa-planety": planeta,
    "ciezarek-na-sprezynie": sprezyna, "wahadlo-g": wahadlo, "silnik-cykl": cykl, "izobara-cieplo": izobara,
    "gestosc-gazu": gestosc, "pole-dwoch-ladunkow": ladunki, "elektron-w-kondensatorze": kondensator,
    "sem-opor-wewnetrzny": ogniwo, "temperatura-wlokna": zarowka, "proton-w-polu": cyklotron,
    "poprzeczka-indukcja": poprzeczka, "soczewka-ekran": soczewka, "doppler-karetka": doppler,
    "natezenie-dzwieku": dzwiek, "wodor-przejscie": wodor, "fotoefekt": fotoefekt,
    "elektron-relatywistyczny": relatywistyka, "rozpad-aktywnosc": rozpad,
}


@pytest.mark.parametrize("sid", NIEZALEZNE)
def test_wynik_zgodny_z_niezaleznym(sid):
    for z in generuj(sid, 15, seed=1):
        assert [w["wartosc"] for w in z["wyniki"]] == pytest.approx(NIEZALEZNE[sid](z["parametry"]), rel=2e-3), z["parametry"]


def test_kazdy_szablon_ma_niezalezne_sprawdzenie():
    assert set(NIEZALEZNE) | {"energia-wiazania"} == set(SZABLONY)


def test_energia_wiazania_wartosci_tablicowe():
    # Energia wiązania na nukleon (MeV), tablice AME.
    tablice = {"He": 7.074, "Li": 5.606, "C": 7.680, "N": 7.476, "O": 7.976, "Al": 8.331, "Ca": 8.551, "Fe": 8.790, "Pb": 7.867, "U": 7.591}
    for i, (sym, wartosc) in enumerate(tablice.items()):
        z = z_parametrow("energia-wiazania", {"nuklid": i})
        assert sym in z["tresc"]
        assert z["wyniki"][1]["wartosc"] == pytest.approx(wartosc, abs=0.003)


@pytest.mark.parametrize("p, oczekiwane", [
    ({"m": 2, "n": 3}, 656), ({"m": 2, "n": 4}, 486), ({"m": 1, "n": 2}, 121.6),
])
def test_wodor_linie_widmowe(p, oczekiwane):
    assert z_parametrow("wodor-przejscie", p)["wyniki"][1]["wartosc"] == pytest.approx(oczekiwane, rel=5e-3)


def test_chiron_jak_w_kluczu_cke():
    # CKE maj 2025, zad. 5.3: r_P = 8,5 au, r_A = 18,9 au, T ≈ 51 lat
    assert z_parametrow("kepler-elipsa", {"rp": 8.5, "ra": 18.9})["wyniki"][0]["wartosc"] == pytest.approx(51, abs=0.5)


@pytest.mark.parametrize("sid", SZABLONY)
def test_rekord_poprawny(sid):
    assert SZABLONY[sid].dzial in DZIALY
    for z in generuj(sid, 20, seed=2):
        waliduj(z)
        for w in z["wyniki"]:
            assert w["wartosc"] > 0 and w["symbol"] in z["tresc"]
        tekst = z["tresc"] + "".join(k["wzor"] for k in z["rozwiazanie"]) + z["odpowiedz"]
        assert tekst.count("{") == tekst.count("}") and z["tresc"].count("$") % 2 == 0
        bez_numerow = re.sub(r"[Zz]adani[ea] \d\.\d", "", tekst)
        assert not re.search(r"\d\.\d|\bnan\b|\binf\b", bez_numerow), tekst
        assert z_parametrow(sid, z["parametry"]) == z


def test_zapis_pomija_duplikaty_i_nie_gubi_nowych(tmp_path):
    plik = tmp_path / "w.json"
    a, b = generuj("kepler-elipsa", 3, seed=1), generuj("kepler-elipsa", 3, seed=2)
    zapisz_wygenerowane(plik, a)
    zapisz_wygenerowane(plik, a)
    zapisz_wygenerowane(plik, b)
    assert {z["id"] for z in wczytaj(plik)} == {z["id"] for z in a + b}


@pytest.mark.parametrize("tekst, wartosc", [
    ("3,2", 3.2), (" 3.2 ", 3.2), ("3,2e-7", 3.2e-7), ("3,2*10^-7", 3.2e-7), ("3,2 · 10^(−7)", 3.2e-7), ("1 200", 1200), ("10", 10), ("2x10^3", 2000),
    ("", None), ("abc", None), ("3,2 m", None),
])
def test_na_liczbe(tekst, wartosc):
    assert na_liczbe(tekst) == (pytest.approx(wartosc) if wartosc is not None else None)


def test_poprawna():
    assert poprawna(9.9, 10) and not poprawna(9.5, 10) and not poprawna(-10, 10)


@pytest.mark.parametrize("x, tekst", [(35.31, "35{,}3"), (0.0999, "0{,}0999"), (99.96, "100"), (12345, r"1{,}23\cdot 10^{4}"), (5.1, "5{,}10"), (562.5, "563"), (0.1 + 0.2, "0{,}300"), (1.5e-7, r"1{,}50\cdot 10^{-7}")])
def test_liczba(x, tekst):
    assert liczba(x) == tekst


def test_dana():
    assert (dana(1.5), dana(20.0), dana(8.4e8), dana(27.976927)) == ("1{,}5", "20", r"8{,}4\cdot 10^{8}", "27{,}976927")
