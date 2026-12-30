"""Mechanika, bryła sztywna, grawitacja, drgania."""

import math

from . import G, dana, g, krok, liczba, stopnie, szablon

_G_TRESC = r"Przyjmij $g = 9{,}81\,\mathrm{m/s^2}$."


def _losuj_rzut(rng):
    return {"v0": rng.randint(10, 30), "alfa": rng.randrange(30, 61, 5), "h0": rng.randint(5, 25)}


@szablon("rzut-ukosny", "mechanika", "Rzut ukośny z wysokości", 4, _losuj_rzut)
def rzut(p):
    v0, alfa, h0 = p["v0"], p["alfa"], p["h0"]
    vx, vy = v0 * math.cos(stopnie(alfa)), v0 * math.sin(stopnie(alfa))
    H = h0 + vy**2 / (2 * g)
    t = (vy + math.sqrt(vy**2 + 2 * g * h0)) / g
    return (
        rf"Z dachu budynku o wysokości $h_0 = {dana(h0)}\,\mathrm{{m}}$ wyrzucono piłkę z prędkością "
        rf"o wartości $v_0 = {dana(v0)}\,\mathrm{{m/s}}$, skierowaną pod kątem $\alpha = {dana(alfa)}^\circ$ "
        rf"w górę względem poziomu. Teren wokół budynku jest poziomy. Pomiń opory ruchu. {_G_TRESC}"
        "\n\nOblicz największą wysokość $H$ piłki nad ziemią oraz odległość $x$ (w poziomie) "
        "miejsca upadku od miejsca wyrzucenia.",
        [("H", H, "m"), ("x", vx * t, "m")],
        [
            (
                "Składowe prędkości początkowej",
                rf"v_{{0x}} = v_0\cos\alpha = {liczba(vx)}\,\mathrm{{m/s}},\quad "
                rf"v_{{0y}} = v_0\sin\alpha = {liczba(vy)}\,\mathrm{{m/s}}",
                "W poziomie ruch jest jednostajny, w pionie jednostajnie zmienny.",
            ),
            (
                "Największa wysokość",
                rf"H = h_0 + \frac{{v_{{0y}}^2}}{{2g}} = {dana(h0)} + "
                rf"\frac{{({liczba(vy)})^2}}{{2\cdot 9{{,}}81}} \approx {liczba(H)}\,\mathrm{{m}}",
                "W najwyższym punkcie składowa pionowa prędkości jest równa zeru.",
            ),
            (
                "Czas lotu",
                rf"0 = h_0 + v_{{0y}}t - \frac{{gt^2}}{{2}} \;\Rightarrow\; "
                rf"t = \frac{{v_{{0y}} + \sqrt{{v_{{0y}}^2 + 2gh_0}}}}{{g}} \approx {liczba(t)}\,\mathrm{{s}}",
                "Wybieramy dodatnie rozwiązanie równania kwadratowego.",
            ),
            (
                "Odległość w poziomie",
                rf"x = v_{{0x}}t = {liczba(vx)}\cdot {liczba(t)} \approx {liczba(vx * t)}\,\mathrm{{m}}",
                "",
            ),
        ],
    )


def _losuj_rownia(rng):
    while True:
        p = {"alfa": rng.randrange(25, 46, 5), "mi": krok(rng, 0.1, 0.4, 0.05), "s": krok(rng, 1, 6, 0.5)}
        if math.tan(stopnie(p["alfa"])) > 1.3 * p["mi"]:
            return p


