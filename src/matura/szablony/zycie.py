"""Zadania w stylu maturalnym o sytuacjach z życia, każde z animacją w rozwiązaniu."""

import math

from . import G, c, dana, e, g, h, k_e, krok, liczba, stopnie, szablon


def _losuj_hustawka(rng):
    return {"l": krok(rng, 1.8, 3, 0.1), "alfa": rng.randrange(25, 51, 5), "m": rng.randint(25, 60)}


@szablon("hustawka", "drgania", "Huśtawka", 6, _losuj_hustawka, zycie=True)
def hustawka(p):
    l, alfa, m = p["l"], p["alfa"], p["m"]
    T = 2 * math.pi * math.sqrt(l / g)
    cos = math.cos(stopnie(alfa))
    h = l * (1 - cos)
    v = math.sqrt(2 * g * h)
    F = m * g + m * v**2 / l
    return (
        rf"Dziewczynka o masie $m = {dana(m)}\,\mathrm{{kg}}$ siedzi na huśtawce zawieszonej na linach. "
        rf"Odległość środka masy dziewczynki od osi obrotu huśtawki jest równa $l = {dana(l)}\,\mathrm{{m}}$."
        "\n\nW zadaniu przyjmij, że:\n"
        "- huśtawkę z dziewczynką można traktować jak wahadło matematyczne o długości równej odległości "
        "środka masy dziewczynki od osi obrotu\n"
        "- masę lin i siedziska oraz opory ruchu można pominąć\n"
        r"- $g = 9{,}81\,\mathrm{m/s^2}$."
        "\n\n**Zadanie 1.1. (0–2)**\n\n"
        "Huśtawka wykonuje drgania o małej amplitudzie. Oblicz okres $T$ tych drgań. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–3)**\n\n"
        rf"Huśtawkę odchylono tak, że napięte liny tworzyły z pionem kąt $\alpha = {dana(alfa)}^\circ$, "
        "i puszczono bez prędkości początkowej. Oblicz wartość $v$ prędkości środka masy dziewczynki w najniższym położeniu "
        "oraz wartość $F$ siły, którą liny działają wtedy łącznie na siedzisko z dziewczynką. Zapisz obliczenia."
        "\n\n**Zadanie 1.3. (0–1)**\n\n"
        "Dziewczynka wstała i huśtała się dalej na stojąco, z małą amplitudą. "
        "Dokończ zdanie. Zaznacz odpowiedź A, B albo C i jej uzasadnienie 1., 2. albo 3.",
        [("T", T, "s"), ("v", v, "m/s"), ("F", F, "N")],
        [
            (
                "Zadanie 1.1. Okres drgań",
                rf"T = 2\pi\sqrt{{\frac{{l}}{{g}}}} = 2\pi\sqrt{{\frac{{{dana(l)}}}{{9{{,}}81}}}} \approx {liczba(T)}\,\mathrm{{s}}",
                "Okres zależy od odległości $l$, ale nie zależy od masy dziewczynki.",
            ),
            (
                "Zadanie 1.2. Prędkość w najniższym położeniu",
                rf"\begin{{gathered}} mgl(1 - \cos\alpha) = \frac{{mv^2}}{{2}} \\ v = \sqrt{{2gl(1 - \cos\alpha)}} = "
                rf"\sqrt{{2\cdot 9{{,}}81\cdot {dana(l)}\cdot(1 - \cos {alfa}^\circ)}} \approx {liczba(v)}\,\mathrm{{m/s}} \end{{gathered}}",
                rf"Środek masy obniża się o $h = l(1 - \cos\alpha) \approx {liczba(h)}\,\mathrm{{m}}$, "
                "a energia potencjalna zamienia się w kinetyczną.",
            ),
            (
                "Zadanie 1.2. Siła, którą działają liny",
                rf"\begin{{gathered}} F - mg = \frac{{mv^2}}{{l}} \\ F = mg + \frac{{mv^2}}{{l}} = "
                rf"{dana(m)}\cdot 9{{,}}81 + \frac{{{dana(m)}\cdot ({liczba(v)})^2}}{{{dana(l)}}} \approx {liczba(F)}\,\mathrm{{N}} \end{{gathered}}",
                "W najniższym położeniu dziewczynka porusza się po łuku okręgu, więc siła wypadkowa jest skierowana w górę, do osi obrotu. "
                f"Dlatego liny działają siłą ${liczba(F / (m * g))}$ raza większą od ciężaru.",
            ),
            (
                "Zadanie 1.3. Huśtanie na stojąco",
                r"T = 2\pi\sqrt{\frac{l}{g}},\quad l\ \text{maleje} \;\Rightarrow\; T\ \text{maleje}",
                "Gdy dziewczynka wstaje, jej środek masy przesuwa się w górę, bliżej osi obrotu. Poprawna odpowiedź: B2.",
            ),
        ],
        {
            "wybory": [
                {
                    "nazwa": "Zadanie 1.3.",
                    "pytania": [
                        {"tekst": "Okres drgań huśtawki", "opcje": ["A. się zwiększył,", "B. się zmniejszył,", "C. się nie zmienił,"]},
                        {
                            "tekst": "ponieważ",
                            "opcje": [
                                "1. masa dziewczynki się nie zmieniła.",
                                "2. odległość środka masy dziewczynki od osi obrotu się zmniejszyła.",
                                "3. odległość środka masy dziewczynki od osi obrotu się zwiększyła.",
                            ],
                        },
                    ],
                    "poprawne": [1, 1],
                }
            ],
            "zasady": [
                "**Zadanie 1.1.** 2 pkt: poprawna metoda oraz poprawny wynik z jednostką. "
                "1 pkt: zapisanie wzoru na okres drgań wahadła matematycznego z odległością $l$ jako długością wahadła.",
                "**Zadanie 1.2.** 3 pkt: poprawna metoda oraz poprawne wartości $v$ i $F$ z jednostkami. "
                r"2 pkt: zastosowanie zasady zachowania energii z $h = l(1 - \cos\alpha)$ oraz związku $F - mg = \frac{mv^2}{l}$. "
                "1 pkt: poprawne zastosowanie jednej z tych zależności.",
                "**Zadanie 1.3.** 1 pkt: odpowiedź B2.",
            ],
            "animacja": {"nazwa": "hustawka", "dane": {"l": l, "alfa": alfa, "m": m}},
        },
    )


def _losuj_skrzynia(rng):
    while True:
        p = {"mu": krok(rng, 0.2, 0.45, 0.05), "alfa": rng.randint(18, 35), "m": rng.randint(20, 80), "s": krok(rng, 2, 3.5, 0.1)}
        if math.tan(stopnie(p["alfa"])) > 1.25 * p["mu"]:
            return p


