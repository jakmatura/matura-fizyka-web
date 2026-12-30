"""Elektrostatyka, prąd elektryczny, magnetyzm i indukcja."""

import math

from . import dana, e, k_e, krok, liczba, m_e, m_p, szablon


def _losuj_ladunki(rng):
    return {"Q": rng.randint(1, 20), "a": rng.randint(3, 20), "d": rng.randint(3, 20)}


@szablon("pole-dwoch-ladunkow", "elektrostatyka", "Natężenie pola dwóch ładunków", 4, _losuj_ladunki, "2026-maj-7-2")
def ladunki(p):
    Q, a, d = p["Q"] * 1e-9, p["a"] / 100, p["d"] / 100
    r = math.hypot(a, d)
    E1 = k_e * Q / r**2
    E = 2 * E1 * d / r
    V = 2 * k_e * Q / r
    return (
        rf"Dwa jednakowe punktowe ładunki dodatnie $Q = {dana(p['Q'])}\,\mathrm{{nC}}$ umieszczono w próżni w odległości "
        rf"$2a = {dana(2 * p['a'])}\,\mathrm{{cm}}$ od siebie. Punkt $P$ leży na symetralnej odcinka łączącego ładunki, "
        rf"w odległości $d = {dana(p['d'])}\,\mathrm{{cm}}$ od jego środka. "
        r"Przyjmij $k = 8{,}99\cdot 10^9\,\mathrm{N\,m^2/C^2}$."
        "\n\nOblicz wartość $E$ natężenia pola oraz potencjał $V$ w punkcie $P$ (przyjmij zero potencjału w nieskończoności).",
        [("E", E, "V/m"), ("V", V, "V")],
        [
            ("Odległość ładunku od punktu P", rf"r = \sqrt{{a^2+d^2}} \approx {liczba(r)}\,\mathrm{{m}}", ""),
            ("Pole jednego ładunku", rf"E_1 = \frac{{kQ}}{{r^2}} \approx {liczba(E1)}\,\mathrm{{V/m}}", ""),
            (
                "Dodawanie wektorów",
                rf"E = 2E_1\cdot\frac{{d}}{{r}} \approx {liczba(E)}\,\mathrm{{V/m}}",
                "Składowe równoległe do odcinka łączącego ładunki znoszą się, a składowe wzdłuż symetralnej się dodają.",
            ),
            ("Potencjał", rf"V = 2\cdot\frac{{kQ}}{{r}} \approx {liczba(V)}\,\mathrm{{V}}", "Potencjał jest skalarem, więc dodajemy go bez rozkładania na składowe."),
        ],
    )


def _losuj_kondensator(rng):
    while True:
        p = {"U0": rng.randrange(500, 3001, 100), "U": rng.randrange(20, 301, 10), "L": rng.randint(3, 10), "d": krok(rng, 1, 4, 0.5)}
        y = p["U"] * p["L"] ** 2 / (4 * p["U0"] * p["d"])
        if 0.1 < y < 0.45 * p["d"]:
            return p


@szablon("elektron-w-kondensatorze", "elektrostatyka", "Odchylenie elektronu w kondensatorze", 4, _losuj_kondensator)
def kondensator(p):
    U0, U, L, d = p["U0"], p["U"], p["L"] / 100, p["d"] / 100
    v = math.sqrt(2 * e * U0 / m_e)
    a = e * U / (m_e * d)
    t = L / v
    y = a * t**2 / 2
    return (
        rf"Elektron przyspieszono ze spoczynku napięciem $U_0 = {dana(U0)}\,\mathrm{{V}}$. Następnie wleciał on w próżni "
        r"w połowie odległości między okładki kondensatora płaskiego, równolegle do nich. Okładki mają długość "
        rf"$L = {dana(p['L'])}\,\mathrm{{cm}}$, odległość między nimi wynosi $d = {dana(p['d'])}\,\mathrm{{cm}}$, a napięcie "
        rf"$U = {dana(U)}\,\mathrm{{V}}$. Pomiń efekty relatywistyczne, ciężar elektronu i niejednorodność pola przy brzegach. "
        r"Przyjmij $e = 1{,}60\cdot 10^{-19}\,\mathrm{C}$, $m_e = 9{,}11\cdot 10^{-31}\,\mathrm{kg}$."
        "\n\nOblicz wartość $v_0$ prędkości elektronu przy wlocie oraz jego odchylenie $y$ od pierwotnego kierunku "
        "przy wylocie z kondensatora (w milimetrach).",
        [("v_0", v, "m/s"), ("y", y * 1000, "mm")],
        [
            ("Prędkość elektronu", rf"eU_0 = \frac{{m_ev_0^2}}{{2}} \;\Rightarrow\; v_0 = \sqrt{{\frac{{2eU_0}}{{m_e}}}} \approx {liczba(v)}\,\mathrm{{m/s}}", ""),
            ("Przyspieszenie w kondensatorze", rf"a = \frac{{eE}}{{m_e}} = \frac{{eU}}{{m_ed}} \approx {liczba(a)}\,\mathrm{{m/s^2}}", "Pole między okładkami jest jednorodne: E = U/d."),
            ("Czas przelotu", rf"t = \frac{{L}}{{v_0}} \approx {liczba(t)}\,\mathrm{{s}}", "Równolegle do okładek ruch jest jednostajny."),
            ("Odchylenie", rf"y = \frac{{at^2}}{{2}} = \frac{{UL^2}}{{4U_0d}} \approx {liczba(y * 1000)}\,\mathrm{{mm}}", "Ładunek i masa elektronu się skracają."),
        ],
    )


