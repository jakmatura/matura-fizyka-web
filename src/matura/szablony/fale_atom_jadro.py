"""Fale i optyka, fizyka atomowa, relatywistyka i fizyka jądrowa."""

import math

from . import c, dana, e, h, krok, liczba, razy, szablon

_FOTON = r"Przyjmij $h = 6{,}63\cdot 10^{-34}\,\mathrm{J\,s}$, $c = 3{,}00\cdot 10^8\,\mathrm{m/s}$, $1\,\mathrm{eV} = 1{,}60\cdot 10^{-19}\,\mathrm{J}$."


def _losuj_soczewka(rng):
    return {"D": rng.randrange(60, 251, 10), "p": krok(rng, 1.5, 6, 0.5)}


@szablon("soczewka-ekran", "fale_optyka", "Obraz rzeczywisty w soczewce skupiającej", 4, _losuj_soczewka, "2024-czerwiec-7-2")
def soczewka(p):
    D, pow_ = p["D"], p["p"]
    x = D / (pow_ + 1)
    f = pow_ * D / (pow_ + 1) ** 2
    return (
        rf"Świecący przedmiot i ekran ustawiono w odległości $D = {dana(D)}\,\mathrm{{cm}}$ od siebie. Między nimi umieszczono "
        rf"cienką soczewkę skupiającą tak, że na ekranie powstał ostry obraz powiększony {razy(pow_)}."
        "\n\nOblicz odległość $x$ przedmiotu od soczewki oraz ogniskową $f$ soczewki.",
        [("x", x, "cm"), ("f", f, "cm")],
        [
            ("Układ równań", rf"\begin{{cases}} x + y = D \\ \frac{{y}}{{x}} = {dana(pow_)} \end{{cases}}", "y to odległość obrazu od soczewki. Obraz na ekranie jest rzeczywisty, więc y > 0."),
            ("Odległości", rf"x = \frac{{D}}{{1+p}} \approx {liczba(x)}\,\mathrm{{cm}},\quad y = px \approx {liczba(pow_ * x)}\,\mathrm{{cm}}", ""),
            ("Równanie soczewki", rf"\frac{{1}}{{f}} = \frac{{1}}{{x}} + \frac{{1}}{{y}} \;\Rightarrow\; f = \frac{{xy}}{{x+y}} \approx {liczba(f)}\,\mathrm{{cm}}", ""),
        ],
    )


def _losuj_doppler(rng):
    f0, v = rng.randrange(500, 1001, 10), rng.randint(12, 40)
    return {"f1": round(f0 * 340 / (340 - v)), "f2": round(f0 * 340 / (340 + v))}


@szablon("doppler-karetka", "fale_optyka", "Zjawisko Dopplera", 4, _losuj_doppler, "2024-maj-4-2")
def doppler(p):
    f1, f2 = p["f1"], p["f2"]
    v = 340 * (f1 - f2) / (f1 + f2)
    f0 = f1 * (340 - v) / 340
    return (
        r"Karetka z włączoną syreną jedzie ze stałą prędkością po prostej drodze, tuż obok nieruchomego obserwatora. "
        rf"Gdy karetka się zbliża, obserwator rejestruje dźwięk o częstotliwości $f_1 = {dana(f1)}\,\mathrm{{Hz}}$, "
        rf"a gdy się oddala $f_2 = {dana(f2)}\,\mathrm{{Hz}}$. Wartość prędkości dźwięku w powietrzu wynosi "
        r"$v_d = 340\,\mathrm{m/s}$."
        "\n\nOblicz wartość $v$ prędkości karetki oraz częstotliwość $f_0$ dźwięku wysyłanego przez syrenę.",
        [("v", v, "m/s"), ("f_0", f0, "Hz")],
        [
            ("Częstotliwości odbierane", r"f_1 = f_0\frac{v_d}{v_d - v},\quad f_2 = f_0\frac{v_d}{v_d + v}", "Porusza się źródło, więc zmienia się długość fali."),
            ("Prędkość karetki", rf"\frac{{f_1}}{{f_2}} = \frac{{v_d+v}}{{v_d-v}} \;\Rightarrow\; v = v_d\frac{{f_1-f_2}}{{f_1+f_2}} \approx {liczba(v)}\,\mathrm{{m/s}}", "Dzielimy równania stronami, wtedy skraca się f₀."),
            ("Częstotliwość źródła", rf"f_0 = f_1\frac{{v_d-v}}{{v_d}} \approx {liczba(f0)}\,\mathrm{{Hz}}", ""),
        ],
    )