@szablon("rownia-tarcie", "mechanika", "Równia pochyła z tarciem", 3, _losuj_rownia)
def rownia(p):
    alfa, mi, s = p["alfa"], p["mi"], p["s"]
    a = g * (math.sin(stopnie(alfa)) - mi * math.cos(stopnie(alfa)))
    v = math.sqrt(2 * a * s)
    return (
        rf"Skrzynkę puszczono swobodnie na równi nachylonej do poziomu pod kątem $\alpha = {dana(alfa)}^\circ$. "
        rf"Skrzynka zsuwa się, a współczynnik tarcia kinetycznego wynosi $\mu = {dana(mi)}$. "
        rf"Pomiń opór powietrza. {_G_TRESC}"
        "\n\nOblicz wartość $a$ przyspieszenia skrzynki oraz wartość $v$ jej prędkości "
        rf"po przebyciu drogi $s = {dana(s)}\,\mathrm{{m}}$.",
        [("a", a, "m/s²"), ("v", v, "m/s")],
        [
            (
                "Równania ruchu",
                r"\begin{cases} ma = mg\sin\alpha - T \\ 0 = F_N - mg\cos\alpha \end{cases}\quad T = \mu F_N",
                "Osie wybieramy wzdłuż równi i prostopadle do niej.",
            ),
            (
                "Przyspieszenie",
                rf"a = g(\sin\alpha - \mu\cos\alpha) = 9{{,}}81(\sin {alfa}^\circ - {dana(mi)}\cos {alfa}^\circ) "
                rf"\approx {liczba(a)}\,\mathrm{{m/s^2}}",
                "Masa się skraca.",
            ),
            (
                "Prędkość",
                rf"v = \sqrt{{2as}} = \sqrt{{2\cdot {liczba(a)}\cdot {dana(s)}}} \approx {liczba(v)}\,\mathrm{{m/s}}",
                "Ruch jednostajnie przyspieszony bez prędkości początkowej.",
            ),
        ],
    )


def _losuj_zderzenie(rng):
    while True:
        p = {"m1": krok(rng, 0.2, 2, 0.1), "m2": krok(rng, 0.2, 2, 0.1), "v1": krok(rng, 2, 8, 0.5), "v2": krok(rng, 1, 5, 0.5)}
        if abs(p["m1"] * p["v1"] - p["m2"] * p["v2"]) > 0.3 * (p["m1"] + p["m2"]):  # u wyraźnie różne od zera
            return p


@szablon("zderzenie-niesprezyste", "mechanika", "Zderzenie niesprężyste", 4, _losuj_zderzenie, "2023-czerwiec-2-2")
def zderzenie(p):
    m1, m2, v1, v2 = p["m1"], p["m2"], p["v1"], p["v2"]
    u = (m1 * v1 - m2 * v2) / (m1 + m2)
    e0 = (m1 * v1**2 + m2 * v2**2) / 2
    e1 = (m1 + m2) * u**2 / 2
    return (
        rf"Dwa wózki o masach $m_1 = {dana(m1)}\,\mathrm{{kg}}$ i $m_2 = {dana(m2)}\,\mathrm{{kg}}$ jadą naprzeciw "
        rf"siebie po poziomym torze z prędkościami o wartościach $v_1 = {dana(v1)}\,\mathrm{{m/s}}$ "
        rf"i $v_2 = {dana(v2)}\,\mathrm{{m/s}}$. Po zderzeniu wózki poruszają się razem. Pomiń opory ruchu."
        "\n\nOblicz wartość $u$ prędkości wózków po zderzeniu oraz ułamek $\\eta$ początkowej energii "
        "kinetycznej układu, który został utracony w zderzeniu (zapisz go jako liczbę z przedziału od 0 do 1).",
        [("u", abs(u), "m/s"), (r"\eta", 1 - e1 / e0, "")],
        [
            (
                "Zasada zachowania pędu",
                rf"m_1v_1 - m_2v_2 = (m_1+m_2)u \;\Rightarrow\; u = \frac{{m_1v_1 - m_2v_2}}{{m_1+m_2}} "
                rf"\approx {liczba(u)}\,\mathrm{{m/s}}",
                "Oś kierujemy zgodnie z prędkością pierwszego wózka. "
                "Ujemny wynik oznaczałby ruch w stronę przeciwną; pytanie dotyczy wartości.",
            ),
            (
                "Energia kinetyczna przed zderzeniem",
                rf"E_0 = \frac{{m_1v_1^2}}{{2}} + \frac{{m_2v_2^2}}{{2}} \approx {liczba(e0)}\,\mathrm{{J}}",
                "",
            ),
            (
                "Energia kinetyczna po zderzeniu",
                rf"E_1 = \frac{{(m_1+m_2)u^2}}{{2}} \approx {liczba(e1)}\,\mathrm{{J}}",
                "",
            ),
            ("Utracona część", rf"\eta = \frac{{E_0 - E_1}}{{E_0}} \approx {liczba(1 - e1 / e0)}", ""),
        ],
    )


