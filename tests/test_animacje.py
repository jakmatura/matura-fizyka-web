"""Fizyka animacji (JavaScript) daje te same wyniki co zadania (Python)."""

import json
import shutil
import subprocess

import pytest

from matura.animacje import KATALOG, skrypt, strona
from matura.generator import SZABLONY, generuj

# Wyrażenie JS liczące wyniki zadania z danych startowych ``d``.
WYNIKI = {
    "hustawka": "[fizyka.okres(d.l), fizyka.predkosc(d.l, d.alfa*Math.PI/180), fizyka.silaNaDole(d.m, d.alfa*Math.PI/180)]",
    "skrzynia-na-pochylni": "[fizyka.katGraniczny(d.mu)*180/Math.PI, fizyka.przyspieszenie(d.alfa*Math.PI/180, d.mu), fizyka.predkosc(d.alfa*Math.PI/180, d.mu, d.s)]",
    "sciemniacz": "[fizyka.natezenie, fizyka.napiecie, fizyka.moc].map(f => f(d.E, d.r, d.RZ, d.R))",
    "telefon-na-desce": "[fizyka.opoznienieGraniczne(d.mu), fizyka.drogaHamowania(d.v0/3.6, d.mu*G), fizyka.uderzenie(d.a, d.mu, d.v0/3.6, d.x)]",
    "rzut-do-kosza": "[fizyka.predkosc(d.alfa*Math.PI/180, d.h0, d.d), fizyka.najwyzej(d.v0, d.alfa*Math.PI/180, d.h0)]",
    "butelka-z-lodowki": "[fizyka.cisnienie(d.p1, d.t1, d.t2), fizyka.sila(fizyka.cisnienie(d.p1, d.t1, d.t2), d.p1, d.d)]",
    "stacja-kosmiczna": "[fizyka.grawitacja(d.h), fizyka.okres(d.h)/60]",
    "naelektryzowane-balony": "(f => [fizyka.sila(d.q1, d.q2, 2*d.L*Math.sin(f))*1e3, d.q1])(fizyka.katRownowagi(d.q1, d.q2, d.m, d.L))",
    "dynamo-rowerowe": "(f => [f, fizyka.semMax(d.N, d.B, d.S, f), fizyka.semMax(d.N, d.B, d.S, f)/Math.SQRT2])(fizyka.czestotliwosc(d.v, d.rd))",
    "lampa-w-basenie": "[fizyka.katGraniczny(d.n)*180/Math.PI, fizyka.promien(d.h, d.n), fizyka.zalamanie(d.beta*Math.PI/180, d.n)*180/Math.PI]",
    "swiecaca-dioda": "[fizyka.energia(d.lam), fizyka.energia(d.lam), fizyka.fotony(d.lam, d.P)]",
    "promieniotworczy-banan": "[d.N, fizyka.aktywnosc(d.N, 1.25e9)]",
}
Z_ANIMACJA = [s.id for s in SZABLONY.values() if s.zycie]
wymaga_node = pytest.mark.skipif(not shutil.which("node"), reason="brak Node")


def js(nazwa, wyrazenie):
    kod = f"{skrypt(nazwa)}\nconsole.log(JSON.stringify({wyrazenie}))"
    return json.loads(subprocess.run(["node", "-e", kod], check=True, capture_output=True, text=True).stdout)


@pytest.mark.parametrize("sid", Z_ANIMACJA)
def test_zadanie_z_zycia_ma_animacje(sid):
    a = generuj(sid, 1, seed=3)[0]["animacja"]
    assert (KATALOG / f"{a['nazwa']}.js").exists() and json.dumps(a["dane"]) in strona(a["nazwa"], a["dane"])


@wymaga_node
@pytest.mark.parametrize("sid", Z_ANIMACJA)
def test_animacja_zgodna_z_rozwiazaniem(sid):
    zadania = generuj(sid, 10, seed=4)
    dane = json.dumps([z["animacja"]["dane"] for z in zadania])
    policzone = js(zadania[0]["animacja"]["nazwa"], f"{dane}.map(d => {WYNIKI[sid]})")
    for z, w in zip(zadania, policzone):
        assert w == pytest.approx([x["wartosc"] for x in z["wyniki"]], rel=1e-6)


