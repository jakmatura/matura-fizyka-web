"""Termodynamika."""

from . import R, dana, krok, liczba, razy, szablon

_GAZY = {3: ("jednoatomowy", r"\frac{3}{2}", r"\frac{5}{2}"), 5: ("dwuatomowy", r"\frac{5}{2}", r"\frac{7}{2}")}


def _losuj_cykl(rng):
    return {"i": rng.choice([3, 5]), "p1": rng.randint(8, 20) * 10, "V1": rng.randint(1, 6), "a": krok(rng, 1.5, 4, 0.5), "b": krok(rng, 1.5, 4, 0.5)}


@szablon("silnik-cykl", "termodynamika", "Sprawność silnika cieplnego", 4, _losuj_cykl, "2024-grudzien-5-3")
def cykl(p):
    i, p1, V1 = p["i"], p["p1"], p["V1"]
    p2, V2 = p1 * p["a"], V1 * p["b"]
    nazwa, cv, cp = _GAZY[i]
    W = (p2 - p1) * (V2 - V1)
    q_v = i / 2 * (p2 - p1) * V1
    q_p = (i / 2 + 1) * p2 * (V2 - V1)
    return (
        rf"Stała ilość gazu doskonałego ({nazwa}, $C_V = {cv}R$) jest poddawana cyklowi złożonemu z czterech przemian:"
        "\n\n"
        rf"- 1 → 2: izochoryczny wzrost ciśnienia od $p_1 = {dana(p1)}\,\mathrm{{kPa}}$ do $p_2 = {dana(p2)}\,\mathrm{{kPa}}$ "
        rf"przy objętości $V_1 = {dana(V1)}\,\mathrm{{dm^3}}$,"
        "\n"
        rf"- 2 → 3: izobaryczne rozprężanie do objętości $V_2 = {dana(V2)}\,\mathrm{{dm^3}}$,"
        "\n- 3 → 4: izochoryczny spadek ciśnienia do $p_1$,\n- 4 → 1: izobaryczne sprężanie do $V_1$."
        "\n\nOblicz pracę $W$ wykonaną przez gaz w jednym cyklu oraz sprawność $\\eta$ silnika "
        "(zapisz ją jako liczbę z przedziału od 0 do 1).",
        [("W", W, "J"), (r"\eta", W / (q_v + q_p), "")],
        [
            (
                "Praca w cyklu",
                rf"W = (p_2-p_1)(V_2-V_1) = {dana(p2 - p1)}\,\mathrm{{kPa}}\cdot {dana(V2 - V1)}\,\mathrm{{dm^3}} = {liczba(W)}\,\mathrm{{J}}",
                "Praca jest równa polu prostokąta na wykresie p(V); 1 kPa · 1 dm³ = 1 J.",
            ),
            (
                "Ciepło pobrane w przemianie 1 → 2",
                rf"Q_{{12}} = nC_V\Delta T = {cv}(p_2-p_1)V_1 \approx {liczba(q_v)}\,\mathrm{{J}}",
                "Z równania Clapeyrona: nRΔT = V₁Δp.",
            ),
            (
                "Ciepło pobrane w przemianie 2 → 3",
                rf"Q_{{23}} = nC_p\Delta T = {cp}p_2(V_2-V_1) \approx {liczba(q_p)}\,\mathrm{{J}}",
                "C_p = C_V + R, a nRΔT = p₂ΔV. W przemianach 3 → 4 i 4 → 1 gaz oddaje ciepło.",
            ),
            ("Sprawność", rf"\eta = \frac{{W}}{{Q_{{12}}+Q_{{23}}}} \approx {liczba(W / (q_v + q_p))}", ""),
        ],
    )


def _losuj_izobara(rng):
    return {"i": rng.choice([3, 5]), "n": krok(rng, 0.2, 3, 0.1), "T1": rng.randrange(280, 351, 5), "x": krok(rng, 1.2, 2.5, 0.1)}