def _losuj_wypor(rng):
    f0 = krok(rng, 2, 8, 0.1)
    rho_ciala = rng.randint(25, 90) / 10
    fw = round(f0 * (1 - 1 / rho_ciala), 2)
    fx = round(f0 * (1 - rng.choice([0.7, 0.75, 0.8, 0.85, 0.9, 1.1, 1.15, 1.2, 1.25]) / rho_ciala), 2)
    return {"F0": f0, "Fw": fw, "Fx": fx}


@szablon("gestosc-z-wyporu", "mechanika", "Siła wyporu i gęstość cieczy", 3, _losuj_wypor, "2024-grudzien-2-2")
def wypor(p):
    f0, fw, fx = p["F0"], p["Fw"], p["Fx"]
    rho_x = 1000 * (f0 - fx) / (f0 - fw)
    rho_c = 1000 * f0 / (f0 - fw)
    return (
        rf"Metalową bryłkę zawieszono na siłomierzu. W powietrzu siłomierz wskazał $F_0 = {dana(f0)}\,\mathrm{{N}}$, "
        rf"po całkowitym zanurzeniu bryłki w wodzie $F_w = {dana(fw)}\,\mathrm{{N}}$, a w cieczy X "
        rf"$F_X = {dana(fx)}\,\mathrm{{N}}$. Bryłka nie dotykała naczynia. Pomiń wypór powietrza. Przyjmij gęstość "
        r"wody $\rho_w = 1000\,\mathrm{kg/m^3}$."
        "\n\nOblicz gęstość $\\rho_X$ cieczy X oraz gęstość $\\rho$ metalu.",
        [(r"\rho_X", rho_x, "kg/m³"), (r"\rho", rho_c, "kg/m³")],
        [
            (
                "Równowaga sił",
                r"F_0 = mg,\quad F_w = mg - \rho_w gV,\quad F_X = mg - \rho_X gV",
                "Siłomierz wskazuje ciężar pomniejszony o siłę wyporu.",
            ),
            (
                "Gęstość cieczy",
                rf"\frac{{\rho_X}}{{\rho_w}} = \frac{{F_0-F_X}}{{F_0-F_w}} = \frac{{{dana(round(f0 - fx, 2))}}}"
                rf"{{{dana(round(f0 - fw, 2))}}} \;\Rightarrow\; \rho_X \approx {liczba(rho_x)}\,\mathrm{{kg/m^3}}",
                "Po podzieleniu stronami skracają się g oraz objętość V.",
            ),
            (
                "Gęstość metalu",
                rf"\frac{{\rho}}{{\rho_w}} = \frac{{F_0}}{{F_0-F_w}} \;\Rightarrow\; \rho \approx {liczba(rho_c)}\,\mathrm{{kg/m^3}}",
                "Siła F₀ to ciężar bryłki, a różnica w mianowniku to ciężar wody o tej samej objętości.",
            ),
        ],
    )


_BRYLY = {1: ("jednorodny walec", r"\frac{1}{2}", 0.5), 2: ("jednorodną kulę", r"\frac{2}{5}", 0.4), 3: ("cienkościenną rurę", "1", 1.0)}


def _losuj_toczenie(rng):
    return {"bryla": rng.randint(1, 3), "m": krok(rng, 0.5, 5, 0.5), "beta": rng.randrange(10, 31, 5)}