@wymaga_node
def test_ruch_hustawki():
    """Symulacja rysowana na ekranie ma właściwy okres i prędkość na dole."""
    okres, dokladny, najszybciej, predkosc = js("hustawka", """(() => {
        let [k, w, t, max, przejscia] = [0.7, 0, 0, 0, []];
        while (przejscia.length < 3) {
            const [k2, w2] = fizyka.krok(k, w, 2.4, 0.002); t += 0.002;
            if (k * k2 < 0) przejscia.push(t);
            [k, w] = [k2, w2]; max = Math.max(max, Math.abs(w) * 2.4);
        }
        return [przejscia[2] - przejscia[0], fizyka.okresDokladny(2.4, 0.7), max, fizyka.predkosc(2.4, 0.7)];
    })()""")
    assert okres == pytest.approx(dokladny, rel=2e-3) and najszybciej == pytest.approx(predkosc, rel=1e-3)


@wymaga_node
def test_ruch_skrzyni():
    """Skrzynia stoi poniżej kąta granicznego, a powyżej osiąga na dole prędkość z rozwiązania."""
    stoi, na_dole, wzor = js("pochylnia", """(() => {
        const [ponizej, powyzej] = [Math.atan(0.3) - 0.01, 0.5];
        let [x, v] = [0, 0];
        for (let i = 0; i < 1000; i++) [x, v] = fizyka.krok(x, v, ponizej, 0.3, 0.002);
        const stoi = x;
        [x, v] = [0, 0];
        while (x < 3) [x, v] = fizyka.krok(x, v, powyzej, 0.3, 0.002);
        return [stoi, v, fizyka.predkosc(powyzej, 0.3, 3)];
    })()""")
    assert stoi == 0 and na_dole == pytest.approx(wzor, rel=3e-3)


@wymaga_node
@pytest.mark.parametrize("a, mu, v0, x", [(8, 0.4, 20, 0.3), (8, 0.7, 5, 0.3), (9, 0.3, 4, 0.8), (3, 0.4, 20, 0.3)])
def test_ruch_telefonu(a, mu, v0, x):
    """Rysowany ruch zgadza się ze wzorem, także gdy samochód stanie wcześniej albo telefon nie dojedzie do szyby."""
    ruch, wzor = js("telefon", f"""(() => {{
        let s = {{ vs: {v0}, vt: {v0}, x: 0 }}, u = null;
        for (let i = 0; i < 200000 && (s.vs > 0 || s.vt > 0); i++) {{
            const n = fizyka.krok(s, {a}, {mu}, {x}, 1e-4);
            if (n.x >= {x}) {{ u = s.vt - s.vs; break; }}
            s = n;
        }}
        return [u, fizyka.uderzenie({a}, {mu}, {v0}, {x})];
    }})()""")
    assert ruch == (None if wzor is None else pytest.approx(wzor, rel=5e-3))


@wymaga_node
def test_pilka_przechodzi_przez_obrecz():
    x, y = js("kosz", """(() => {
        const v0 = fizyka.predkosc(0.9, 2.1, 5);
        return fizyka.polozenie(v0, 0.9, 2.1, fizyka.opada(v0, 0.9, 2.1, KOSZ));
    })()""")
    assert (x, y) == pytest.approx((5, 3.05))


@wymaga_node
@pytest.mark.parametrize("q1, q2", [(300, 300), (150, 600)])
def test_ruch_balonow(q1, q2):
    """Balony zatrzymują się symetrycznie w położeniu równowagi, także przy różnych ładunkach."""
    lewy, prawy, rownowaga = js("balony", f"""(() => {{
        let s = {{ kat: [-0.6, 0.15], om: [0, 0] }};
        for (let i = 0; i < 30000; i++) s = fizyka.krok(s, {q1}, {q2}, 3, 1, 0.001, null);
        return [...s.kat, fizyka.katRownowagi({q1}, {q2}, 3, 1)];
    }})()""")
    assert (-lewy, prawy) == pytest.approx((rownowaga, rownowaga), rel=1e-3)