@szablon("skrzynia-na-pochylni", "mechanika", "Skrzynia na pochylni", 6, _losuj_skrzynia, zycie=True)
def skrzynia(p):
    mu, alfa, m, s = p["mu"], p["alfa"], p["m"], p["s"]
    alfa0 = math.degrees(math.atan(mu))
    a = g * (math.sin(stopnie(alfa)) - mu * math.cos(stopnie(alfa)))
    v = math.sqrt(2 * a * s)
    return (
        "Do rozładunku samochodu dostawczego używa się prostej pochylni, której górny koniec można podnosić. "
        rf"Na pochylni stoi skrzynia o masie $m = {dana(m)}\,\mathrm{{kg}}$. "
        rf"Współczynnik tarcia między skrzynią a pochylnią jest równy $\mu = {dana(mu)}$."
        "\n\nW zadaniu przyjmij, że:\n"
        "- współczynniki tarcia statycznego i kinetycznego są sobie równe\n"
        "- skrzynia się nie przewraca, a opór powietrza można pominąć\n"
        r"- $g = 9{,}81\,\mathrm{m/s^2}$."
        "\n\n**Zadanie 1.1. (0–2)**\n\n"
        r"Górny koniec pochylni powoli podnoszono, zaczynając od położenia poziomego. Oblicz kąt $\alpha_0$ nachylenia pochylni "
        "do poziomu, po którego przekroczeniu skrzynia zaczęła się zsuwać. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–3)**\n\n"
        rf"Pochylnię ustawiono pod kątem $\alpha = {dana(alfa)}^\circ$ do poziomu. Skrzynię puszczono bez prędkości początkowej "
        rf"i zsunęła się ona po pochylni na odległość $s = {dana(s)}\,\mathrm{{m}}$. "
        "Oblicz wartość $a$ przyspieszenia skrzyni oraz wartość $v$ jej prędkości po przebyciu tej drogi. Zapisz obliczenia."
        "\n\n**Zadanie 1.3. (0–1)**\n\n"
        "Skrzynię zastąpiono cięższą, wykonaną z takiego samego materiału. "
        "Dokończ zdanie. Zaznacz odpowiedź A, B albo C i jej uzasadnienie 1., 2. albo 3.",
        [(r"\alpha_0", alfa0, "°"), ("a", a, "m/s²"), ("v", v, "m/s")],
        [
            (
                "Zadanie 1.1. Kąt graniczny",
                rf"\begin{{gathered}} mg\sin\alpha_0 = \mu mg\cos\alpha_0 \\ \mathrm{{tg}}\,\alpha_0 = \mu = {dana(mu)} "
                rf"\;\Rightarrow\; \alpha_0 \approx {liczba(alfa0)}^\circ \end{{gathered}}",
                "Skrzynia stoi, dopóki tarcie statyczne równoważy składową ciężaru wzdłuż pochylni. "
                "Przy kącie granicznym tarcie osiąga największą możliwą wartość.",
            ),
            (
                "Zadanie 1.2. Przyspieszenie",
                rf"\begin{{gathered}} ma = mg\sin\alpha - \mu mg\cos\alpha \\ a = g(\sin\alpha - \mu\cos\alpha) = "
                rf"9{{,}}81\cdot(\sin {alfa}^\circ - {dana(mu)}\cdot\cos {alfa}^\circ) \approx {liczba(a)}\,\mathrm{{m/s^2}} \end{{gathered}}",
                r"Siła nacisku jest równa $mg\cos\alpha$, więc siła tarcia ma wartość $\mu mg\cos\alpha$.",
            ),
            (
                "Zadanie 1.2. Prędkość",
                rf"v = \sqrt{{2as}} = \sqrt{{2\cdot {liczba(a)}\cdot {dana(s)}}} \approx {liczba(v)}\,\mathrm{{m/s}}",
                "Ruch jest jednostajnie przyspieszony, bez prędkości początkowej.",
            ),
            (
                "Zadanie 1.3. Cięższa skrzynia",
                r"mg\sin\alpha_0 = \mu mg\cos\alpha_0 \;\Rightarrow\; \mathrm{tg}\,\alpha_0 = \mu",
                "Masa się skraca. Cięższą skrzynię mocniej ciągnie w dół, ale tarcie może być większe tyle samo razy. Poprawna odpowiedź: C3.",
            ),
        ],
        {
            "wybory": [
                {
                    "nazwa": "Zadanie 1.3.",
                    "pytania": [
                        {"tekst": "Kąt, przy którym skrzynia zaczyna się zsuwać,", "opcje": ["A. się zwiększył,", "B. się zmniejszył,", "C. się nie zmienił,"]},
                        {
                            "tekst": "ponieważ",
                            "opcje": [
                                "1. zwiększyła się tylko składowa ciężaru wzdłuż pochylni.",
                                "2. zwiększyła się tylko największa wartość siły tarcia.",
                                "3. obie te siły zwiększyły się tyle samo razy.",
                            ],
                        },
                    ],
                    "poprawne": [2, 2],
                }
            ],
            "zasady": [
                r"**Zadanie 1.1.** 2 pkt: poprawna metoda oraz poprawny wynik. 1 pkt: zapisanie warunku $mg\sin\alpha_0 = \mu mg\cos\alpha_0$.",
                "**Zadanie 1.2.** 3 pkt: poprawna metoda oraz poprawne wartości $a$ i $v$ z jednostkami. "
                r"2 pkt: poprawne wyznaczenie przyspieszenia albo zapisanie równania $ma = mg\sin\alpha - \mu mg\cos\alpha$ i związku $v = \sqrt{2as}$. "
                r"1 pkt: zapisanie równania $ma = mg\sin\alpha - \mu mg\cos\alpha$ albo związku $v = \sqrt{2as}$.",
                "**Zadanie 1.3.** 1 pkt: odpowiedź C3.",
            ],
            "animacja": {"nazwa": "pochylnia", "dane": {"mu": mu, "alfa": alfa, "m": m, "s": s}},
        },
    )


def _losuj_sciemniacz(rng):
    return {"E": rng.choice([4.5, 6, 9, 12]), "r": krok(rng, 1, 3, 0.1), "RZ": rng.randint(4, 12), "R": rng.randint(3, 15)}


@szablon("sciemniacz", "prad_elektryczny", "Lampka ze ściemniaczem", 6, _losuj_sciemniacz, zycie=True)
def sciemniacz(p):
    E, r, RZ, R = p["E"], p["r"], p["RZ"], p["R"]
    Rmax = 20
    I = E / (R + RZ + r)
    U = E - I * r
    P = I**2 * RZ
    return (
        "Jasność lampki turystycznej reguluje się opornikiem suwakowym, połączonym szeregowo z żarówką. "
        rf"Lampkę zasila bateria o sile elektromotorycznej $\mathcal{{E}} = {dana(E)}\,\mathrm{{V}}$ i oporze wewnętrznym "
        rf"$r = {dana(r)}\,\mathrm{{\Omega}}$. Opór żarówki jest równy $R_\text{{ż}} = {dana(RZ)}\,\mathrm{{\Omega}}$. "
        "Do obwodu włączono amperomierz i woltomierz, tak jak na schemacie."
        "\n\n[rysunek]\n\n"
        "W zadaniu przyjmij, że:\n"
        "- opór żarówki nie zależy od natężenia prądu\n"
        "- mierniki są idealne, a opór przewodów można pominąć."
        "\n\n**Zadanie 1.1. (0–3)**\n\n"
        rf"Suwak ustawiono tak, że opór włączonej części opornika był równy $R = {dana(R)}\,\mathrm{{\Omega}}$. "
        "Oblicz natężenie $I$ prądu wskazywane przez amperomierz oraz napięcie $U$ wskazywane przez woltomierz. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–2)**\n\n"
        "Oblicz moc $P$ wydzielaną w żarówce przy tym położeniu suwaka. Zapisz obliczenia."
        "\n\n**Zadanie 1.3. (0–1)**\n\n"
        "Suwak przesunięto tak, że żarówka zaczęła świecić jaśniej. "
        "Dokończ zdanie. Zaznacz odpowiedź A, B albo C i jej uzasadnienie 1., 2. albo 3.",
        [("I", I, "A"), ("U", U, "V"), ("P", P, "W")],
        [
            (
                "Zadanie 1.1. Natężenie prądu",
                rf"I = \frac{{\mathcal{{E}}}}{{R + R_\text{{ż}} + r}} = \frac{{{dana(E)}}}{{{dana(R)} + {dana(RZ)} + {dana(r)}}} \approx {liczba(I)}\,\mathrm{{A}}",
                "Opornik, żarówka i opór wewnętrzny baterii są połączone szeregowo, więc ich opory się dodają.",
            ),
            (
                "Zadanie 1.1. Napięcie na baterii",
                rf"U = \mathcal{{E}} - Ir = {dana(E)} - {liczba(I)}\cdot {dana(r)} \approx {liczba(U)}\,\mathrm{{V}}",
                "Woltomierz pokazuje napięcie między biegunami baterii, mniejsze od SEM o spadek napięcia na oporze wewnętrznym.",
            ),
            (
                "Zadanie 1.2. Moc żarówki",
                rf"P = I^2R_\text{{ż}} = ({liczba(I)})^2\cdot {dana(RZ)} \approx {liczba(P)}\,\mathrm{{W}}",
                "",
            ),
            (
                "Zadanie 1.3. Jaśniejsze światło",
                r"P = I^2R_\text{ż}\ \text{rośnie} \;\Rightarrow\; I\ \text{rośnie} \;\Rightarrow\; U = \mathcal{E} - Ir\ \text{maleje}",
                "Żarówka świeci jaśniej, więc płynie przez nią większy prąd. Ten sam prąd płynie przez baterię i zwiększa spadek napięcia "
                "na jej oporze wewnętrznym. Poprawna odpowiedź: B1.",
            ),
        ],
        {
            "wybory": [
                {
                    "nazwa": "Zadanie 1.3.",
                    "pytania": [
                        {"tekst": "Napięcie wskazywane przez woltomierz", "opcje": ["A. się zwiększyło,", "B. się zmniejszyło,", "C. się nie zmieniło,"]},
                        {
                            "tekst": "ponieważ",
                            "opcje": [
                                "1. spadek napięcia na oporze wewnętrznym baterii się zwiększył.",
                                "2. spadek napięcia na oporze wewnętrznym baterii się zmniejszył.",
                                "3. siła elektromotoryczna baterii się nie zmieniła.",
                            ],
                        },
                    ],
                    "poprawne": [1, 0],
                }
            ],
            "zasady": [
                "**Zadanie 1.1.** 3 pkt: poprawna metoda oraz poprawne wartości $I$ i $U$ z jednostkami. "
                "2 pkt: poprawne wyznaczenie natężenia prądu albo zapisanie obu potrzebnych zależności. "
                r"1 pkt: zapisanie związku $\mathcal{E} = I(R + R_\text{ż} + r)$ albo $U = \mathcal{E} - Ir$.",
                r"**Zadanie 1.2.** 2 pkt: poprawna metoda oraz poprawny wynik z jednostką. 1 pkt: zapisanie związku $P = I^2R_\text{ż}$ lub równoważnego.",
                "**Zadanie 1.3.** 1 pkt: odpowiedź B1.",
            ],
            "rysunek": "sciemniacz.svg",
            "animacja": {"nazwa": "sciemniacz", "dane": {"E": E, "r": r, "RZ": RZ, "R": R, "Rmax": Rmax}},
        },
    )