@szablon("toczenie-rownia", "bryla_sztywna", "Staczanie bez poślizgu", 4, _losuj_toczenie, "2025-maj-2-2")
def toczenie(p):
    nazwa, k_tex, k = _BRYLY[p["bryla"]]
    m, beta = p["m"], p["beta"]
    a = g * math.sin(stopnie(beta)) / (1 + k)
    T = k * m * a
    moment = "mR^2" if k == 1 else rf"{k_tex}mR^2"
    return (
        rf"Na równi nachylonej do poziomu pod kątem $\beta = {dana(beta)}^\circ$ puszczono swobodnie {nazwa} o masie "
        rf"$m = {dana(m)}\,\mathrm{{kg}}$ i promieniu $R$. Bryła stacza się bez poślizgu, a jej moment bezwładności "
        rf"względem osi symetrii obrotu wynosi $I = {moment}$. Pomiń opory ruchu inne niż tarcie statyczne. {_G_TRESC}"
        "\n\nOblicz wartość $a$ przyspieszenia środka masy bryły oraz wartość $T$ siły tarcia statycznego.",
        [("a", a, "m/s²"), ("T", T, "N")],
        [
            (
                "Druga zasada dynamiki dla ruchu postępowego i obrotowego",
                r"\begin{cases} ma = mg\sin\beta - T \\ I\varepsilon = TR \end{cases}",
                "Tarcie statyczne jest niewiadomą. Nie wolno podstawić T = μF_N, bo bryła się nie ślizga.",
            ),
            (
                "Brak poślizgu",
                rf"\varepsilon = \frac{{a}}{{R}} \;\Rightarrow\; T = \frac{{I a}}{{R^2}} = {'' if k == 1 else k_tex}ma",
                "",
            ),
            (
                "Przyspieszenie",
                rf"a = \frac{{g\sin\beta}}{{1 + {k_tex}}} = \frac{{9{{,}}81\cdot\sin {beta}^\circ}}{{{dana(1 + k)}}} "
                rf"\approx {liczba(a)}\,\mathrm{{m/s^2}}",
                "Wynik nie zależy od masy ani promienia.",
            ),
            ("Siła tarcia", rf"T = {dana(k)}\cdot {dana(m)}\cdot {liczba(a)} \approx {liczba(T)}\,\mathrm{{N}}", ""),
        ],
    )


def _losuj_bloczek(rng):
    return {"m": krok(rng, 0.2, 3, 0.1), "M": krok(rng, 0.5, 6, 0.5), "h": krok(rng, 0.5, 3, 0.1)}


@szablon("ciezarek-na-walcu", "bryla_sztywna", "Ciężarek odwijający nić z walca", 4, _losuj_bloczek, "2023-maj-3-2")
def bloczek(p):
    m, M, hh = p["m"], p["M"], p["h"]
    a = m * g / (m + M / 2)
    N = m * (g - a)
    v = math.sqrt(2 * a * hh)
    return (
        rf"Na jednorodny walec o masie $M = {dana(M)}\,\mathrm{{kg}}$, mogący obracać się bez tarcia wokół poziomej, "
        rf"nieruchomej osi symetrii, nawinięto nieważką i nierozciągliwą nić. Na końcu nici wisi ciężarek o masie "
        rf"$m = {dana(m)}\,\mathrm{{kg}}$. Układ puszczono swobodnie, a nić odwija się bez poślizgu. "
        rf"Moment bezwładności walca wynosi $I = \frac{{1}}{{2}}MR^2$. {_G_TRESC}"
        "\n\nOblicz wartość $N$ siły naciągu nici oraz wartość $v$ prędkości ciężarka po opadnięciu "
        rf"o $h = {dana(hh)}\,\mathrm{{m}}$.",
        [("N", N, "N"), ("v", v, "m/s")],
        [
            (
                "Równania ruchu",
                r"\begin{cases} ma = mg - N \\ \frac{1}{2}MR^2\cdot\frac{a}{R} = NR \end{cases}",
                "Nić się nie ślizga, więc ε = a/R.",
            ),
            (
                "Przyspieszenie",
                rf"N = \frac{{Ma}}{{2}} \;\Rightarrow\; a = \frac{{mg}}{{m + \frac{{M}}{{2}}}} \approx {liczba(a)}\,\mathrm{{m/s^2}}",
                "",
            ),
            ("Siła naciągu", rf"N = \frac{{Ma}}{{2}} \approx {liczba(N)}\,\mathrm{{N}}", "Naciąg jest mniejszy od ciężaru ciężarka."),
            (
                "Prędkość",
                rf"v = \sqrt{{2ah}} \approx {liczba(v)}\,\mathrm{{m/s}}",
                "To samo daje zasada zachowania energii: mgh = mv²/2 + Iω²/2.",
            ),
        ],
    )


def _losuj_kepler(rng):
    rp = krok(rng, 0.5, 9, 0.1)
    return {"rp": rp, "ra": round(rp + krok(rng, 1, 20, 0.1), 1)}