def _losuj_ogniwo(rng):
    E, r = krok(rng, 3, 12, 0.5), krok(rng, 0.4, 2.5, 0.1)
    I1 = krok(rng, 0.2, 0.6, 0.1)
    I2 = krok(rng, 0.8, 1.2, 0.1)
    return {"I1": I1, "U1": round(E - I1 * r, 2), "I2": I2, "U2": round(E - I2 * r, 2)}


@szablon("sem-opor-wewnetrzny", "prad_elektryczny", "SEM i opór wewnętrzny baterii", 4, _losuj_ogniwo, "2024-czerwiec-9-2")
def ogniwo(p):
    I1, U1, I2, U2 = p["I1"], p["U1"], p["I2"], p["U2"]
    r = (U1 - U2) / (I2 - I1)
    E = U1 + I1 * r
    return (
        r"Do baterii podłączano kolejno różne oporniki i mierzono natężenie $I$ prądu oraz napięcie $U$ między biegunami "
        rf"baterii. W pierwszym pomiarze otrzymano $I_1 = {dana(I1)}\,\mathrm{{A}}$, $U_1 = {dana(U1)}\,\mathrm{{V}}$, "
        rf"a w drugim $I_2 = {dana(I2)}\,\mathrm{{A}}$, $U_2 = {dana(U2)}\,\mathrm{{V}}$. Mierniki są idealne."
        "\n\nOblicz opór wewnętrzny $r_w$ baterii oraz jej siłę elektromotoryczną $\\mathcal{E}$.",
        [("r_w", r, "Ω"), (r"\mathcal{E}", E, "V")],
        [
            ("Napięcie na biegunach baterii", r"U_1 = \mathcal{E} - I_1r_w,\quad U_2 = \mathcal{E} - I_2r_w", "Z II prawa Kirchhoffa dla obu pomiarów."),
            ("Opór wewnętrzny", rf"r_w = \frac{{U_1-U_2}}{{I_2-I_1}} = \frac{{{dana(round(U1 - U2, 2))}}}{{{dana(round(I2 - I1, 2))}}} \approx {liczba(r)}\,\Omega", "Odejmujemy równania stronami. To nachylenie wykresu U(I) ze znakiem minus."),
            ("Siła elektromotoryczna", rf"\mathcal{{E}} = U_1 + I_1r_w \approx {liczba(E)}\,\mathrm{{V}}", ""),
        ],
    )


def _losuj_zarowka(rng):
    U = rng.choice([12, 24, 230])
    P = rng.choice({12: [5, 10, 21, 35], 24: [10, 21, 40, 70], 230: [25, 40, 60, 75, 100]}[U])
    T = rng.randrange(2200, 2900, 50)
    return {"U": U, "P": P, "R0": float(f"{U * U / P / (1 + 4.5e-3 * (T - 293)):.3g}")}


@szablon("temperatura-wlokna", "prad_elektryczny", "Opór włókna żarówki a temperatura", 3, _losuj_zarowka, "2023-maj-8-2")
def zarowka(p):
    U, P, R0 = p["U"], p["P"], p["R0"]
    Rg = U**2 / P
    T = 293 + (Rg / R0 - 1) / 4.5e-3
    return (
        rf"Włókno żarówki o mocy znamionowej $P = {dana(P)}\,\mathrm{{W}}$ przy napięciu $U = {dana(U)}\,\mathrm{{V}}$ ma "
        rf"w temperaturze $T_0 = 293\,\mathrm{{K}}$ opór $R_0 = {dana(R0)}\,\Omega$. Opór włókna zależy od temperatury "
        r"według wzoru $R = R_0[1 + \alpha(T - T_0)]$, gdzie $\alpha = 4{,}5\cdot 10^{-3}\,\mathrm{K^{-1}}$."
        "\n\nOblicz opór $R$ włókna świecącej żarówki oraz temperaturę $T$ włókna.",
        [("R", Rg, "Ω"), ("T", T, "K")],
        [
            ("Opór w czasie świecenia", rf"P = \frac{{U^2}}{{R}} \;\Rightarrow\; R = \frac{{U^2}}{{P}} = \frac{{{U}^2}}{{{P}}} \approx {liczba(Rg)}\,\Omega", ""),
            (
                "Temperatura włókna",
                rf"T = T_0 + \frac{{1}}{{\alpha}}\left(\frac{{R}}{{R_0}} - 1\right) = 293 + \frac{{{liczba(Rg / R0, 4)} - 1}}{{4{{,}}5\cdot 10^{{-3}}}} \approx {liczba(T)}\,\mathrm{{K}}",
                "Opór metalu rośnie z temperaturą, dlatego zimne włókno ma opór kilkanaście razy mniejszy.",
            ),
        ],
    )