def _losuj_telefon(rng):
    while True:
        p = {"mu": krok(rng, 0.3, 0.6, 0.05), "v0": rng.randrange(50, 91, 10), "a1": krok(rng, 5, 9, 0.5), "x": krok(rng, 0.2, 0.4, 0.05)}
        nadwyzka = p["a1"] - p["mu"] * g
        # telefon ma dojechać do szyby, zanim samochód się zatrzyma
        if nadwyzka > 1 and math.sqrt(2 * p["x"] / nadwyzka) < 0.8 * p["v0"] / 3.6 / p["a1"]:
            return p


@szablon("telefon-na-desce", "mechanika", "Telefon na desce rozdzielczej", 6, _losuj_telefon, zycie=True)
def telefon(p):
    mu, v0, a1, x = p["mu"], p["v0"], p["a1"], p["x"]
    v = v0 / 3.6
    am = mu * g
    d = v**2 / (2 * am)
    u = math.sqrt(2 * (a1 - am) * x)
    return (
        rf"Samochód jedzie po prostej, poziomej drodze z prędkością o wartości $v_0 = {dana(v0)}\,\mathrm{{km/h}}$. "
        "Na poziomej desce rozdzielczej leży telefon. "
        rf"Współczynnik tarcia między telefonem a deską jest równy $\mu = {dana(mu)}$."
        "\n\nW zadaniu przyjmij, że:\n"
        "- współczynniki tarcia statycznego i kinetycznego są sobie równe\n"
        "- samochód hamuje ze stałym opóźnieniem, a opór powietrza działający na telefon można pominąć\n"
        r"- $g = 9{,}81\,\mathrm{m/s^2}$."
        "\n\n**Zadanie 1.1. (0–1)**\n\n"
        "Oblicz największą wartość $a_m$ opóźnienia samochodu, przy której telefon nie ślizga się po desce. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–2)**\n\n"
        "Oblicz najkrótszą drogę $d$, na której samochód może się zatrzymać tak, aby telefon nie ślizgał się po desce. Zapisz obliczenia."
        "\n\n**Zadanie 1.3. (0–2)**\n\n"
        rf"Podczas innego hamowania z tej samej prędkości opóźnienie samochodu miało wartość $a_1 = {dana(a1)}\,\mathrm{{m/s^2}}$. "
        rf"Telefon zaczął się ślizgać i po przebyciu względem deski odległości $x = {dana(x)}\,\mathrm{{m}}$ uderzył w szybę, "
        "zanim samochód się zatrzymał. Oblicz wartość $u$ prędkości telefonu względem samochodu tuż przed uderzeniem. Zapisz obliczenia."
        "\n\n**Zadanie 1.4. (0–1)**\n\n"
        "Rozważ ruch telefonu z zadania 1.3. względem jezdni, od początku hamowania do uderzenia w szybę. "
        "Dokończ zdanie. Zaznacz odpowiedź A, B albo C i jej uzasadnienie 1., 2. albo 3.",
        [("a_m", am, "m/s²"), ("d", d, "m"), ("u", u, "m/s")],
        [
            (
                "Zadanie 1.1. Największe opóźnienie",
                rf"ma_m = \mu mg \;\Rightarrow\; a_m = \mu g = {dana(mu)}\cdot 9{{,}}81 \approx {liczba(am)}\,\mathrm{{m/s^2}}",
                "Telefon zwalnia razem z samochodem tylko dzięki sile tarcia, a ta nie może być większa niż $\\mu mg$.",
            ),
            (
                "Zadanie 1.2. Najkrótsza droga hamowania",
                rf"\begin{{gathered}} v_0 = \frac{{{dana(v0)}}}{{3{{,}}6}}\,\mathrm{{m/s}} \approx {liczba(v)}\,\mathrm{{m/s}} \\ "
                rf"d = \frac{{v_0^2}}{{2a_m}} = \frac{{({liczba(v)})^2}}{{2\cdot {liczba(am)}}} \approx {liczba(d)}\,\mathrm{{m}} \end{{gathered}}",
                "Droga jest najkrótsza, gdy opóźnienie jest największe z dozwolonych.",
            ),
            (
                "Zadanie 1.3. Uderzenie w szybę",
                rf"\begin{{gathered}} a_w = a_1 - \mu g = {dana(a1)} - {liczba(am)} \approx {liczba(a1 - am)}\,\mathrm{{m/s^2}} \\ "
                rf"u = \sqrt{{2a_wx}} = \sqrt{{2\cdot {liczba(a1 - am)}\cdot {dana(x)}}} \approx {liczba(u)}\,\mathrm{{m/s}} \end{{gathered}}",
                r"Samochód zwalnia z opóźnieniem $a_1$, a ślizgający się telefon tylko z opóźnieniem $\mu g$. "
                "Względem samochodu telefon porusza się więc do przodu z przyspieszeniem równym różnicy tych wartości.",
            ),
            (
                "Zadanie 1.4. Ruch względem jezdni",
                r"a_\text{telefonu} = \mu g,\quad \text{zwrot przeciwny do prędkości}",
                "Nic nie popycha telefonu do przodu. Tarcie go hamuje, tylko słabiej, niż hamulce hamują samochód. Poprawna odpowiedź: B1.",
            ),
        ],
        {
            "wybory": [
                {
                    "nazwa": "Zadanie 1.4.",
                    "pytania": [
                        {"tekst": "Wartość prędkości telefonu względem jezdni", "opcje": ["A. rosła,", "B. malała,", "C. się nie zmieniała,"]},
                        {
                            "tekst": "ponieważ siła tarcia działająca na telefon",
                            "opcje": [
                                "1. miała zwrot przeciwny do zwrotu prędkości samochodu.",
                                "2. miała zwrot zgodny ze zwrotem prędkości samochodu.",
                                "3. była równa zeru.",
                            ],
                        },
                    ],
                    "poprawne": [1, 0],
                }
            ],
            "zasady": [
                "**Zadanie 1.1.** 1 pkt: poprawna metoda oraz poprawny wynik z jednostką.",
                r"**Zadanie 1.2.** 2 pkt: poprawna metoda oraz poprawny wynik z jednostką. 1 pkt: zapisanie związku $d = \frac{v_0^2}{2a_m}$ lub równoważnego.",
                r"**Zadanie 1.3.** 2 pkt: poprawna metoda oraz poprawny wynik z jednostką. 1 pkt: zapisanie, że względem samochodu telefon ma przyspieszenie $a_1 - \mu g$.",
                "**Zadanie 1.4.** 1 pkt: odpowiedź B1.",
            ],
            "animacja": {"nazwa": "telefon", "dane": {"mu": mu, "v0": v0, "a": a1, "x": x}},
        },
    )


_KOSZ = 3.05


def _losuj_kosz(rng):
    return {"d": krok(rng, 4, 6.5, 0.1), "h0": krok(rng, 1.9, 2.4, 0.05), "alfa": rng.randint(46, 60)}