@szablon("kepler-elipsa", "grawitacja", "III prawo Keplera dla orbity eliptycznej", 4, _losuj_kepler, "2025-maj-5-3")
def kepler(p):
    rp, ra = p["rp"], p["ra"]
    a = (rp + ra) / 2
    T = a**1.5
    return (
        rf"Planetoida obiega Słońce po orbicie eliptycznej. Jej najmniejsza odległość od środka Słońca wynosi "
        rf"$r_P = {dana(rp)}\,\mathrm{{au}}$, a największa $r_A = {dana(ra)}\,\mathrm{{au}}$. Ziemia obiega Słońce po "
        r"orbicie w przybliżeniu kołowej o promieniu $1{,}0\,\mathrm{au}$ w czasie $1{,}0$ roku."
        "\n\nOblicz okres $T$ obiegu planetoidy (w latach) oraz iloraz $v_P/v_A$ wartości jej prędkości "
        "w punkcie najbliższym i najdalszym od Słońca.",
        [("T", T, "lat"), ("v_P/v_A", ra / rp, "")],
        [
            ("Półoś wielka", rf"a = \frac{{r_P+r_A}}{{2}} = {dana(round(a, 3))}\,\mathrm{{au}}", "W prawie Keplera występuje półoś wielka, nie odległość."),
            (
                "III prawo Keplera",
                rf"\frac{{T^2}}{{a^3}} = \frac{{(1\,\mathrm{{rok}})^2}}{{(1\,\mathrm{{au}})^3}} \;\Rightarrow\; "
                rf"T = \sqrt{{({dana(round(a, 3))})^3}} \approx {liczba(T)}\,\mathrm{{lat}}",
                "",
            ),
            (
                "Zachowanie momentu pędu",
                rf"mv_Pr_P = mv_Ar_A \;\Rightarrow\; \frac{{v_P}}{{v_A}} = \frac{{r_A}}{{r_P}} \approx {liczba(ra / rp)}",
                "W obu punktach prędkość jest prostopadła do promienia wodzącego (II prawo Keplera).",
            ),
        ],
    )


def _losuj_planeta(rng):
    return {"r": rng.randint(20, 200) * 10**7, "T": krok(rng, 1.5, 20, 0.1)}


@szablon("masa-planety", "grawitacja", "Masa planety z ruchu księżyca", 3, _losuj_planeta, "2023-czerwiec-8-3")
def planeta(p):
    r, T = p["r"], p["T"]
    Ts = T * 86400
    M = 4 * math.pi**2 * r**3 / (G * Ts**2)
    v = 2 * math.pi * r / Ts
    return (
        rf"Księżyc pewnej planety porusza się po orbicie kołowej o promieniu $r = {dana(r)}\,\mathrm{{m}}$ "
        rf"z okresem obiegu $T = {dana(T)}$ doby ziemskiej ($1$ doba $= 86\,400\,\mathrm{{s}}$). Masa księżyca jest "
        r"znikoma w porównaniu z masą planety. Przyjmij $G = 6{,}67\cdot 10^{-11}\,\mathrm{N\,m^2/kg^2}$."
        "\n\nOblicz wartość $v$ prędkości orbitalnej księżyca oraz masę $M$ planety.",
        [("v", v, "m/s"), ("M", M, "kg")],
        [
            ("Prędkość orbitalna", rf"v = \frac{{2\pi r}}{{T}} \approx {liczba(v)}\,\mathrm{{m/s}}", rf"Okres w sekundach: {dana(T).replace('{,}', ',')} · 86 400 s."),
            ("Siła grawitacji jest siłą dośrodkową", r"\frac{GMm}{r^2} = \frac{mv^2}{r} \;\Rightarrow\; M = \frac{v^2r}{G}", ""),
            ("Masa planety", rf"M = \frac{{4\pi^2r^3}}{{GT^2}} \approx {liczba(M)}\,\mathrm{{kg}}", ""),
        ],
    )


def _losuj_sprezyna(rng):
    while True:
        p = {"m": krok(rng, 0.1, 1.5, 0.05), "T": krok(rng, 0.5, 1.4, 0.05), "A": rng.randint(2, 10)}
        if (2 * math.pi / p["T"]) ** 2 * p["A"] / 100 < 0.9 * g:
            return p