def _losuj_dzwiek(rng):
    return {"P": krok(rng, 0.5, 20, 0.5), "r": rng.randint(5, 80)}


@szablon("natezenie-dzwieku", "fale_optyka", "Natężenie i poziom natężenia dźwięku", 3, _losuj_dzwiek, "2025-maj-4-1")
def dzwiek(p):
    P, r = p["P"], p["r"]
    I = P / (4 * math.pi * r**2)
    L = 10 * math.log10(I / 1e-12)
    return (
        rf"Punktowe źródło wysyła fale dźwiękowe o mocy $P = {dana(P)}\,\mathrm{{W}}$ równomiernie we wszystkich kierunkach. "
        r"Pomiń pochłanianie i odbicia dźwięku. Natężenie progowe wynosi $I_0 = 10^{-12}\,\mathrm{W/m^2}$."
        rf"{chr(10)}{chr(10)}Oblicz natężenie $I$ oraz poziom natężenia $L$ dźwięku w odległości $r = {dana(r)}\,\mathrm{{m}}$ od źródła.",
        [("I", I, "W/m²"), ("L", L, "dB")],
        [
            ("Natężenie", rf"I = \frac{{P}}{{4\pi r^2}} = \frac{{{dana(P)}}}{{4\pi\cdot {r}^2}} \approx {liczba(I)}\,\mathrm{{W/m^2}}", "Moc rozkłada się na powierzchnię kuli o promieniu r."),
            ("Poziom natężenia", rf"L = 10\log\frac{{I}}{{I_0}} \approx {liczba(L)}\,\mathrm{{dB}}", ""),
        ],
    )


def _losuj_wodor(rng):
    m = rng.randint(1, 3)
    return {"m": m, "n": rng.randint(m + 1, 6)}


@szablon("wodor-przejscie", "fizyka_atomowa", "Emisja fotonu przez atom wodoru", 3, _losuj_wodor, "2024-grudzien-9-3")
def wodor(p):
    m, n = p["m"], p["n"]
    E = 13.6 * (1 / m**2 - 1 / n**2)
    lam = h * c / (E * e)
    return (
        rf"Elektron w atomie wodoru przechodzi ze stanu o głównej liczbie kwantowej $n = {n}$ do stanu $n = {m}$. "
        rf"Energia stanu $n$ wynosi $E_n = -\frac{{13{{,}}6\,\mathrm{{eV}}}}{{n^2}}$. Pomiń odrzut atomu. {_FOTON}"
        "\n\nOblicz energię $E_f$ wyemitowanego fotonu (w elektronowoltach) oraz długość $\\lambda$ jego fali w próżni (w nanometrach).",
        [("E_f", E, "eV"), (r"\lambda", lam * 1e9, "nm")],
        [
            ("Energia fotonu", rf"E_f = E_{{{n}}} - E_{{{m}}} = 13{{,}}6\left(\frac{{1}}{{{m}^2}} - \frac{{1}}{{{n}^2}}\right) \approx {liczba(E)}\,\mathrm{{eV}}", "Energia fotonu jest równa różnicy energii stanów."),
            ("Długość fali", rf"E_f = \frac{{hc}}{{\lambda}} \;\Rightarrow\; \lambda = \frac{{hc}}{{E_f}} \approx {liczba(lam * 1e9)}\,\mathrm{{nm}}", "Energię fotonu trzeba zamienić na dżule."),
        ],
    )


def _losuj_foto(rng):
    while True:
        p = {"lam": rng.randrange(150, 451, 10), "W": rng.choice([2.1, 2.3, 2.9, 3.7, 4.3, 4.5, 4.7])}
        if h * c / (p["lam"] * 1e-9 * e) > p["W"] + 0.3:
            return p