@szablon("rzut-do-kosza", "mechanika", "Rzut do kosza", 6, _losuj_kosz, zycie=True)
def kosz(p):
    d, h0, alfa = p["d"], p["h0"], p["alfa"]
    sin, cos = math.sin(stopnie(alfa)), math.cos(stopnie(alfa))
    spadek = d * sin / cos - (_KOSZ - h0)
    v0 = math.sqrt(g * d**2 / (2 * spadek)) / cos
    vy = v0 * sin
    H = h0 + vy**2 / (2 * g)
    return (
        rf"Koszykarz rzuca piłkę do kosza. W chwili wyrzutu środek piłki jest na wysokości $h_0 = {dana(h0)}\,\mathrm{{m}}$ "
        rf"nad podłogą, a prędkość piłki jest skierowana pod kątem $\alpha = {dana(alfa)}^\circ$ w górę względem poziomu. "
        rf"Obręcz kosza znajduje się na wysokości $h = {dana(_KOSZ)}\,\mathrm{{m}}$, a jej środek jest odległy w poziomie "
        rf"o $d = {dana(d)}\,\mathrm{{m}}$ od środka piłki w chwili wyrzutu."
        "\n\nW zadaniu przyjmij, że:\n"
        "- opór powietrza i obrót piłki można pominąć\n"
        r"- $g = 9{,}81\,\mathrm{m/s^2}$."
        "\n\n**Zadanie 1.1. (0–3)**\n\n"
        "Oblicz wartość $v_0$ prędkości początkowej, przy której środek piłki przejdzie przez środek obręczy. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–2)**\n\n"
        "Oblicz największą wysokość $H$ nad podłogą, na jaką wzniesie się środek piłki. Zapisz obliczenia."
        "\n\n**Zadanie 1.3. (0–1)**\n\n"
        "Dokończ zdanie. Zaznacz odpowiedź A, B albo C i jej uzasadnienie 1., 2. albo 3.",
        [("v_0", v0, "m/s"), ("H", H, "m")],
        [
            (
                "Zadanie 1.1. Równania ruchu",
                r"\begin{gathered} d = v_0t\cos\alpha,\qquad h = h_0 + v_0t\sin\alpha - \frac{gt^2}{2} \\ "
                r"t = \frac{d}{v_0\cos\alpha} \;\Rightarrow\; h - h_0 = d\,\mathrm{tg}\,\alpha - \frac{gd^2}{2v_0^2\cos^2\alpha} \end{gathered}",
                "W poziomie ruch jest jednostajny, a w pionie jednostajnie zmienny. Czas lotu do obręczy jest w obu kierunkach ten sam.",
            ),
            (
                "Zadanie 1.1. Prędkość początkowa",
                rf"\begin{{gathered}} v_0 = \frac{{d}}{{\cos\alpha}}\sqrt{{\frac{{g}}{{2(d\,\mathrm{{tg}}\,\alpha - (h - h_0))}}}} \\ "
                rf"v_0 = \frac{{{dana(d)}}}{{\cos {alfa}^\circ}}\sqrt{{\frac{{9{{,}}81}}{{2({dana(d)}\cdot\mathrm{{tg}}\,{alfa}^\circ - {dana(round(_KOSZ - h0, 2))})}}}} "
                rf"\approx {liczba(v0)}\,\mathrm{{m/s}} \end{{gathered}}",
                "",
            ),
            (
                "Zadanie 1.2. Największa wysokość",
                rf"H = h_0 + \frac{{(v_0\sin\alpha)^2}}{{2g}} = {dana(h0)} + \frac{{({liczba(v0)}\cdot\sin {alfa}^\circ)^2}}{{2\cdot 9{{,}}81}} \approx {liczba(H)}\,\mathrm{{m}}",
                "W najwyższym punkcie toru składowa pionowa prędkości jest równa zeru.",
            ),
            (
                "Zadanie 1.3. Najwyższy punkt toru",
                rf"v_y = 0,\quad v = v_x = v_0\cos\alpha \approx {liczba(v0 * cos)}\,\mathrm{{m/s}}",
                "Składowa pozioma prędkości nie zmienia się w czasie lotu, więc w najwyższym punkcie piłka nadal się porusza, ale najwolniej. "
                "Poprawna odpowiedź: B2.",
            ),
        ],
        {
            "wybory": [
                {
                    "nazwa": "Zadanie 1.3.",
                    "pytania": [
                        {
                            "tekst": "W najwyższym punkcie toru wartość prędkości piłki jest",
                            "opcje": ["A. równa zeru,", "B. najmniejsza w czasie lotu, ale różna od zera,", "C. taka sama jak w chwili wyrzutu,"],
                        },
                        {
                            "tekst": "ponieważ w tym punkcie",
                            "opcje": [
                                "1. obie składowe prędkości, pozioma i pionowa, są równe zeru.",
                                "2. tylko składowa pionowa prędkości jest równa zeru.",
                                "3. przyspieszenie piłki jest równe zeru.",
                            ],
                        },
                    ],
                    "poprawne": [1, 1],
                }
            ],
            "zasady": [
                "**Zadanie 1.1.** 3 pkt: poprawna metoda oraz poprawny wynik z jednostką. "
                "2 pkt: wyeliminowanie czasu i zapisanie równania, w którym jedyną niewiadomą jest $v_0$. "
                "1 pkt: zapisanie równań ruchu piłki w poziomie i w pionie.",
                r"**Zadanie 1.2.** 2 pkt: poprawna metoda oraz poprawny wynik z jednostką. 1 pkt: zapisanie związku $H = h_0 + \frac{(v_0\sin\alpha)^2}{2g}$ lub równoważnego.",
                "**Zadanie 1.3.** 1 pkt: odpowiedź B2.",
            ],
            "animacja": {"nazwa": "kosz", "dane": {"alfa": alfa, "v0": v0, "h0": h0, "d": d}},
        },
    )


def _losuj_butelka(rng):
    return {"t1": rng.randint(2, 8), "t2": rng.randint(20, 32), "p1": rng.randrange(980, 1031, 5), "d": krok(rng, 2.6, 4, 0.1), "V": rng.choice([0.5, 0.75, 1, 1.5])}


@szablon("butelka-z-lodowki", "termodynamika", "Butelka wyjęta z lodówki", 6, _losuj_butelka, zycie=True)
def butelka(p):
    t1, t2, p1, d, V = p["t1"], p["t2"], p["p1"], p["d"], p["V"]
    T1, T2 = 273 + t1, 273 + t2
    p2 = p1 * T2 / T1
    S = math.pi * (d / 100) ** 2 / 4
    F = (p2 - p1) * 100 * S
    return (
        rf"Otwartą, pustą szklaną butelkę o objętości $V = {dana(V)}\,\mathrm{{l}}$ schłodzono w lodówce do temperatury $t_1 = {dana(t1)}\,^\circ\mathrm{{C}}$, "
        rf"a następnie szczelnie zakręcono i postawiono na stole. Po pewnym czasie powietrze w butelce ogrzało się do temperatury "
        rf"$t_2 = {dana(t2)}\,^\circ\mathrm{{C}}$. Ciśnienie atmosferyczne w lodówce i w pokoju było takie samo i równe $p_1 = {dana(p1)}\,\mathrm{{hPa}}$. "
        rf"Nakrętka zamyka otwór w kształcie koła o średnicy $d = {dana(d)}\,\mathrm{{cm}}$."
        "\n\nW zadaniu przyjmij, że:\n"
        "- powietrze jest gazem doskonałym\n"
        "- objętość butelki się nie zmienia."
        "\n\n**Zadanie 1.1. (0–2)**\n\n"
        "Oblicz ciśnienie $p_2$ powietrza w butelce po ogrzaniu. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–3)**\n\n"
        "Oblicz wartość $F$ wypadkowej sił, którymi powietrze w butelce i powietrze atmosferyczne działają na nakrętkę po ogrzaniu. Zapisz obliczenia."
        "\n\n**Zadanie 1.3. (0–1)**\n\n"
        "Doświadczenie powtórzono z butelką o większej objętości i takim samym otworze, przy tych samych temperaturach i tym samym ciśnieniu atmosferycznym. "
        "Dokończ zdanie. Zaznacz odpowiedź A, B albo C i jej uzasadnienie 1., 2. albo 3.",
        [("p_2", p2, "hPa"), ("F", F, "N")],
        [
            (
                "Zadanie 1.1. Przemiana izochoryczna",
                rf"\begin{{gathered}} T_1 = {T1}\,\mathrm{{K}},\quad T_2 = {T2}\,\mathrm{{K}} \\ \frac{{p_1}}{{T_1}} = \frac{{p_2}}{{T_2}} \;\Rightarrow\; "
                rf"p_2 = p_1\frac{{T_2}}{{T_1}} = {dana(p1)}\cdot\frac{{{T2}}}{{{T1}}} \approx {liczba(p2, 4)}\,\mathrm{{hPa}} \end{{gathered}}",
                "Objętość i ilość powietrza się nie zmieniają. Temperaturę trzeba podać w kelwinach.",
            ),
            (
                "Zadanie 1.2. Pole powierzchni otworu",
                rf"S = \frac{{\pi d^2}}{{4}} = \frac{{\pi\cdot({dana(round(d / 100, 4))}\,\mathrm{{m}})^2}}{{4}} \approx {liczba(S)}\,\mathrm{{m^2}}",
                "",
            ),
            (
                "Zadanie 1.2. Siła działająca na nakrętkę",
                rf"\begin{{gathered}} F = (p_2 - p_1)S \\ F = {liczba((p2 - p1) * 100)}\,\mathrm{{Pa}}\cdot {liczba(S)}\,\mathrm{{m^2}} \approx {liczba(F)}\,\mathrm{{N}} \end{{gathered}}",
                "Powietrze w butelce wypycha nakrętkę, a powietrze atmosferyczne ją dociska, więc liczy się różnica ciśnień.",
            ),
            (
                "Zadanie 1.3. Większa butelka",
                r"p_2 = p_1\frac{T_2}{T_1}",
                "We wzorze nie ma objętości. W większej butelce jest więcej powietrza, ale w chwili zakręcania ma ono to samo ciśnienie i tę samą temperaturę, "
                "więc po ogrzaniu ciśnienie jest takie samo. Poprawna odpowiedź: C1.",
            ),
        ],
        {
            "wybory": [
                {
                    "nazwa": "Zadanie 1.3.",
                    "pytania": [
                        {"tekst": "Wartość wypadkowej siły działającej na nakrętkę była", "opcje": ["A. większa,", "B. mniejsza,", "C. taka sama,"]},
                        {
                            "tekst": "ponieważ ciśnienie powietrza po ogrzaniu",
                            "opcje": [
                                "1. zależało tylko od ciśnienia początkowego i stosunku temperatur.",
                                "2. było większe, bo w butelce było więcej powietrza.",
                                "3. było mniejsze, bo powietrze zajmowało większą objętość.",
                            ],
                        },
                    ],
                    "poprawne": [2, 0],
                }
            ],
            "zasady": [
                r"**Zadanie 1.1.** 2 pkt: poprawna metoda oraz poprawny wynik z jednostką. 1 pkt: zapisanie związku $\frac{p_1}{T_1} = \frac{p_2}{T_2}$ z temperaturami w kelwinach.",
                "**Zadanie 1.2.** 3 pkt: poprawna metoda oraz poprawny wynik z jednostką. "
                r"2 pkt: zapisanie związku $F = (p_2 - p_1)S$ oraz poprawne obliczenie pola $S$. 1 pkt: spełnienie jednego z tych warunków.",
                "**Zadanie 1.3.** 1 pkt: odpowiedź C1.",
            ],
            # cztery cyfry jak w rozwiązaniu: zaokrąglenie do trzech zmieniłoby różnicę ciśnień
            "odpowiedz": rf"$p_2 \approx {liczba(p2, 4)}$ hPa, $F \approx {liczba(F)}$ N",
            "animacja": {"nazwa": "butelka", "dane": {"t1": t1, "t2": t2, "p1": p1, "d": d, "V": V}},
        },
    )