def _losuj_cyklotron(rng):
    return {"U": rng.randint(1, 50), "B": krok(rng, 0.05, 1, 0.05)}


@szablon("proton-w-polu", "magnetyzm", "Ruch protonu w polu magnetycznym", 4, _losuj_cyklotron, "2023-maj-7-3")
def cyklotron(p):
    U, B = p["U"] * 1000, p["B"]
    v = math.sqrt(2 * e * U / m_p)
    r = m_p * v / (e * B)
    T = 2 * math.pi * m_p / (e * B)
    return (
        rf"Proton przyspieszono ze spoczynku napięciem $U = {dana(p['U'])}\,\mathrm{{kV}}$, a następnie wprowadzono w próżni "
        rf"w jednorodne pole magnetyczne o indukcji $B = {dana(B)}\,\mathrm{{T}}$, prostopadle do linii pola. Pomiń efekty "
        r"relatywistyczne. Przyjmij $e = 1{,}60\cdot 10^{-19}\,\mathrm{C}$, $m_p = 1{,}673\cdot 10^{-27}\,\mathrm{kg}$."
        "\n\nOblicz promień $r$ okręgu, po którym porusza się proton (w centymetrach), oraz okres $T$ obiegu.",
        [("r", r * 100, "cm"), ("T", T, "s")],
        [
            ("Prędkość protonu", rf"eU = \frac{{m_pv^2}}{{2}} \;\Rightarrow\; v = \sqrt{{\frac{{2eU}}{{m_p}}}} \approx {liczba(v)}\,\mathrm{{m/s}}", ""),
            ("Siła Lorentza jest siłą dośrodkową", rf"evB = \frac{{m_pv^2}}{{r}} \;\Rightarrow\; r = \frac{{m_pv}}{{eB}} \approx {liczba(r * 100)}\,\mathrm{{cm}}", ""),
            ("Okres obiegu", rf"T = \frac{{2\pi r}}{{v}} = \frac{{2\pi m_p}}{{eB}} \approx {liczba(T)}\,\mathrm{{s}}", "Okres nie zależy od prędkości protonu."),
        ],
    )


def _losuj_poprzeczka(rng):
    return {"B": krok(rng, 0.1, 1.2, 0.05), "l": rng.randint(10, 60), "v": krok(rng, 0.5, 6, 0.5), "R": krok(rng, 0.1, 2, 0.1)}


@szablon("poprzeczka-indukcja", "magnetyzm", "Poprzeczka na szynach w polu magnetycznym", 4, _losuj_poprzeczka, "2023-czerwiec-5-4")
def poprzeczka(p):
    B, l, v, Ro = p["B"], p["l"] / 100, p["v"], p["R"]
    E = B * l * v
    I = E / Ro
    F = B * I * l
    return (
        rf"Po dwóch poziomych, równoległych szynach odległych o $l = {dana(p['l'])}\,\mathrm{{cm}}$ przesuwa się bez tarcia "
        rf"poprzeczka ze stałą prędkością o wartości $v = {dana(v)}\,\mathrm{{m/s}}$. Szyny są połączone opornikiem, a całkowity "
        rf"opór obwodu wynosi $R = {dana(Ro)}\,\Omega$ i się nie zmienia. Układ jest w jednorodnym polu magnetycznym "
        rf"o indukcji $B = {dana(B)}\,\mathrm{{T}}$, prostopadłym do płaszczyzny szyn."
        "\n\nOblicz moc $P$ wydzielaną w obwodzie oraz wartość $F$ siły zewnętrznej, która utrzymuje stałą prędkość poprzeczki.",
        [("P", E * I, "W"), ("F", F, "N")],
        [
            ("Siła elektromotoryczna indukcji", rf"\mathcal{{E}} = \left|\frac{{\Delta\Phi}}{{\Delta t}}\right| = Blv \approx {liczba(E)}\,\mathrm{{V}}", "Pole obwodu zmienia się o lvΔt w czasie Δt."),
            ("Natężenie prądu", rf"I = \frac{{\mathcal{{E}}}}{{R}} \approx {liczba(I)}\,\mathrm{{A}}", ""),
            ("Moc", rf"P = \frac{{\mathcal{{E}}^2}}{{R}} \approx {liczba(E * I)}\,\mathrm{{W}}", ""),
            ("Siła zewnętrzna", rf"F = BIl \approx {liczba(F)}\,\mathrm{{N}}", "Równoważy siłę elektrodynamiczną. Sprawdzenie: Fv = P."),
        ],
    )