@szablon("fotoefekt", "fizyka_atomowa", "Zjawisko fotoelektryczne", 4, _losuj_foto)
def fotoefekt(p):
    lam, W = p["lam"], p["W"]
    Ef = h * c / (lam * 1e-9 * e)
    lam_g = h * c / (W * e) * 1e9
    return (
        rf"Na metalową płytkę o pracy wyjścia $W = {dana(W)}\,\mathrm{{eV}}$ pada promieniowanie o długości fali "
        rf"$\lambda = {dana(lam)}\,\mathrm{{nm}}$. {_FOTON}"
        "\n\nOblicz wartość napięcia $U_h$, które całkowicie hamuje najszybsze fotoelektrony, oraz największą długość fali "
        "$\\lambda_{gr}$ (w nanometrach), przy której zachodzi zjawisko fotoelektryczne na tym metalu.",
        [("U_h", Ef - W, "V"), (r"\lambda_{gr}", lam_g, "nm")],
        [
            ("Energia fotonu", rf"E_f = \frac{{hc}}{{\lambda}} \approx {liczba(Ef)}\,\mathrm{{eV}}", ""),
            ("Równanie Einsteina", rf"E_f = W + E_{{k,max}} \;\Rightarrow\; E_{{k,max}} \approx {liczba(Ef - W)}\,\mathrm{{eV}}", ""),
            ("Napięcie hamujące", rf"eU_h = E_{{k,max}} \;\Rightarrow\; U_h \approx {liczba(Ef - W)}\,\mathrm{{V}}", "Energia w eV jest liczbowo równa napięciu w woltach."),
            ("Graniczna długość fali", rf"\frac{{hc}}{{\lambda_{{gr}}}} = W \;\Rightarrow\; \lambda_{{gr}} \approx {liczba(lam_g)}\,\mathrm{{nm}}", ""),
        ],
    )


# Masy atomów w u: (symbol, Z, A, masa)
_NUKLIDY = [
    ("He", 2, 4, 4.002602), ("Li", 3, 7, 7.016003), ("C", 6, 12, 12.0), ("N", 7, 14, 14.003074), ("O", 8, 16, 15.994915),
    ("Al", 13, 27, 26.981538), ("Ca", 20, 40, 39.962591), ("Fe", 26, 56, 55.934936), ("Pb", 82, 208, 207.976652), ("U", 92, 235, 235.043930),
]


@szablon("energia-wiazania", "fizyka_jadrowa", "Energia wiązania jądra", 4, lambda rng: {"nuklid": rng.randrange(len(_NUKLIDY))}, "2023-maj-11-3")
def wiazanie(p):
    sym, Z, A, M = _NUKLIDY[p["nuklid"]]
    N = A - Z
    dm = Z * 1.007825 + N * 1.008665 - M
    E = dm * 931.5
    return (
        rf"Masa atomu ${{}}^{{{A}}}_{{{Z}}}\mathrm{{{sym}}}$ wynosi $M = {dana(M)}\,\mathrm{{u}}$, masa atomu wodoru "
        r"${}^1_1\mathrm{H}$ $m_H = 1{,}007825\,\mathrm{u}$, a masa neutronu $m_n = 1{,}008665\,\mathrm{u}$. "
        r"Przyjmij $1\,\mathrm{u}\cdot c^2 = 931{,}5\,\mathrm{MeV}$ i pomiń energię wiązania elektronów."
        rf"{chr(10)}{chr(10)}Oblicz energię wiązania $E_w$ jądra tego atomu oraz energię wiązania $\varepsilon$ przypadającą na jeden nukleon.",
        [("E_w", E, "MeV"), (r"\varepsilon", E / A, "MeV")],
        [
            ("Skład jądra", rf"Z = {Z},\quad N = A - Z = {N}", ""),
            ("Niedobór masy", rf"\Delta m = Zm_H + Nm_n - M \approx {liczba(dm, 4)}\,\mathrm{{u}}", "Używamy masy atomu wodoru, więc masy elektronów się znoszą. Nie zaokrąglaj mas przed odejmowaniem."),
            ("Energia wiązania", rf"E_w = \Delta m\,c^2 \approx {liczba(dm, 4)}\cdot 931{{,}}5 \approx {liczba(E)}\,\mathrm{{MeV}}", ""),
            ("Na jeden nukleon", rf"\varepsilon = \frac{{E_w}}{{A}} \approx {liczba(E / A)}\,\mathrm{{MeV}}", ""),
        ],
    )