def _wybor(nazwa, poczatek, dokonczenia, uzasadnienie, powody, poprawne):
    """Pytanie zamknięte w stylu CKE: dokończenie A–C i uzasadnienie 1–3."""
    return {
        "nazwa": nazwa,
        "pytania": [
            {"tekst": poczatek, "opcje": [f"{x}. {t}," for x, t in zip("ABC", dokonczenia)]},
            {"tekst": uzasadnienie, "opcje": [f"{x}. {t}." for x, t in zip("123", powody)]},
        ],
        "poprawne": ["ABC".index(poprawne[0]), "123".index(poprawne[1])],
    }


_DOKONCZ = "Dokończ zdanie. Zaznacz odpowiedź A, B albo C i jej uzasadnienie 1., 2. albo 3."
_M_ZIEMI, _R_ZIEMI = 5.97e24, 6370


def _losuj_stacja(rng):
    return {"h": rng.randrange(300, 501, 5)}


@szablon("stacja-kosmiczna", "grawitacja", "Nieważkość na stacji kosmicznej", 6, _losuj_stacja, zycie=True)
def stacja(p):
    wys = p["h"]
    r = (_R_ZIEMI + wys) * 1e3
    gs = G * _M_ZIEMI / r**2
    T = 2 * math.pi * math.sqrt(r**3 / (G * _M_ZIEMI))
    return (
        rf"Stacja kosmiczna krąży wokół Ziemi po orbicie kołowej na wysokości $h = {dana(wys)}\,\mathrm{{km}}$ nad jej powierzchnią, "
        "z wyłączonymi silnikami. Na filmach widać, że astronauci swobodnie unoszą się w jej wnętrzu. "
        rf"Masa Ziemi jest równa $M = {dana(_M_ZIEMI)}\,\mathrm{{kg}}$, a jej promień $R_Z = {dana(_R_ZIEMI)}\,\mathrm{{km}}$."
        "\n\nW zadaniu przyjmij, że:\n"
        "- Ziemia jest jednorodną kulą, a opór resztek atmosfery można pominąć\n"
        r"- $G = 6{,}67\cdot 10^{-11}\,\mathrm{N\cdot m^2/kg^2}$."
        "\n\n**Zadanie 1.1. (0–2)**\n\n"
        "Oblicz wartość $g_s$ przyspieszenia grawitacyjnego na wysokości, na której krąży stacja. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–3)**\n\n"
        "Wyprowadź wzór na okres $T$ obiegu stacji wokół Ziemi i oblicz ten okres w minutach. Zapisz obliczenia."
        f"\n\n**Zadanie 1.3. (0–1)**\n\nAstronauta unosi się tuż nad podłogą stacji. {_DOKONCZ}",
        [("g_s", gs, "m/s²"), ("T", T / 60, "min")],
        [
            (
                "Zadanie 1.1. Przyspieszenie grawitacyjne",
                rf"\begin{{gathered}} r = R_Z + h = {dana(_R_ZIEMI + wys)}\,\mathrm{{km}} \\ g_s = \frac{{GM}}{{r^2}} = "
                rf"\frac{{6{{,}}67\cdot 10^{{-11}}\cdot {dana(_M_ZIEMI)}}}{{({dana(r)})^2}} \approx {liczba(gs)}\,\mathrm{{m/s^2}} \end{{gathered}}",
                rf"To aż ${liczba(gs / (G * _M_ZIEMI / (_R_ZIEMI * 1e3) ** 2) * 100, 2)}\%$ wartości na powierzchni Ziemi, więc grawitacja na stacji nie znika.",
            ),
            (
                "Zadanie 1.2. Okres obiegu",
                r"\frac{GMm}{r^2} = m\left(\frac{2\pi}{T}\right)^2 r \;\Rightarrow\; T = 2\pi\sqrt{\frac{r^3}{GM}}",
                "Siła grawitacji jest siłą dośrodkową.",
            ),
            (
                "Zadanie 1.2. Wynik",
                rf"T = 2\pi\sqrt{{\frac{{({dana(r)})^3}}{{6{{,}}67\cdot 10^{{-11}}\cdot {dana(_M_ZIEMI)}}}}} \approx {liczba(T)}\,\mathrm{{s}} \approx {liczba(T / 60)}\,\mathrm{{min}}",
                "",
            ),
            (
                "Zadanie 1.3. Nieważkość",
                r"mg_s - F_N = ma,\quad a = g_s \;\Rightarrow\; F_N = 0",
                "Stacja i astronauta razem spadają swobodnie: grawitacja nadaje im to samo przyspieszenie, więc podłoga nie musi podpierać astronauty. "
                "Dzięki dużej prędkości w bok nie spadają na Ziemię, tylko ją okrążają. Poprawna odpowiedź: B2.",
            ),
        ],
        {
            "wybory": [
                _wybor(
                    "Zadanie 1.3.",
                    "Wartość siły, którą podłoga stacji działa na astronautę, jest",
                    ["równa wartości jego ciężaru na Ziemi", "równa zeru", "mała, ale różna od zera"],
                    "ponieważ",
                    ["na tej wysokości na astronautę nie działa siła grawitacji", "astronauta i stacja mają takie samo przyspieszenie", "stacja porusza się ze stałą prędkością po linii prostej"],
                    "B2",
                )
            ],
            "zasady": [
                r"**Zadanie 1.1.** 2 pkt: poprawna metoda oraz poprawny wynik z jednostką. 1 pkt: zapisanie związku $g_s = \frac{GM}{(R_Z + h)^2}$.",
                "**Zadanie 1.2.** 3 pkt: poprawne wyprowadzenie wzoru oraz poprawny wynik w minutach. "
                r"2 pkt: poprawne wyprowadzenie wzoru $T = 2\pi\sqrt{\frac{r^3}{GM}}$. 1 pkt: zapisanie, że siła grawitacji jest siłą dośrodkową.",
                "**Zadanie 1.3.** 1 pkt: odpowiedź B2.",
            ],
            "animacja": {"nazwa": "stacja", "dane": {"h": wys}},
        },
    )


def _losuj_balony(rng):
    return {"m": krok(rng, 2, 4, 0.1), "L": krok(rng, 0.8, 1.2, 0.05), "x": krok(rng, 30, 50, 1)}