@szablon("ciezarek-na-sprezynie", "drgania", "Drgania ciężarka na sprężynie", 4, _losuj_sprezyna, "2024-maj-3-3")
def sprezyna(p):
    m, T, A = p["m"], p["T"], p["A"] / 100
    k = 4 * math.pi**2 * m / T**2
    F = m * g + k * A
    v = 2 * math.pi / T * A
    return (
        rf"Ciężarek o masie $m = {dana(m)}\,\mathrm{{kg}}$ zawieszony na nieważkiej sprężynie drga w pionie ruchem "
        rf"harmonicznym o okresie $T = {dana(T)}\,\mathrm{{s}}$ i amplitudzie $A = {dana(p['A'])}\,\mathrm{{cm}}$. "
        rf"Pomiń opory ruchu. {_G_TRESC}"
        "\n\nOblicz największą wartość $v_{max}$ prędkości ciężarka oraz wartość $F$ siły sprężystości działającej "
        "na ciężarek w najniższym położeniu.",
        [("v_{max}", v, "m/s"), ("F", F, "N")],
        [
            ("Największa prędkość", rf"v_{{max}} = \omega A = \frac{{2\pi}}{{T}}A \approx {liczba(v)}\,\mathrm{{m/s}}", "Ciężarek osiąga ją w położeniu równowagi."),
            ("Współczynnik sprężystości", rf"T = 2\pi\sqrt{{\frac{{m}}{{k}}}} \;\Rightarrow\; k = \frac{{4\pi^2m}}{{T^2}} \approx {liczba(k)}\,\mathrm{{N/m}}", ""),
            (
                "Siła w najniższym położeniu",
                rf"F - mg = kA \;\Rightarrow\; F = mg + kA \approx {liczba(m * g)} + {liczba(k * A)} \approx {liczba(F)}\,\mathrm{{N}}",
                "Siła wypadkowa ma wartość kA i zwrot do położenia równowagi, czyli w górę.",
            ),
        ],
    )


def _losuj_wahadlo(rng):
    l = krok(rng, 0.4, 2, 0.05)
    gp = rng.choice([1.62, 3.71, 8.87, 9.81, 11.2])
    n = 20
    return {"l": l, "n": n, "t": round(n * 2 * math.pi * math.sqrt(l / gp), 1)}


@szablon("wahadlo-g", "drgania", "Wyznaczanie g za pomocą wahadła", 3, _losuj_wahadlo, "2023-czerwiec-4-2")
def wahadlo(p):
    l, n, t = p["l"], p["n"], p["t"]
    T = t / n
    gp = 4 * math.pi**2 * l / T**2
    return (
        rf"Na powierzchni pewnego ciała niebieskiego zmierzono czas $t = {dana(t)}\,\mathrm{{s}}$, w którym wahadło "
        rf"matematyczne o długości $l = {dana(l)}\,\mathrm{{m}}$ wykonało ${n}$ pełnych drgań o małej amplitudzie. "
        "Pomiń opory ruchu.\n\nOblicz wartość $g$ przyspieszenia grawitacyjnego w tym miejscu oraz okres $T_4$ drgań "
        "wahadła o czterokrotnie większej długości.",
        [("g", gp, "m/s²"), ("T_4", 2 * T, "s")],
        [
            ("Okres drgań", rf"T = \frac{{t}}{{n}} = \frac{{{dana(t)}}}{{{n}}} \approx {liczba(T)}\,\mathrm{{s}}", "Pomiar wielu drgań zmniejsza niepewność okresu."),
            ("Przyspieszenie", rf"T = 2\pi\sqrt{{\frac{{l}}{{g}}}} \;\Rightarrow\; g = \frac{{4\pi^2l}}{{T^2}} \approx {liczba(gp)}\,\mathrm{{m/s^2}}", ""),
            ("Dłuższe wahadło", rf"T_4 = 2\pi\sqrt{{\frac{{4l}}{{g}}}} = 2T \approx {liczba(2 * T)}\,\mathrm{{s}}", ""),
        ],
    )