@szablon("izobara-cieplo", "termodynamika", "Pierwsza zasada termodynamiki w przemianie izobarycznej", 4, _losuj_izobara, "2026-maj-6-3")
def izobara(p):
    i, n, T1, x = p["i"], p["n"], p["T1"], p["x"]
    nazwa, cv, cp = _GAZY[i]
    dT = T1 * (x - 1)
    W = n * R * dT
    dU = i / 2 * W
    return (
        rf"Próbka $n = {dana(n)}\,\mathrm{{mol}}$ gazu doskonałego ({nazwa}, $C_V = {cv}R$) o temperaturze początkowej "
        rf"$T_1 = {dana(T1)}\,\mathrm{{K}}$ rozpręża się izobarycznie, aż jej objętość wzrośnie {razy(x)}. "
        r"Przyjmij $R = 8{,}31\,\mathrm{J/(mol\,K)}$."
        "\n\nOblicz ciepło $Q$ pobrane przez gaz oraz zmianę $\\Delta U$ jego energii wewnętrznej.",
        [("Q", W + dU, "J"), (r"\Delta U", dU, "J")],
        [
            (
                "Przyrost temperatury",
                rf"\frac{{V_1}}{{T_1}} = \frac{{V_2}}{{T_2}} \;\Rightarrow\; \Delta T = ({dana(x)} - 1)T_1 \approx {liczba(dT)}\,\mathrm{{K}}",
                "Przy stałym ciśnieniu objętość jest proporcjonalna do temperatury bezwzględnej.",
            ),
            ("Zmiana energii wewnętrznej", rf"\Delta U = nC_V\Delta T = {cv}nR\Delta T \approx {liczba(dU)}\,\mathrm{{J}}", ""),
            ("Praca gazu", rf"W = p\Delta V = nR\Delta T \approx {liczba(W)}\,\mathrm{{J}}", ""),
            ("Ciepło", rf"Q = \Delta U + W = {cp}nR\Delta T \approx {liczba(W + dU)}\,\mathrm{{J}}", "Pierwsza zasada termodynamiki."),
        ],
    )


def _losuj_gestosc(rng):
    return {"M": rng.choice([4, 20, 28, 29, 32, 40, 44]), "p": rng.randint(90, 300), "t": rng.randrange(-20, 101, 5), "V": rng.randint(2, 50)}


@szablon("gestosc-gazu", "termodynamika", "Równanie Clapeyrona i gęstość gazu", 3, _losuj_gestosc, "2023-czerwiec-6-3")
def gestosc(p):
    M, cis, t, V = p["M"], p["p"], p["t"], p["V"]
    T = t + 273
    rho = cis * 1e3 * M * 1e-3 / (R * T)
    return (
        rf"W zbiorniku o objętości $V = {dana(V)}\,\mathrm{{dm^3}}$ znajduje się gaz o masie molowej "
        rf"$M = {dana(M)}\,\mathrm{{g/mol}}$. Ciśnienie gazu wynosi $p = {dana(cis)}\,\mathrm{{kPa}}$, a temperatura "
        rf"$t = {dana(t)}^\circ\mathrm{{C}}$. Traktuj gaz jako doskonały. "
        r"Przyjmij $R = 8{,}31\,\mathrm{J/(mol\,K)}$ oraz $0^\circ\mathrm{C} = 273\,\mathrm{K}$."
        "\n\nOblicz gęstość $\\rho$ gazu oraz jego masę $m$.",
        [(r"\rho", rho, "kg/m³"), ("m", rho * V, "g")],
        [
            ("Równanie Clapeyrona", r"pV = \frac{m}{M}RT \;\Rightarrow\; \rho = \frac{m}{V} = \frac{pM}{RT}", ""),
            (
                "Gęstość",
                rf"\rho = \frac{{{dana(cis)}\cdot 10^3\cdot {dana(M)}\cdot 10^{{-3}}}}{{8{{,}}31\cdot {T}}} \approx {liczba(rho)}\,\mathrm{{kg/m^3}}",
                "Temperaturę podstawiamy w kelwinach, a masę molową w kg/mol.",
            ),
            ("Masa", rf"m = \rho V \approx {liczba(rho * V)}\,\mathrm{{g}}", "1 kg/m³ = 1 g/dm³."),
        ],
    )