@szablon("naelektryzowane-balony", "elektrostatyka", "Naelektryzowane balony", 6, _losuj_balony, zycie=True)
def balony(p):
    m, L, x = p["m"], p["L"], p["x"]
    x_m = x / 100
    sin = x_m / 2 / L
    fi = math.asin(sin)
    F = m * 1e-3 * g * math.tan(fi)
    q = x_m * math.sqrt(F / k_e)
    return (
        "Dwa jednakowe balony potarto o sweter, tak że uzyskały jednakowe ładunki elektryczne. Balony zawieszono w tym samym punkcie "
        rf"na nitkach. Odległość środka każdego balonu od punktu zawieszenia jest równa $L = {dana(L)}\,\mathrm{{m}}$. "
        rf"Balony odepchnęły się i znieruchomiały, gdy ich środki były oddalone o $x = {dana(x)}\,\mathrm{{cm}}$. "
        rf"Masa powłoki każdego balonu wraz z nitką jest równa $m = {dana(m)}\,\mathrm{{g}}$."
        "\n\nW zadaniu przyjmij, że:\n"
        "- ładunki rozłożone na balonach działają na siebie jak ładunki punktowe umieszczone w środkach balonów\n"
        "- siła wyporu równoważy ciężar powietrza w balonie, więc wystarczy uwzględnić masę $m$\n"
        r"- $g = 9{,}81\,\mathrm{m/s^2}$, $k = 8{,}99\cdot 10^9\,\mathrm{N\cdot m^2/C^2}$."
        "\n\n**Zadanie 1.1. (0–3)**\n\n"
        "Oblicz wartość $F$ siły elektrycznej, którą balony działają na siebie. Wynik podaj w milinewtonach. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–2)**\n\n"
        "Oblicz wartość $q$ ładunku każdego balonu. Wynik podaj w nanokulombach. Zapisz obliczenia."
        f"\n\n**Zadanie 1.3. (0–1)**\n\nJeden z balonów potarto ponownie i jego ładunek wzrósł dwukrotnie. Ładunek drugiego balonu się nie zmienił. Balony znów znieruchomiały. {_DOKONCZ}",
        [("F", F * 1e3, "mN"), ("q", q * 1e9, "nC")],
        [
            (
                "Zadanie 1.1. Kąt odchylenia nitki",
                rf"\sin\varphi = \frac{{x/2}}{{L}} = \frac{{{dana(round(x_m / 2, 4))}}}{{{dana(L)}}} \;\Rightarrow\; \varphi \approx {liczba(math.degrees(fi))}^\circ",
                r"Kąt $\varphi$ to odchylenie każdej nitki od pionu.",
            ),
            (
                "Zadanie 1.1. Równowaga sił",
                rf"\begin{{gathered}} N\sin\varphi = F,\qquad N\cos\varphi = mg \;\Rightarrow\; F = mg\,\mathrm{{tg}}\,\varphi \\ "
                rf"F = {dana(m)}\cdot 10^{{-3}}\cdot 9{{,}}81\cdot\mathrm{{tg}}\,{liczba(math.degrees(fi))}^\circ \approx {liczba(F)}\,\mathrm{{N}} = {liczba(F * 1e3)}\,\mathrm{{mN}} \end{{gathered}}",
                "$N$ to siła, którą nitka działa na balon. Siła wypadkowa działająca na nieruchomy balon jest równa zeru.",
            ),
            (
                "Zadanie 1.2. Ładunek",
                rf"F = \frac{{kq^2}}{{x^2}} \;\Rightarrow\; q = x\sqrt{{\frac{{F}}{{k}}}} = {dana(x_m)}\cdot\sqrt{{\frac{{{liczba(F)}}}{{8{{,}}99\cdot 10^9}}}} \approx {liczba(q)}\,\mathrm{{C}} = {liczba(q * 1e9)}\,\mathrm{{nC}}",
                "",
            ),
            (
                "Zadanie 1.3. Różne ładunki",
                r"F_{12} = F_{21} = \frac{kq_1q_2}{x^2},\quad \mathrm{tg}\,\varphi = \frac{F}{mg}",
                "Zgodnie z trzecią zasadą dynamiki balony działają na siebie siłami o równych wartościach, nawet gdy ich ładunki są różne. "
                "Masy też są równe, więc obie nitki odchylają się tak samo, tylko bardziej niż przedtem. Poprawna odpowiedź: C1.",
            ),
        ],
        {
            "wybory": [
                _wybor(
                    "Zadanie 1.3.",
                    "Kąt odchylenia od pionu nitki balonu o większym ładunku jest w porównaniu z kątem odchylenia drugiej nitki",
                    ["większy", "mniejszy", "taki sam"],
                    "ponieważ",
                    ["balony działają na siebie siłami o równych wartościach", "na balon o większym ładunku działa większa siła elektryczna", "balon o większym ładunku działa na drugi większą siłą, niż drugi na niego"],
                    "C1",
                )
            ],
            "zasady": [
                "**Zadanie 1.1.** 3 pkt: poprawna metoda oraz poprawny wynik z jednostką. "
                r"2 pkt: zapisanie związku $F = mg\,\mathrm{tg}\,\varphi$ oraz poprawne wyznaczenie kąta lub jego tangensa. 1 pkt: spełnienie jednego z tych warunków.",
                r"**Zadanie 1.2.** 2 pkt: poprawna metoda oraz poprawny wynik z jednostką. 1 pkt: zapisanie związku $F = \frac{kq^2}{x^2}$.",
                "**Zadanie 1.3.** 1 pkt: odpowiedź C1.",
            ],
            "animacja": {"nazwa": "balony", "dane": {"q1": q * 1e9, "q2": q * 1e9, "m": m, "L": L}},
        },
    )


def _losuj_dynamo(rng):
    return {"v": rng.randint(12, 24), "rd": krok(rng, 1, 1.4, 0.1), "N": rng.randrange(120, 301, 20), "S": krok(rng, 1.5, 3, 0.5), "B": krok(rng, 0.15, 0.4, 0.05)}


@szablon("dynamo-rowerowe", "magnetyzm", "Dynamo rowerowe", 6, _losuj_dynamo, zycie=True)
def dynamo(p):
    v, rd, N, S, B = p["v"], p["rd"], p["N"], p["S"], p["B"]
    f = v / 3.6 / (2 * math.pi * rd / 100)
    Em = 2 * math.pi * f * N * B * S * 1e-4
    return (
        "Lampka rowerowa zasilana dynamem świeci tym jaśniej, im szybciej jedzie rower. Rolka dynama dociska się do opony "
        rf"i obraca bez poślizgu, więc punkty na jej obwodzie mają prędkość o takiej samej wartości jak prędkość roweru. Promień rolki jest równy $r = {dana(rd)}\,\mathrm{{cm}}$. "
        rf"Rolka obraca umieszczoną w polu magnetycznym zwojnicę, która ma $N = {dana(N)}$ zwojów o polu powierzchni $S = {dana(S)}\,\mathrm{{cm^2}}$ każdy. "
        rf"Rower jedzie z prędkością o wartości $v = {dana(v)}\,\mathrm{{km/h}}$."
        "\n\nW zadaniu przyjmij, że:\n"
        "- zwojnica obraca się tak samo szybko jak rolka, wokół osi prostopadłej do linii pola\n"
        rf"- pole magnetyczne jest jednorodne, a jego indukcja ma wartość $B = {dana(B)}\,\mathrm{{T}}$."
        "\n\n**Zadanie 1.1. (0–2)**\n\n"
        "Oblicz częstotliwość $f$ obrotów rolki. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–3)**\n\n"
        r"Oblicz maksymalną wartość $\mathcal{E}_m$ oraz wartość skuteczną $\mathcal{E}_{sk}$ siły elektromotorycznej indukowanej w zwojnicy. Zapisz obliczenia."
        f"\n\n**Zadanie 1.3. (0–1)**\n\nRowerzysta zwiększył prędkość dwukrotnie. {_DOKONCZ}",
        [("f", f, "Hz"), (r"\mathcal{E}_m", Em, "V"), (r"\mathcal{E}_{sk}", Em / math.sqrt(2), "V")],
        [
            (
                "Zadanie 1.1. Częstotliwość",
                rf"\begin{{gathered}} v = \frac{{{dana(v)}}}{{3{{,}}6}}\,\mathrm{{m/s}} \approx {liczba(v / 3.6)}\,\mathrm{{m/s}} \\ "
                rf"v = 2\pi rf \;\Rightarrow\; f = \frac{{v}}{{2\pi r}} = \frac{{{liczba(v / 3.6)}}}{{2\pi\cdot {dana(round(rd / 100, 4))}}} \approx {liczba(f)}\,\mathrm{{Hz}} \end{{gathered}}",
                "",
            ),
            (
                "Zadanie 1.2. Maksymalna SEM",
                rf"\begin{{gathered}} \mathcal{{E}}_m = NBS\omega = 2\pi fNBS \\ \mathcal{{E}}_m = 2\pi\cdot {liczba(f)}\cdot {dana(N)}\cdot {dana(B)}\cdot {dana(S)}\cdot 10^{{-4}} \approx {liczba(Em)}\,\mathrm{{V}} \end{{gathered}}",
                r"Strumień przez jeden zwój zmienia się jak $\Phi = BS\cos\omega t$, a SEM to szybkość jego zmian pomnożona przez liczbę zwojów.",
            ),
            (
                "Zadanie 1.2. Wartość skuteczna",
                rf"\mathcal{{E}}_{{sk}} = \frac{{\mathcal{{E}}_m}}{{\sqrt{{2}}}} \approx {liczba(Em / math.sqrt(2))}\,\mathrm{{V}}",
                "",
            ),
            (
                "Zadanie 1.3. Szybsza jazda",
                r"\mathcal{E}_m = NBS\omega,\quad \omega = \frac{v}{r}",
                "Największy strumień się nie zmienia, ale zwojnica obraca się dwa razy szybciej, więc strumień zmienia się dwa razy szybciej. Poprawna odpowiedź: A1.",
            ),
        ],
        {
            "wybory": [
                _wybor(
                    "Zadanie 1.3.",
                    "Maksymalna wartość siły elektromotorycznej",
                    ["zwiększyła się dwukrotnie", "zwiększyła się czterokrotnie", "się nie zmieniła"],
                    "ponieważ",
                    ["strumień magnetyczny przez zwojnicę zmienia się dwa razy szybciej", "największy strumień magnetyczny przez zwojnicę jest dwa razy większy", "największy strumień magnetyczny przez zwojnicę się nie zmienił"],
                    "A1",
                )
            ],
            "zasady": [
                r"**Zadanie 1.1.** 2 pkt: poprawna metoda oraz poprawny wynik z jednostką. 1 pkt: zapisanie związku $v = 2\pi rf$ lub równoważnego.",
                r"**Zadanie 1.2.** 3 pkt: poprawna metoda oraz poprawne wartości $\mathcal{E}_m$ i $\mathcal{E}_{sk}$ z jednostkami. "
                r"2 pkt: poprawne obliczenie $\mathcal{E}_m$ albo zapisanie obu potrzebnych zależności. 1 pkt: zapisanie związku $\mathcal{E}_m = NBS\omega$ albo $\mathcal{E}_{sk} = \frac{\mathcal{E}_m}{\sqrt{2}}$.",
                "**Zadanie 1.3.** 1 pkt: odpowiedź A1.",
            ],
            "animacja": {"nazwa": "dynamo", "dane": {"v": v, "rd": rd, "N": N, "S": S, "B": B}},
        },
    )