@szablon("elektron-relatywistyczny", "fizyka_jadrowa", "Energia i prędkość relatywistyczna", 3, lambda rng: {"U": rng.randrange(100, 2001, 50)}, "2023-maj-10-2")
def relatywistyka(p):
    U = p["U"]
    gam = 1 + U / 511
    b = math.sqrt(1 - 1 / gam**2)
    pc = math.sqrt((511 + U) ** 2 - 511**2)
    return (
        rf"Elektron przyspieszono ze spoczynku w próżni napięciem $U = {dana(U)}\,\mathrm{{kV}}$. "
        r"Energia spoczynkowa elektronu wynosi $E_0 = 511\,\mathrm{keV}$."
        "\n\nOblicz iloraz $v/c$ wartości prędkości elektronu i prędkości światła oraz iloczyn $pc$ wartości pędu elektronu "
        "i prędkości światła (w kiloelektronowoltach).",
        [("v/c", b, ""), ("pc", pc, "keV")],
        [
            ("Energia całkowita", rf"E = E_0 + eU = 511 + {U} = {511 + U}\,\mathrm{{keV}}", "Praca pola elektrycznego jest równa energii kinetycznej."),
            ("Czynnik Lorentza", rf"\gamma = \frac{{E}}{{E_0}} \approx {liczba(gam)}", ""),
            ("Prędkość", rf"\frac{{v}}{{c}} = \sqrt{{1 - \frac{{1}}{{\gamma^2}}}} \approx {liczba(b)}", "Wzór klasyczny dałby tu wynik zawyżony."),
            ("Pęd", rf"E^2 = (pc)^2 + E_0^2 \;\Rightarrow\; pc \approx {liczba(pc)}\,\mathrm{{keV}}", ""),
        ],
    )


def _losuj_rozpad(rng):
    T = krok(rng, 2, 30, 0.5)
    return {"T": T, "A0": rng.randrange(100, 1000, 20), "t": round(T * rng.choice([0.5, 0.8, 1.5, 2.5, 3.2]), 1)}


@szablon("rozpad-aktywnosc", "fizyka_jadrowa", "Prawo rozpadu promieniotwórczego", 3, _losuj_rozpad)
def rozpad(p):
    T, A0, t = p["T"], p["A0"], p["t"]
    A = A0 * 0.5 ** (t / T)
    t10 = T * math.log2(10)
    return (
        rf"Próbka izotopu promieniotwórczego o czasie połowicznego rozpadu $T_{{1/2}} = {dana(T)}\,\mathrm{{h}}$ ma w chwili "
        rf"początkowej aktywność $A_0 = {dana(A0)}\,\mathrm{{MBq}}$. Produkt rozpadu jest trwały."
        rf"{chr(10)}{chr(10)}Oblicz aktywność $A$ próbki po czasie $t = {dana(t)}\,\mathrm{{h}}$ oraz czas $t_{{10}}$, po którym aktywność zmaleje dziesięciokrotnie.",
        [("A", A, "MBq"), ("t_{10}", t10, "h")],
        [
            ("Aktywność po czasie t", rf"A = A_0\left(\frac{{1}}{{2}}\right)^{{t/T_{{1/2}}}} = {dana(A0)}\cdot\left(\frac{{1}}{{2}}\right)^{{{liczba(t / T)}}} \approx {liczba(A)}\,\mathrm{{MBq}}", "Aktywność jest proporcjonalna do liczby jąder, które jeszcze się nie rozpadły."),
            ("Spadek dziesięciokrotny", rf"\left(\frac{{1}}{{2}}\right)^{{t_{{10}}/T_{{1/2}}}} = \frac{{1}}{{10}} \;\Rightarrow\; t_{{10}} = \frac{{T_{{1/2}}}}{{\log 2}} \approx {liczba(t10)}\,\mathrm{{h}}", "Logarytmujemy obie strony; log 2 ≈ 0,301."),
        ],
    )