def _losuj_basen(rng):
    return {"h": krok(rng, 1.5, 3, 0.1), "n": krok(rng, 1.33, 1.35, 0.01), "beta": rng.randint(15, 40)}


@szablon("lampa-w-basenie", "fale_optyka", "Lampa w basenie", 6, _losuj_basen, zycie=True)
def basen(p):
    wys, n, beta = p["h"], p["n"], p["beta"]
    gr = math.asin(1 / n)
    Rk = wys * math.tan(gr)
    gamma = math.degrees(math.asin(n * math.sin(stopnie(beta))))
    return (
        rf"Na dnie basenu, na głębokości $h = {dana(wys)}\,\mathrm{{m}}$, świeci mała lampa, która wysyła światło we wszystkie strony. "
        "Wieczorem, przy spokojnej wodzie, nad lampą widać na powierzchni jasny krąg. Poza nim światło lampy nie wychodzi z wody. "
        rf"Współczynnik załamania światła w wodzie jest równy $n = {dana(n)}$, a w powietrzu $1$."
        "\n\n**Zadanie 1.1. (0–2)**\n\n"
        r"Oblicz kąt graniczny $\alpha_{gr}$ dla światła przechodzącego z wody do powietrza. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–2)**\n\n"
        "Oblicz promień $R$ jasnego kręgu na powierzchni wody. Zapisz obliczenia."
        "\n\n**Zadanie 1.3. (0–1)**\n\n"
        rf"Jeden z promieni pada na powierzchnię wody pod kątem $\beta = {dana(beta)}^\circ$. Oblicz kąt załamania $\gamma$ tego promienia w powietrzu. Zapisz obliczenia."
        f"\n\n**Zadanie 1.4. (0–1)**\n\nCzęść wody wypuszczono, tak że lampa jest teraz na mniejszej głębokości. {_DOKONCZ}",
        [(r"\alpha_{gr}", math.degrees(gr), "°"), ("R", Rk, "m"), (r"\gamma", gamma, "°")],
        [
            (
                "Zadanie 1.1. Kąt graniczny",
                rf"n\sin\alpha_{{gr}} = 1\cdot\sin 90^\circ \;\Rightarrow\; \sin\alpha_{{gr}} = \frac{{1}}{{{dana(n)}}} \;\Rightarrow\; \alpha_{{gr}} \approx {liczba(math.degrees(gr))}^\circ",
                "Przy kącie granicznym promień załamany biegnie wzdłuż powierzchni. Przy większych kątach światło całkowicie odbija się z powrotem do wody.",
            ),
            (
                "Zadanie 1.2. Promień kręgu",
                rf"\mathrm{{tg}}\,\alpha_{{gr}} = \frac{{R}}{{h}} \;\Rightarrow\; R = h\,\mathrm{{tg}}\,\alpha_{{gr}} = {dana(wys)}\cdot\mathrm{{tg}}\,{liczba(math.degrees(gr))}^\circ \approx {liczba(Rk)}\,\mathrm{{m}}",
                "Na brzeg kręgu światło pada pod kątem granicznym.",
            ),
            (
                "Zadanie 1.3. Kąt załamania",
                rf"n\sin\beta = \sin\gamma \;\Rightarrow\; \sin\gamma = {dana(n)}\cdot\sin {beta}^\circ \;\Rightarrow\; \gamma \approx {liczba(gamma)}^\circ",
                "Światło przechodzi do ośrodka o mniejszym współczynniku załamania, więc odchyla się od normalnej.",
            ),
            (
                "Zadanie 1.4. Płytsza woda",
                r"R = h\,\mathrm{tg}\,\alpha_{gr},\quad \sin\alpha_{gr} = \frac{1}{n}",
                "Kąt graniczny zależy tylko od współczynników załamania. Przy mniejszej głębokości ten sam kąt daje mniejszy krąg. Poprawna odpowiedź: B1.",
            ),
        ],
        {
            "wybory": [
                _wybor(
                    "Zadanie 1.4.",
                    "Promień jasnego kręgu",
                    ["się zwiększył", "się zmniejszył", "się nie zmienił"],
                    "ponieważ głębokość się zmniejszyła, a kąt graniczny",
                    ["się nie zmienił", "się zwiększył", "się zmniejszył"],
                    "B1",
                )
            ],
            "zasady": [
                r"**Zadanie 1.1.** 2 pkt: poprawna metoda oraz poprawny wynik. 1 pkt: zapisanie związku $\sin\alpha_{gr} = \frac{1}{n}$.",
                r"**Zadanie 1.2.** 2 pkt: poprawna metoda oraz poprawny wynik z jednostką. 1 pkt: zapisanie związku $R = h\,\mathrm{tg}\,\alpha_{gr}$.",
                "**Zadanie 1.3.** 1 pkt: poprawna metoda oraz poprawny wynik.",
                "**Zadanie 1.4.** 1 pkt: odpowiedź B1.",
            ],
            "animacja": {"nazwa": "basen", "dane": {"h": wys, "n": n, "beta": beta}},
        },
    )


_BARWY = {"niebieska": (455, 475), "zielona": (515, 535), "żółta": (580, 595), "czerwona": (620, 660)}


def _losuj_dioda(rng):
    return {"lam": rng.randrange(*rng.choice(list(_BARWY.values())), 5), "P": krok(rng, 2, 15, 0.5)}


@szablon("swiecaca-dioda", "fizyka_atomowa", "Dioda świecąca", 6, _losuj_dioda, zycie=True)
def dioda(p):
    lam, P = p["lam"], p["P"]
    barwa = next(nazwa for nazwa, (od, do) in _BARWY.items() if od <= lam <= do)
    Ej = h * c / (lam * 1e-9)
    N = P * 1e-3 / Ej
    return (
        rf"Kontrolka w ładowarce to dioda LED. Dioda ta jest {barwa} i wysyła światło o długości fali $\lambda = {dana(lam)}\,\mathrm{{nm}}$ "
        rf"oraz mocy $P = {dana(P)}\,\mathrm{{mW}}$. Foton powstaje w diodzie, gdy elektron przechodzi ze stanu o wyższej energii do stanu o niższej energii."
        "\n\nW zadaniu przyjmij, że:\n"
        "- całe światło diody ma tę samą długość fali\n"
        "- energia fotonu jest równa energii, którą elektron uzyskuje dzięki napięciu przyłożonemu do diody\n"
        r"- $h = 6{,}63\cdot 10^{-34}\,\mathrm{J\cdot s}$, $c = 3{,}00\cdot 10^8\,\mathrm{m/s}$, $e = 1{,}60\cdot 10^{-19}\,\mathrm{C}$."
        "\n\n**Zadanie 1.1. (0–2)**\n\n"
        "Oblicz energię $E$ fotonu wysyłanego przez diodę. Wynik podaj w elektronowoltach. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–1)**\n\n"
        "Oblicz napięcie $U$, przy którym elektron uzyskuje energię równą energii tego fotonu. Zapisz obliczenia."
        "\n\n**Zadanie 1.3. (0–2)**\n\n"
        "Oblicz liczbę $N$ fotonów wysyłanych przez diodę w ciągu jednej sekundy. Zapisz obliczenia."
        f"\n\n**Zadanie 1.4. (0–1)**\n\nPorównujemy dwie diody, niebieską i czerwoną, które wysyłają światło o takiej samej mocy. {_DOKONCZ}",
        [("E", Ej / e, "eV"), ("U", Ej / e, "V"), ("N", N, "")],
        [
            (
                "Zadanie 1.1. Energia fotonu",
                rf"\begin{{gathered}} E = \frac{{hc}}{{\lambda}} = \frac{{6{{,}}63\cdot 10^{{-34}}\cdot 3{{,}}00\cdot 10^8}}{{{dana(lam)}\cdot 10^{{-9}}}} \approx {liczba(Ej)}\,\mathrm{{J}} \\ "
                rf"E = \frac{{{liczba(Ej)}}}{{1{{,}}60\cdot 10^{{-19}}}}\,\mathrm{{eV}} \approx {liczba(Ej / e)}\,\mathrm{{eV}} \end{{gathered}}",
                "",
            ),
            (
                "Zadanie 1.2. Napięcie",
                rf"eU = E \;\Rightarrow\; U = \frac{{E}}{{e}} \approx {liczba(Ej / e)}\,\mathrm{{V}}",
                "Dlatego diody różnych barw potrzebują różnych napięć: niebieska większego niż czerwona.",
            ),
            (
                "Zadanie 1.3. Liczba fotonów",
                rf"NE = P\cdot t \;\Rightarrow\; N = \frac{{Pt}}{{E}} = \frac{{{dana(P)}\cdot 10^{{-3}}\cdot 1}}{{{liczba(Ej)}}} \approx {liczba(N)}",
                "",
            ),
            (
                "Zadanie 1.4. Porównanie barw",
                r"N = \frac{Pt}{E},\quad E = \frac{hc}{\lambda}",
                "Światło niebieskie ma mniejszą długość fali, więc każdy foton niesie więcej energii. Do uzyskania tej samej mocy wystarczy mniej fotonów. Poprawna odpowiedź: B1.",
            ),
        ],
        {
            "wybory": [
                _wybor(
                    "Zadanie 1.4.",
                    "W ciągu sekundy dioda niebieska wysyła w porównaniu z czerwoną",
                    ["więcej fotonów", "mniej fotonów", "tyle samo fotonów"],
                    "ponieważ energia fotonu światła niebieskiego jest w porównaniu z energią fotonu światła czerwonego",
                    ["większa", "mniejsza", "taka sama"],
                    "B1",
                )
            ],
            "zasady": [
                r"**Zadanie 1.1.** 2 pkt: poprawna metoda oraz poprawny wynik w elektronowoltach. 1 pkt: zapisanie związku $E = \frac{hc}{\lambda}$.",
                "**Zadanie 1.2.** 1 pkt: poprawna metoda oraz wynik zgodny z wynikiem zadania 1.1.",
                r"**Zadanie 1.3.** 2 pkt: poprawna metoda oraz poprawny wynik. 1 pkt: zapisanie związku $N = \frac{Pt}{E}$.",
                "**Zadanie 1.4.** 1 pkt: odpowiedź B1.",
            ],
            "animacja": {"nazwa": "dioda", "dane": {"lam": lam, "P": P}},
        },
    )


_ROK = 3.16e7
_N_A = 6.02e23


def _losuj_banan(rng):
    return {"mK": rng.randrange(350, 501, 5)}


@szablon("promieniotworczy-banan", "fizyka_jadrowa", "Promieniotwórczy banan", 6, _losuj_banan, zycie=True)
def banan(p):
    mK = p["mK"]
    N = mK * 1e-3 / 39.1 * _N_A * 1.17e-4
    T = 1.25e9 * _ROK
    A = math.log(2) / T * N
    return (
        rf"Banan zawiera $m = {dana(mK)}\,\mathrm{{mg}}$ potasu. Niewielka część atomów potasu w przyrodzie, $0{{,}}0117\%$, to atomy promieniotwórczego "
        r"izotopu ${}^{40}\mathrm{K}$, dlatego każdy banan jest bardzo słabym źródłem promieniowania. "
        r"Czas połowicznego rozpadu tego izotopu jest równy $T_{1/2} = 1{,}25\cdot 10^9$ lat."
        "\n\nW zadaniu przyjmij, że:\n"
        r"- masa molowa potasu jest równa $39{,}1\,\mathrm{g/mol}$, a $N_A = 6{,}02\cdot 10^{23}\,\mathrm{mol^{-1}}$"
        "\n"
        r"- jeden rok to $3{,}16\cdot 10^7\,\mathrm{s}$."
        "\n\n**Zadanie 1.1. (0–2)**\n\n"
        r"Oblicz liczbę $N$ jąder ${}^{40}\mathrm{K}$ w bananie. Zapisz obliczenia."
        "\n\n**Zadanie 1.2. (0–3)**\n\n"
        r"Oblicz aktywność $A$ banana, czyli liczbę rozpadów jąder ${}^{40}\mathrm{K}$ w ciągu jednej sekundy. Zapisz obliczenia."
        f"\n\n**Zadanie 1.3. (0–1)**\n\nPróbkę potasu z banana zamknięto w szczelnym pojemniku na sto lat. {_DOKONCZ}",
        [("N", N, ""), ("A", A, "Bq")],
        [
            (
                "Zadanie 1.1. Liczba jąder",
                rf"\begin{{gathered}} N = 1{{,}}17\cdot 10^{{-4}}\cdot\frac{{m}}{{M}}N_A \\ N = 1{{,}}17\cdot 10^{{-4}}\cdot\frac{{{dana(mK / 1000)}}}{{39{{,}}1}}\cdot 6{{,}}02\cdot 10^{{23}} \approx {liczba(N)} \end{{gathered}}",
                r"Iloraz $\frac{m}{M}$ to liczba moli potasu, a $0{,}0117\% = 1{,}17\cdot 10^{-4}$.",
            ),
            (
                "Zadanie 1.2. Stała rozpadu",
                rf"\lambda = \frac{{\ln 2}}{{T_{{1/2}}}} = \frac{{0{{,}}693}}{{1{{,}}25\cdot 10^9\cdot 3{{,}}16\cdot 10^7\,\mathrm{{s}}}} \approx {liczba(math.log(2) / T)}\,\mathrm{{s^{{-1}}}}",
                "Czas połowicznego rozpadu trzeba podać w sekundach.",
            ),
            (
                "Zadanie 1.2. Aktywność",
                rf"A = \lambda N = {liczba(math.log(2) / T)}\cdot {liczba(N)} \approx {liczba(A)}\,\mathrm{{Bq}}",
                "Jąder jest ogromnie dużo, ale każde rozpada się z bardzo małym prawdopodobieństwem, więc w całym bananie zachodzi tylko kilkanaście rozpadów na sekundę.",
            ),
            (
                "Zadanie 1.3. Po stu latach",
                r"\frac{A(t)}{A_0} = 2^{-t/T_{1/2}} = 2^{-100/(1{,}25\cdot 10^9)} \approx 1",
                "Sto lat to znikomy ułamek czasu połowicznego rozpadu, więc prawie wszystkie jądra pozostają. Poprawna odpowiedź: B1.",
            ),
        ],
        {
            "wybory": [
                _wybor(
                    "Zadanie 1.3.",
                    "Aktywność próbki po stu latach",
                    ["zmaleje mniej więcej do połowy", "praktycznie się nie zmieni", "wyraźnie wzrośnie"],
                    "ponieważ",
                    ["sto lat to bardzo mało w porównaniu z czasem połowicznego rozpadu", "aktywność nie zależy od liczby jąder", "w ciągu stu lat rozpadnie się znaczna część jąder"],
                    "B1",
                )
            ],
            "zasady": [
                r"**Zadanie 1.1.** 2 pkt: poprawna metoda oraz poprawny wynik. 1 pkt: poprawne obliczenie liczby wszystkich atomów potasu albo zapisanie związku $N = 1{,}17\cdot 10^{-4}\cdot\frac{m}{M}N_A$.",
                "**Zadanie 1.2.** 3 pkt: poprawna metoda oraz poprawny wynik z jednostką. "
                r"2 pkt: zapisanie związków $A = \lambda N$ i $\lambda = \frac{\ln 2}{T_{1/2}}$ oraz zamiana lat na sekundy. 1 pkt: zapisanie jednego z tych związków.",
                "**Zadanie 1.3.** 1 pkt: odpowiedź B1.",
            ],
            "animacja": {"nazwa": "banan", "dane": {"N": N}},
        },
    )
