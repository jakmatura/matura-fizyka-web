"""Fizyka animacji (JavaScript) daje te same wyniki co zadania (Python)."""

import json
import math
import shutil
import subprocess

import pytest

from matura.animacje import CKE, KATALOG, skrypt, strona
from matura.baza import wczytaj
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


def test_animacje_cke_maja_zadanie_i_plik():
    zadania = {z["id"] for z in wczytaj(KATALOG.parents[2] / "data" / "zadania.json")}
    assert set(CKE) <= zadania and all((KATALOG / f"{a['nazwa']}.js").exists() for a in CKE.values())


@wymaga_node
def test_soczewka_zgodna_z_kluczem_cke():
    """Czerwiec 2024, zadanie 7: wyniki z zasad oceniania."""
    a, b = CKE["2024-czerwiec-7-2"]["dane"], CKE["2024-czerwiec-7-3"]["dane"]
    y1, y2, p1, p2, x3, p3 = js("soczewka", f"""[
        fizyka.obraz({a["f"]}, 8), fizyka.obraz({a["f"]}, 12), fizyka.powiekszenie({a["f"]}, 8), fizyka.powiekszenie({a["f"]}, 12),
        fizyka.polozenie({b["f"]}, {b["p"]}), fizyka.powiekszenie({b["f"]}, {b["x"]})]""")
    assert y1 == pytest.approx(-40) and p1 == pytest.approx(p2) == pytest.approx(5)  # |y1| = 40 cm, równe wysokości
    assert y1 < 0 < y2  # 7.1: przy 8 cm obraz pozorny, rzeczywisty jest po drugiej stronie, czyli odwrócony
    # 7.3: linie l i l′ są 71 i 129 pikseli nad osią, a OP na rysunku w kluczu 90/199 ogniskowej od soczewki.
    assert b["p"] == pytest.approx(129 / 71, rel=0.01) and p3 == pytest.approx(b["p"], rel=0.01)
    assert x3 == pytest.approx(b["x"], abs=0.005) and b["x"] == pytest.approx(90 / 199, abs=0.01)


@wymaga_node
@pytest.mark.parametrize("f, x", [(10, 8), (10, 12), (7, 25), (1, 0.45), (12.5, 3)])
def test_obraz_w_soczewce_z_przeciecia_promieni(f, x):
    """Równanie soczewki daje ten sam punkt co przecięcie promienia przez ognisko z promieniem przez środek."""
    y, p = js("soczewka", f"[fizyka.obraz({f}, {x}), fizyka.powiekszenie({f}, {x})]")
    # Za soczewką: 1 - s/f (promień równoległy) i -s/x (promień przez środek), wysokość strzałki = 1.
    s = 1 / (1 / f - 1 / x)
    assert y == pytest.approx(s) and p == pytest.approx(abs(1 - s / f)) and 1 - s / f == pytest.approx(-s / x)


@wymaga_node
def test_lupa_i_znaczek_zgodne_z_kluczem_cke():
    """Czerwiec 2023, zadanie 7."""
    a, b = CKE["2023-czerwiec-7-1"]["dane"], CKE["2023-czerwiec-7-2"]["dane"]
    y1, p1, f, f_odwrocony, y2 = js("soczewka", f"""[
        fizyka.obraz({a["f"]}, {a["x"]}), fizyka.powiekszenie({a["f"]}, {a["x"]}),
        fizyka.ogniskowa(6, 5, true), fizyka.ogniskowa(6, 5, false), fizyka.obraz({b["f"]}, {b["x"]})]""")
    # Rysunek w kluczu: f = 146, P 90 i P′ 239 pikseli od soczewki, wysokości 45 i 118 pikseli.
    assert a["x"] == pytest.approx(90 / 146, abs=0.01) and y1 == pytest.approx(-239 / 146, rel=0.02) and p1 == pytest.approx(118 / 45, rel=0.02)
    assert f == b["f"] == 7.5 and y2 == pytest.approx(-5 * 6) and (b["x"], b["p"]) == (6, 5)
    assert 1 / 6 + 1 / 30 == pytest.approx(1 / f_odwrocony)  # obraz też 5 razy wyższy, ale rzeczywisty


@wymaga_node
def test_wiazka_zgodna_z_kluczem_cke():
    """Maj 2024, zadanie 9: d2 = 6 mm; soczewka S stoi 25 cm za soczewką R; w obu przypadkach wiązka jest równoległa."""
    a, b = CKE["2024-maj-9-1"]["dane"], CKE["2024-maj-9-2"]["dane"]
    w1, w2 = js("dwie-soczewki", f"""[{json.dumps(a)}, {json.dumps(b)}].map(d => fizyka.bieg(d.d1 || 1, d.f1, d.f2, d.L))""")
    assert (a["f1"], a["f2"], a["d1"]) == (15, 40, 2.25) and -w1["h2"] == pytest.approx(6) and w1["k2"] == pytest.approx(0)
    assert (b["f1"], b["f2"], b["L"]) == (-15, 40, 25) and w2["h2"] == pytest.approx(40 / 15) and w2["k2"] == pytest.approx(0)


@wymaga_node
def test_dwie_soczewki_zgodne_z_kluczem_cke():
    """Grudzień 2024, zadanie 7: na rysunku 1. promień oddala się od osi, na 2. zbliża; oba sposoby dają ten sam promień."""
    a = CKE["2024-grudzien-7"]["dane"]
    for d, y, w in [(a["d"], 3, -2), (a["d2"], 5 / 3, -2 / 3)]:  # obraz punktu z S1 w soczewce S2: odległość i wysokość
        r = js("dwie-soczewki", f"fizyka.bieg(1, 1, 1, {d})")
        assert 1 / d + 1 / y == pytest.approx(1) and w == pytest.approx(-y / d)
        assert r["h2"] + r["k2"] * y == pytest.approx(w)  # sposób 1
        assert r["h2"] + r["k2"] == pytest.approx(r["k1"])  # sposób 2: promień przez środek S2 na wysokości k1·f
        assert (r["h2"] * r["k2"] > 0) == (d == 1.5)
    assert (a["d"], a["d2"], a["h"]) == (6 / 4, 10 / 4, pytest.approx(57 / 130, abs=0.01))  # podziałka co f/4


@wymaga_node
def test_miejsce_soczewki_zgodne_z_kluczem_cke():
    """Maj 2025, zadanie 7: tylko x = 9 cm i f = 6 cm prowadzą oba promienie z B do B′; obraz rzeczywisty."""
    a, b = CKE["2025-maj-7-2"]["dane"], CKE["2025-maj-7-1"]["dane"]
    trafione = js("miejsce-soczewki", f"""(() => {{
        const t = [];
        for (let x = 1; x < 27; x += 0.5) for (let f = 1; f < 27; f += 0.5) {{
            if (Math.abs(fizyka.przezSrodek(5, x, 27 - x) + 10) < 1e-9 && Math.abs(fizyka.rownolegly(5, f, 27 - x) + 10) < 1e-9) t.push([x, f, fizyka.obraz(f, x)]);
        }}
        return t;
    }})()""")
    assert trafione == [[9, 6, 18]] and (a["x"], a["f"], a["d"], a["h"], a["h2"]) == (9, 6, 27, 5, 10)
    y, p, y_rozprasza, p_rozprasza = js("soczewka", f"[fizyka.obraz(1, {b['x']}), fizyka.powiekszenie(1, {b['x']}), fizyka.obraz(-1, {b['x']}), fizyka.powiekszenie(-1, {b['x']})]")
    assert b["x"] == pytest.approx(9 / 6) and y > 0 and p == pytest.approx(b["p"])  # 7.1: PPF
    assert y_rozprasza < 0 and p_rozprasza < 1


def cykl(tid):
    d = CKE[tid]["dane"]
    return js("gaz-cykl", f"fizyka.cykl({d['pn']}, {d['pw']}, {d['V2']})")


@wymaga_node
def test_ogrzewanie_gazu_zgodne_z_kluczem_cke():
    """Maj 2023, zadanie 6: przyrost temperatury jest większy w stałej objętości, a praca w drugiej przemianie to 40 J."""
    a, b = CKE["2023-maj-6-2"]["dane"], CKE["2023-maj-6-3"]["dane"]
    assert (a["n"], a["cv"], a["Q"]) == (b["n"], b["cv"], b["Q"]) == (1, 1.5, 100)
    dT1, dT2, praca = js("gaz-ogrzewanie", f"[fizyka.przyrost({a['Q']}, 1, 1.5, false), fizyka.przyrost({a['Q']}, 1, 1.5, true), fizyka.praca({b['Q']}, 1.5)]")
    assert dT1 == pytest.approx(100 / (1.5 * 8.31)) and dT2 == pytest.approx(100 / (2.5 * 8.31)) and dT1 > dT2
    assert praca == pytest.approx(40) == pytest.approx(8.31 * dT2)


@wymaga_node
def test_powietrze_w_cylindrze_zgodne_z_kluczem_cke():
    """Czerwiec 2023, zadanie 6: iloczyny pV, rozrzut poniżej 5%, spadek temperatury i gęstość 3,93 kg/m³."""
    a, b, c = (CKE[f"2023-czerwiec-6-{i}"]["dane"] for i in (1, 2, 3))
    pV, bez_atmosfery = js("gaz-tlok", f"[{a['pat']}, 0].map(pat => fizyka.iloczyny(pat, {a['dp']}, {a['V']}))")
    assert pV == [67200, 66000, 64800, 66600, 66400]
    r, r0 = js("gaz-tlok", f"[{pV}, {bez_atmosfery}].map(fizyka.rozrzut)")
    assert r == pytest.approx(2400 / 64800) and r < 0.05 < r0
    assert js("gaz-tlok", f"fizyka.gestosc({c['p']}, {c['t']} + 273)") == pytest.approx(3.93, abs=0.005)
    assert c["p"] == a["pat"] + a["dp"][4] == a["pat"] + b["dp"] and c["V"] == a["V"][4]
    # Zawór: bez wymiany ciepła T/T0 = (pat/p)^(2/7); szybki wypływ jest blisko tej granicy, a powolny daleko.
    adiabata = 295 * (1020 / 3320) ** (2 / 7)
    nagly, szybki, powolny = js("gaz-tlok", """[[0.02, 1e9], [%s, 4], [5, 4]].map(([tau, scianki]) => {
        const r = fizyka.rozprezanie(%s, tau, { scianki }); return { min: Math.min(...r.map((q) => q.T)), koniec: r[r.length - 1] }; })""" % (b["tau"], b["dp"]))
    assert nagly["min"] == pytest.approx(adiabata, rel=0.001) and nagly["koniec"]["W"] == pytest.approx(2.5 * 8.31 * (295 - adiabata), rel=0.01)
    assert adiabata < szybki["min"] < 225 < 265 < powolny["min"] < 295


@wymaga_node
def test_prostokatne_cykle_zgodne_z_kluczami_cke():
    maj, czerwiec, grudzien = cykl("2024-maj-8-1"), cykl("2024-czerwiec-6-1"), cykl("2024-grudzien-5-3")
    assert maj["oddane"] == pytest.approx(9.5) and maj["pobrane"] == pytest.approx(11.5)  # 8.1: B
    assert -maj["dU"][3] == pytest.approx(3)  # 8.2: |ΔU41| = 3 p1V1
    T, W, dU = czerwiec["T"], czerwiec["W"], czerwiec["dU"]
    assert T[1] - T[0] < T[2] - T[1] and abs(W[1]) > abs(W[3]) and abs(dU[0]) < abs(dU[2])  # 6.1: <, >, <
    assert cykl("2024-czerwiec-6-2")["sprawnosc"] == pytest.approx(0.2)
    for x in (1.2, 2.45, 3.5, 6):  # 6.3: wzór z zadania
        assert js("gaz-cykl", f"[fizyka.cykl(1, {x}, 2).sprawnosc, fizyka.sprawnoscZeWzoru({x})]") == pytest.approx([(2 * x - 2) / (8 * x - 3)] * 2)
    assert grudzien["W"][1] == pytest.approx(-1.5 * grudzien["W"][3]) and grudzien["Q"][2] == pytest.approx(-3 * grudzien["Q"][0])  # 5.1: PP
    assert grudzien["T"][1] / grudzien["T"][3] == pytest.approx(0.5) and grudzien["sprawnosc"] == pytest.approx(0.12, abs=0.005)


@wymaga_node
def test_cykl_z_wykresu_pt_zgodny_z_kluczem_cke():
    """Maj 2025, zadanie 6: V_B = V1, V_C = 3 V1, V_X = 1,5 V1, |Q_odd| = 5 nRT1."""
    d = CKE["2025-maj-6-2"]["dane"]
    k, x = d["k"], d["pX"]
    assert js("gaz-cykl-pt", f"[[{k}, {k}], [{k}, 1], [{k}, {x}]].map(([T, p]) => fizyka.objetosc(T, p))") == pytest.approx([1, 3, 1.5])
    ab, bc, ca = js("gaz-cykl-pt", f"fizyka.etapy({k})")
    assert ab["dU"] > 0 > ca["Q"] and bc["W"] == pytest.approx(bc["Q"]) and ca["Q"] == pytest.approx(-5)  # 6.1: PFP


@wymaga_node
def test_odcinek_na_wykresie_pv_zgodny_z_kluczem_cke():
    """Maj 2026, zadanie 6: T proporcjonalna do V², T_B/T_A = 6,25, Q_AB = 2100 J."""
    d = CKE["2026-maj-6-3"]["dane"]
    e, proporcjonalne = js("gaz-odcinek", f"[fizyka.przemiana({d['A']}, {d['B']}), fizyka.proporcjonalne({d['A']}, {d['B']})]")
    assert proporcjonalne and (d["B"][0] / d["A"][0]) ** 2 == e["iloraz"] == pytest.approx(6.25)
    assert (e["W"], e["dU"], e["Q"]) == pytest.approx((525, 1575, 2100))
    assert js("gaz-odcinek", "[[[10, 2], [25, 5]], [[5, 5], [30, 2]], [[25, 6], [30, 1]]].map(([a, b]) => fizyka.temperatura(a, b))") == [
        "rośnie", "najpierw rośnie, potem maleje", "maleje"]


@wymaga_node
@pytest.mark.parametrize("rP,rA,masa", [(120, 1820, 970**3 / 256), (8.5, 18.9, 1), (0.81, 4.81, 1), (5, 5, 1)])
def test_ruch_po_elipsie(rP, rA, masa):
    """Rysowany ruch spełnia prawo grawitacji, prawa Keplera i zachowanie energii, a fazę można odczytać z położenia."""
    w = js("orbita-elipsa", f"""(() => {{
        const [o, GM, d] = [orbita({rP}, {rA}, {masa}), 4 * Math.PI ** 2 * {masa}, 1e-4];
        return [...Array(50).keys()].map((i) => {{
            const f = i / 50, [a, p, b] = [f - d, f, f + d].map((x) => o.stan(x));
            const rozn = (n) => (b[n] - a[n]) / (2 * d * o.T);
            return {{ v: [rozn("x") / p.vx, rozn("y") / p.vy], a: [rozn("vx"), rozn("vy")], g: [-GM * p.x / p.r ** 3, -GM * p.y / p.r ** 3],
                L: p.x * p.vy - p.y * p.vx, E: p.v ** 2 / 2 - GM / p.r, r: [p.r, Math.hypot(p.x, p.y)], faza: o.faza(p.x, p.y), f }};
        }});
    }})()""")
    skala = max(abs(g) for k in w for g in k["g"])
    for k in w:
        assert all(x == pytest.approx(1, rel=1e-3) for x in k["v"] if x is not None and abs(x) > 0.5)
        assert k["a"] == pytest.approx(k["g"], abs=2e-3 * skala)
        assert k["L"] == pytest.approx(w[0]["L"], rel=1e-9) and k["E"] == pytest.approx(w[0]["E"], rel=1e-9)
        assert k["r"][0] == pytest.approx(k["r"][1], rel=1e-9) and (k["faza"] - k["f"] + 0.5) % 1 == pytest.approx(0.5, abs=1e-9)
    assert w[0]["r"][0] == pytest.approx(rP) and w[25]["r"][0] == pytest.approx(rA)


@wymaga_node
def test_orbity_eliptyczne_zgodne_z_kluczami_cke():
    """S2 (maj 2023), satelita E (czerwiec 2024), Chiron (maj 2025) i planetoida R (maj 2026)."""
    d = {k: CKE[k]["dane"] for k in CKE if CKE[k]["nazwa"] == "orbita-elipsa"}
    s2, e, c, r = (d[k] for k in ("2023-maj-5-3", "2024-czerwiec-4-3", "2025-maj-5-3", "2026-maj-5-4"))
    rA = r["PA"] - r["rP"]
    w = js("orbita-elipsa", f"""{{
        S2: [fizyka.ilorazPredkosci({s2['rP']}, {s2['rA']}), fizyka.masa({s2['rP']}, {s2['rA']}, {s2['T']})],
        C: [fizyka.okres({c['rP']}, {c['rA']}), fizyka.wspolnyPunkt({c['rP']}, {c['rA']}), fizyka.ilorazPredkosci({c['rP']}, {c['rA']})],
        R: [fizyka.okres({r['rP']}, {rA}), fizyka.predkosc({r['rP']}, {rA}, {r['rP']}), fizyka.predkosc({r['rP']}, {rA}, {rA}), fizyka.predkoscA(43.29, {r['rP']}, {rA}), fizyka.ilorazPrzyspieszen({r['rP']}, {rA})],
        E: [...Array(101).keys()].map((i) => fizyka.satelita({e['rP']}, {e['rA']}, orbita({e['rP']}, {e['rA']}).stan(i / 100).r)),
        lata: [lata(50.7), lata(22), lata(4.71), lata(12.2)] }}""")
    assert w["S2"][0] == pytest.approx(15.2, abs=0.05) and round(w["S2"][1] / 1e6, 1) == 3.6
    assert round(w["C"][0]) == 51 and w["C"][1] is False and w["C"][2] == pytest.approx(18.9 / 8.5)
    assert round(w["R"][0], 1) == 4.7 and w["R"][1] == pytest.approx(43.29, abs=0.01)
    assert round(w["R"][2], 1) == round(w["R"][3], 1) == 7.3 and w["R"][4] == pytest.approx((4.81 / 0.81) ** 2)
    # PPP: najmniejsza energia potencjalna i największe przyspieszenie w P (faza 0), najmniejsza kinetyczna w A (faza 0,5).
    ep, ek, a = ([x[n] for x in w["E"]] for n in ("Ep", "Ek", "a"))
    assert ep.index(min(ep)) in (0, 100) and a.index(max(a)) in (0, 100) and ek.index(min(ek)) == 50
    assert w["lata"] == ["51 lat", "22 lata", "4,7 roku", "12 lat"]


@wymaga_node
def test_orbity_kolowe_zgodne_z_kluczami_cke():
    """Księżyce Jowisza (czerwiec 2023), satelity C i D (czerwiec 2024), S_A i S_B (grudzień 2024), wzór z maja 2023, 5.4."""
    k, m, c, g = (CKE[i]["dane"] for i in ("2023-czerwiec-8-1", "2023-czerwiec-8-3", "2024-czerwiec-4-2", "2024-grudzien-4-3"))
    promienie, iloraz, masa, ksiezyce, vD, TC, TB, F, W, zmiany = js("orbita-kolowa", f"""[
        ["TI", "TE", "TG", "TK"].map((n) => fizyka.promien({json.dumps(k)}[n])), fizyka.ilorazPromieni({k['TG']}, {k['TI']}),
        fizyka.masa({m['rE'] * 1e5}, {m['TE']}), WIDOKI.masa.wykres.inne.map(([, r, T]) => fizyka.masa(r * 1e5, T)),
        fizyka.ilorazPredkosci({CKE['2024-czerwiec-4-1']['dane']['rD']}, 1), fizyka.ilorazOkresow({c['rC']}, {c['rD']}),
        fizyka.ilorazOkresow({g['rB']}, {g['rA']}), fizyka.ilorazSil({g['rA']}, {g['rB']}), fizyka.praca({g['rA']}, {g['rB']}),
        ["Ek", "Ep"].map((n) => {g['rA']} * (fizyka.energia({g['rB']})[n] - fizyka.energia({g['rA']})[n]))]""")
    assert promienie == sorted(promienie) and round(iloraz, 1) == 2.5  # r_I < r_E < r_G < r_K
    assert round(masa / 1e27, 2) == 1.90 and all(x == pytest.approx(masa, rel=0.01) for x in ksiezyce)
    assert vD == pytest.approx(1 / 3) and round(TC, 2) == 0.30 and c["rC"] / c["rD"] == pytest.approx(0.45)
    assert TB == pytest.approx(27**0.5) and F == pytest.approx(9) and W == pytest.approx(1 / 3) and sum(zmiany) == pytest.approx(W)
    d = CKE["2023-maj-5-4"]["dane"]
    assert js("orbita-dwa-centra", f"fizyka.ilorazMas({d['a1']}, fizyka.okres({d['a1']}, {d['M1']}), {d['a2']}, fizyka.okres({d['a2']}, {d['M2']}))") == pytest.approx(d["M1"] / d["M2"])


@wymaga_node
def test_ziemia_i_ksiezyc_zgodne_z_kluczem_cke():
    """Maj 2024, zadanie 5: |ZS|/|SK| = 1/81,28, a punkt równowagi leży 346 000 km od środka Ziemi."""
    d = CKE["2024-maj-5-2"]["dane"]
    (zs, sk), x, (fz, fk) = js("orbita-ziemia-ksiezyc", f"(x => [fizyka.odSrodkaMasy({d['d']}, {d['k']}), x, fizyka.sily(x, {d['d']}, {d['k']})])(fizyka.punktRownowagi({d['d']}, {d['k']}))")
    assert zs / sk == pytest.approx(1 / 81.28) and zs + sk == pytest.approx(384.4)
    assert round(x) == 346 and fz == pytest.approx(fk)


@wymaga_node
def test_walce_na_rowni_zgodne_z_kluczem_cke():
    """Maj 2025, zadanie 2: odpowiedzi PPF oraz a = g·sin β / (1 + k₂); ruch liczony niezależnie z równań dynamiki."""
    d = CKE["2025-maj-2-2"]["dane"]
    beta, w = math.radians(d["beta"]), d["w"]
    k1, k2, v1, v2, a, T, obr, pelny, obrecz = js("walec-rownia", f"""(([k1, k2], b) => [k1, k2, fizyka.predkosc(b, k1, 2), fizyka.predkosc(b, k2, 2),
        fizyka.przyspieszenie(b, k2), fizyka.tarcie(1, b, k2), fizyka.udzialObrotowy(k2), fizyka.k(0), fizyka.k(1)])([0, {w}].map(fizyka.k), {beta})""")
    # Moment bezwładności jako suma cienkich pierścieni o masie proporcjonalnej do promienia.
    r = [w + (1 - w) * (i + 0.5) / 2000 for i in range(2000)]
    assert k2 == pytest.approx(sum(x**3 for x in r) / sum(r), rel=1e-5) and (pelny, obrecz) == (0.5, 1)
    energia = [v**2 / 2 * (1 + k) for v, k in ((v1, k1), (v2, k2))]
    assert k2 > k1 and energia[0] == pytest.approx(energia[1]) == pytest.approx(9.81 * 2 * math.sin(beta)) and v1 > v2  # P, P, F
    assert a == pytest.approx(9.81 * math.sin(beta) / (1 + k2))
    assert a == pytest.approx(9.81 * math.sin(beta) - T) and k2 * a == pytest.approx(T)  # oba równania ruchu dla m = 1, R = 1
    assert obr == pytest.approx((k2 * v2**2 / 2) / energia[1])


@wymaga_node
def test_walec_na_poziomie_zgodny_z_kluczami_cke():
    """Maj 2024, zadanie 2 (iloraz 2/3, a = 2 m/s²) i grudzień 2024, zadanie 3 (5 m/s, 2,5√2 m/s, Tx = F/3)."""
    m, g = CKE["2024-maj-2-2"]["dane"], CKE["2024-grudzien-3-2"]["dane"]
    v = CKE["2024-grudzien-3-1"]["dane"]["v"]
    (post, obr), a, T, A, B, C, Tx, reszty = js("walec-poziom", f"""[fizyka.energie({m['m']}, fizyka.k(0), 1.7), fizyka.przyspieszenie({m['F']}, {m['m']}, 0.5), fizyka.tarcie({m['F']}, 0.5),
        ...[0, Math.PI / 2, Math.PI].map((kat) => Math.hypot(...fizyka.predkoscPunktu({v}, kat))), fizyka.tarcie({g['F']}, 0.5, {g['h']}),
        [0, 0.3, 0.5, 1].flatMap((h) => [0.5, 0.9].map((k) => {{
            const [ma, T] = [7 * fizyka.przyspieszenie(20, 7, k, h), fizyka.tarcie(20, k, h)];
            return [ma - (20 + T), k * ma - (h * 20 - T)];
        }}))]""")
    assert post / (post + obr) == pytest.approx(2 / 3) and a == pytest.approx(2) and T == pytest.approx(-10)
    assert A == pytest.approx(5) and B == pytest.approx(2.5 * 2**0.5) and C == pytest.approx(0, abs=1e-12)
    assert Tx == pytest.approx(g["F"] / 3) and all(abs(x) < 1e-9 for r in reszty for x in r)  # równania obu ruchów


@wymaga_node
def test_walec_na_stole_zgodny_z_kluczem_cke():
    """Maj 2023, zadanie 3: odpowiedzi PPF oraz a = ⅖g dla równych mas."""
    d = CKE["2023-maj-3-2"]["dane"]
    a, ukl = js("walec-stol", f"""[fizyka.przyspieszenie({d['mw']}, {d['mc']}), [[1, 1], [2, 2], [0.5, 2], [2, 0.5]].map(([w, c]) =>
        ({{ w, c, a: fizyka.przyspieszenie(w, c), ...fizyka.sily(w, c), E: fizyka.energie(w, c, 0.45) }}))]""")
    assert a == pytest.approx(0.4 * 9.81) and ukl[1]["a"] == pytest.approx(a)
    for u in ukl:
        assert u["w"] * u["a"] == pytest.approx(u["F"] - u["T"]) and u["w"] * u["a"] / 2 == pytest.approx(u["T"])
        assert u["c"] * u["a"] == pytest.approx(u["c"] * 9.81 - u["F"])
        ciezarek, post, obr = u["E"]
        assert post == pytest.approx(2 * obr) and ciezarek > 0  # drugie zdanie: P, trzecie: F
        assert ciezarek + post + obr == pytest.approx(u["c"] * 9.81 * 0.45)


@wymaga_node
def test_bloczek_zgodny_z_kluczem_cke():
    """Maj 2026, zadanie 3: w spoczynku F = mc·g (odpowiedź A), a dla a = ½g F = ½g(mc − ½mw)."""
    d = CKE["2026-maj-3-2"]["dane"]
    mc, mw = d["mc"], d["mw"]
    spoczynek, F, Fn, a = js("walec-bloczek", f"""(F => [fizyka.sila({mc}, {mw}, 0), F, fizyka.napiecie({mc}, G / 2), fizyka.przyspieszenie({mc}, {mw}, F)])(fizyka.sila({mc}, {mw}, {d['p']} * G))""")
    assert spoczynek == pytest.approx(mc * 9.81) and F == pytest.approx(9.81 / 2 * (mc - mw / 2))
    assert a == pytest.approx(9.81 / 2) and mw / 2 * a == pytest.approx(Fn - F) and mc * a == pytest.approx(mc * 9.81 - Fn)


@wymaga_node
def test_belka_z_klockami_zgodna_z_kluczem_cke():
    """Czerwiec 2023, zadanie 3: masa ciężarka C to 56 g, a odpowiedzi w 3.2 to PFP."""
    d = CKE["2023-czerwiec-3-1"]["dane"]
    r = lambda **zmiany: f"fizyka.roznica({json.dumps({**d, **zmiany})})"
    mc, *z = js("belka-klocki", f"""[fizyka.masaC({json.dumps(d)}), {r()}, {r(m=152)}, {r(ro=0, mC=0)}, {r(mC=0)}, {r(mC=0, xA=5)},
        {r(mC=0, s=3)}, {r(mC=0, s=-4)}, {r(ro=0.75, mC=42)}]""")
    rowne, inna_masa, etap1, bez_c, blizej, do_b, do_a, rzadsza = z
    assert mc == 56
    assert [rowne, inna_masa, etap1, blizej, do_a, rzadsza] == pytest.approx([0] * 6)  # zdania 1 i 3: P
    assert do_b > bez_c > 0  # zdanie 2: F, przesunięcie O w stronę B zwiększa przewagę A


@wymaga_node
def test_belka_na_podporach_zgodna_z_kluczem_cke():
    """Czerwiec 2024, zadanie 2: FA = 470,4 N w dół, FB = 1646,4 N w górę."""
    d = CKE["2024-czerwiec-2-2"]["dane"]
    F, srodek, dalej, obrot = js("belka-podpory", f"""[...[{d['d']}, 1.4, 2.8].map((d) => fizyka.sily({d['m']}, {d['l']}, d, {d['g']})), fizyka.obrot({d['l']}, {d['d']}, {d['g']}, 0)]""")
    assert F["A"] == pytest.approx(-470.4) and F["B"] == pytest.approx(1646.4) and F["Q"] == pytest.approx(1176)
    assert srodek["A"] == pytest.approx(0) and dalej["A"] == pytest.approx(dalej["B"]) and obrot > 0


@wymaga_node
def test_doppler_dla_dzwieku_zgodny_z_kluczami_cke():
    """Maj 2024, zadanie 4 (PPP, v ≈ 31 m/s) i czerwiec 2024, zadanie 5 (FPF)."""
    d = CKE["2024-maj-4-2"]["dane"]
    v, iloraz, fB, fA, lA = js("doppler-dzwiek", f"""[fizyka.predkosc(1.2, {d['vd']}), fizyka.dlugosc(-{d['v0']}, {d['vd']}) / fizyka.dlugosc({d['v0']}, {d['vd']}),
        [50, 30, 10].map((v) => fizyka.czestotliwosc(-v, 340)), [50, 30, 10].map((v) => fizyka.czestotliwosc(v, 340)), [50, 30, 10].map((v) => fizyka.dlugosc(v, 340))]""")
    assert v == pytest.approx(340 / 11) and round(v) == 31 and iloraz == pytest.approx(1.2, abs=1e-3)
    assert fB == sorted(fB) and max(fB) < 1  # coraz wolniej: B słyszy coraz wyższy dźwięk, zawsze niższy od f0
    assert fA == sorted(fA, reverse=True) and min(fA) > 1 and lA == sorted(lA)


@wymaga_node
def test_grzbiety_na_rysunku_zgodne_ze_wzorami_dopplera():
    """Odstępy i chwile dotarcia narysowanych grzbietów dają długość fali i częstotliwość ze wzorów, także po hamowaniu."""
    odstepy, wzory, okresy = js("doppler-dzwiek", """(() => {
        const [r, T] = [fizyka.ruch(60, 10, 10), FALA.L0 / FALA.C];
        const x = (t) => 150 + r.droga(t) * FALA.C / 340;
        const g = (t) => grzbiety(t, T, x), L = FALA.L0;
        const [a, b] = [g(0), g(14)];
        const okres = (X, v) => { const t = 14, d = 1e-3; return d / (chwilaWyslania(t, X, x) - chwilaWyslania(t - d, X, x)); };
        return [[a, b].flatMap(([p, q]) => [(q[0] + q[1] - p[0] - p[1]) / L, (p[0] - p[1] - q[0] + q[1]) / L]),
            [fizyka.dlugosc(60, 340), fizyka.dlugosc(-60, 340), fizyka.dlugosc(10, 340), fizyka.dlugosc(-10, 340)],
            [okres(604) - fizyka.dlugosc(10, 340), okres(36) - fizyka.dlugosc(-10, 340)]];
    })()""")
    assert odstepy == pytest.approx(wzory) and okresy == pytest.approx([0, 0], abs=1e-6)


@wymaga_node
def test_doppler_dla_sondy_zgodny_z_kluczem_cke():
    """Maj 2023, zadanie 4: D (2,99925 GHz), λ = 0,10 m i λZ > λźr, v = 75 km/s."""
    d = CKE["2023-maj-4-4"]["dane"]
    df = CKE["2023-maj-4-2"]["dane"]["df"] * 1e3
    lam, v, scisla, zmiana, iloraz = js("doppler-sonda", f"""[fizyka.dlugosc(3e9), fizyka.predkosc(3e9, {df}), fizyka.predkoscScisla(3e9, 3e9 - {df}),
        fizyka.zmiana({d['f']}e9, {d['v']}e3), fizyka.iloraz({d['v']}e3 / 3e8)]""")
    assert lam == pytest.approx(0.1) and v == pytest.approx(75e3) and scisla == pytest.approx(75e3, rel=2e-4)
    assert zmiana == pytest.approx(df) and 3 * iloraz == pytest.approx(2.99925, abs=1e-6)


@wymaga_node
def test_drgania_pomiar_g_zgodny_z_kluczem_cke():
    """Czerwiec 2023, zadanie 4: n = 20 i g ≈ 9,8 m/s²; wynik nie zależy od masy ani od sprężyny."""
    d, e = CKE["2023-czerwiec-4-1"]["dane"], CKE["2023-czerwiec-4-2"]["dane"]
    n, pelne, g, x, T, inne = js("drgania-pomiar", f"""[fizyka.liczbaDrgan({d['tn']}, {d['T']}), fizyka.pelne({d['tn']}, {d['T']}), fizyka.przyspieszenie(7.8, 0.56),
        fizyka.wydluzenie({e['m']}, {e['k']}, 9.82), fizyka.okres({e['m']}, {e['k']}),
        [[50, 20, 9.82], [150, 10, 9.82], [100, 12.6, 1.6]].map(([m, k, g]) => fizyka.przyspieszenie(fizyka.wydluzenie(m, k, g), fizyka.okres(m, k)) / g)]""")
    assert n == pytest.approx(20) and pelne == 20 and g == pytest.approx(9.8, abs=0.05)
    assert round(x, 1) == 7.8 and round(T, 2) == 0.56 and inne == pytest.approx([1, 1, 1])


@wymaga_node
def test_drgania_ciezarka_zgodne_z_kluczem_cke():
    """Maj 2024, zadanie 3: FPP, Fs > Fg w punkcie P, 1,92 N w najniższym położeniu."""
    d = CKE["2024-maj-3-3"]["dane"]
    p = CKE["2024-maj-3-2"]["dane"]["p"]
    v, a, sily, bilans = js("drgania-wykres", f"""(() => {{
        const [v, T, m] = [{d['v']}, {d['T']}, {d['m']}], A = -fizyka.wychylenie(0, v, T);
        const t = [0.1, 0.2, 0.3, 0.4, 0.5];
        return [t.map((x) => fizyka.predkosc(x, v, T)), t.map((x) => fizyka.przyspieszenie(x, v, T)), [-A, {p} * A, 0].map((y) => fizyka.sprezystosc(y, m, T)),
            [0.03, 0.17, 0.29].map((x) => fizyka.sprezystosc(fizyka.wychylenie(x, v, T), m, T) - m / 1000 * (G + fizyka.przyspieszenie(x, v, T)))];
    }})()""")
    assert abs(a[1]) > 9 and abs(v[0]) == pytest.approx(abs(v[2])) and abs(a[3]) > abs(a[4]) + 9
    assert sily[0] == pytest.approx(1.92, abs=0.005) and sily[1] > 0.981 and sily[2] == pytest.approx(0.981)
    assert bilans == pytest.approx([0, 0, 0], abs=1e-9)  # II zasada dynamiki w dowolnej chwili


@wymaga_node
def test_drgania_ciala_zgodne_z_kluczem_cke():
    """Czerwiec 2024, zadanie 3: FFP, 0,025 N, 0,3125 Hz, 0,13 m/s."""
    d = CKE["2024-czerwiec-3-2"]["dane"]
    F, f, v08, v, x, a, pochodne = js("drgania-cialo", f"""(() => {{
        const [a, T, m] = [{d['a']}, {d['T']}, {d['m']}], t = [2.4, 2.6, 2.8, 3, 3.2], h = 1e-4;
        const w = (f) => t.map((c) => Math.abs(f(c, a, T)));
        return [fizyka.silaMax(m, a), fizyka.czestotliwosc(T), fizyka.predkosc(0.8, a, T), w(fizyka.predkosc), w(fizyka.wychylenie), w(fizyka.przyspieszenie),
            t.flatMap((c) => [(fizyka.wychylenie(c + h, a, T) - fizyka.wychylenie(c - h, a, T)) / (2 * h) - fizyka.predkosc(c, a, T), (fizyka.predkosc(c + h, a, T) - fizyka.predkosc(c - h, a, T)) / (2 * h) - fizyka.przyspieszenie(c, a, T)])];
    }})()""")
    assert F == pytest.approx(0.025) and f == pytest.approx(0.3125) and round(v08, 2) == 0.13
    assert v == sorted(v, reverse=True) and x == sorted(x) and a == sorted(a)
    assert pochodne == pytest.approx([0] * 10, abs=1e-7)


@wymaga_node
def test_poprzeczka_w_polu_zgodna_z_kluczem_cke():
    """Czerwiec 2023, zadanie 5: U = 0,12 V, P = 7,2 mW, a prędkość ustala się na 1,5 m/s, gdy siły się równoważą."""
    U, P, R, F, vk, v, droga = js("magnes-poprzeczka", """(() => { const R = fizyka.opor(3, 6), F = fizyka.sila(0.2, 0.4, 1.5, R);
        return [fizyka.napiecie(0.2, 0.4, 1.5), fizyka.moc(0.2, 0.4, 1.5, 3, 6), R, F, fizyka.predkoscKoncowa(F, 0.2, 0.4, R), fizyka.ruch(30, 1.5, 1.5)[0],
            (fizyka.ruch(2.001, 1.5, 1.5)[1] - fizyka.ruch(1.999, 1.5, 1.5)[1]) / 0.002 - fizyka.ruch(2, 1.5, 1.5)[0]]; })()""")
    assert U == pytest.approx(0.12) and P == pytest.approx(7.2e-3) and R == pytest.approx(2)
    assert vk == pytest.approx(1.5) and v == pytest.approx(1.5) and F * 1.5 == pytest.approx(P) and droga == pytest.approx(0, abs=1e-6)


@wymaga_node
def test_proton_na_polokregach_zgodny_z_kluczem_cke():
    """Maj 2023, zadanie 7: PFF, prędkość stała tylko dla siły prostopadłej, B_CD = 0,6 T, tor kończy się w punkcie D."""
    B, konce, dosrodkowa, v90, v60, v120, okrag = js("magnes-proton", """(() => { const t = fizyka.tor(1, 1);
        return [PROMIENIE.map((_, i) => fizyka.indukcja(i, 0.2)), t.map((l) => l.x0 + 2 * l.s * l.r),
            t.flatMap((l) => [0.3, 1.5, 2.8].map((f) => { const p = fizyka.punkt(l, f); return [p.v[1] - p.n[0], -p.v[0] - p.n[1]]; })).flat(),
            ...[90, 60, 120].map((k) => fizyka.pchanie(k * RAD, Math.PI / 2)[3]), fizyka.pchanie(90 * RAD, Math.PI / 2).slice(0, 2)]; })()""")
    assert B == pytest.approx([0.2, 0.24, 0.3, 0.4, 0.6]) and konce == pytest.approx([3, -2, 2, -1, 1])
    assert dosrodkowa == pytest.approx([0] * 30, abs=1e-12)  # q·v × B dla pola przed płaszczyznę wskazuje środek
    assert v90 == pytest.approx(1) and v60 > 1.5 and v120 < 0.5 and okrag == pytest.approx([1, 1], abs=1e-4)


@wymaga_node
def test_pradnica_zgodna_z_kluczem_cke():
    """Grudzień 2024, zadanie 6: prąd od A do B, I_max = 3,4 A, T = 0,02 s, I(0) = I_max, 28,8 V."""
    Im, T, I0, U, zwroty = js("magnes-pradnica", """[fizyka.amplituda(24) / 10, fizyka.okres(100), fizyka.chwilowe(3.4, 100, 0), fizyka.skuteczne(24, 100, 120),
        [fizyka.zwrot(0, 1, 1), fizyka.zwrot(Math.PI / 2, 1, 1), fizyka.zwrot(Math.PI, 1, 1), fizyka.zwrot(0, -1, 1), fizyka.zwrot(0, -1, -1)]]""")
    assert round(Im, 1) == 3.4 and T == pytest.approx(0.02) and I0 == pytest.approx(3.4) and U == pytest.approx(28.8)
    assert zwroty == [1, 0, -1, -1, 1]


@wymaga_node
def test_pole_przewodnika_i_okres_elektronu_zgodne_z_kluczami_cke():
    """Maj 2025, zadanie 8: prąd za płaszczyznę, B2 w dół, 2 kratki. Maj 2026, zadanie 9: T = 2,10 · 10⁻⁸ s."""
    b, k1, k2 = js("magnes-przewodnik", "[fizyka.indukcja(8, 4), fizyka.kierunek(0, -1, -1), fizyka.kierunek(1, 0, -1)]")
    assert b == 2 and k1 == pytest.approx([-1, 0]) and k2 == pytest.approx([0, -1])
    T, r = js("magnes-elektron", "[fizyka.okres(1.7), fizyka.promien(5, 1.7)]")
    assert T == pytest.approx(2.10e-8, abs=5e-11) and 2 * math.pi * r / 100 / 5e6 == pytest.approx(T)


@wymaga_node
def test_zarowka_zgodna_z_kluczem_cke():
    """Maj 2023, zadanie 8: α ≈ 0,005 1/K, T od 2500 K do 2650 K, l ≈ 0,82 m."""
    d = CKE["2023-maj-8-3"]["dane"]
    alfy, R, T, l, krzywa = js("obwod-zarowka", f"""[[600, 900, 1000].map((T) => fizyka.alfa(fizyka.krzywa(T), T)), fizyka.opor(230, 60), fizyka.temperatura(fizyka.opor(230, 60) / 65),
        fizyka.dlugosc({d['R0']}, {d['d']}, {d['ro']}), [300, 1000, 2000, 3600].map((T) => fizyka.krzywa(T))]""")
    assert [round(a, 3) for a in alfy] == [0.005] * 3 and R == pytest.approx(882, abs=0.5)
    assert 2500 <= T <= 2650 and round(T, -1) == 2570 and l == pytest.approx(0.82, abs=0.005)
    assert krzywa == pytest.approx([1, 4.4, 10, 20.3], abs=0.1)  # punkty odczytane z rysunku w arkuszu


@wymaga_node
def test_oporniki_zgodne_z_kluczem_cke():
    """Maj 2024, zadanie 7: FPP, C1, I_A2/I_A1 = 2/3 dla dowolnych U i R."""
    for U, R in [(6, 10), (12, 5), (3, 20)]:
        przed, po = js("obwod-oporniki", f"[fizyka.prady({U}, {R}, {R}, {R}), fizyka.prady({U}, {R}, {R}, {R}, true)]")
        assert przed["gora"] < przed["A"] and przed["gora"] < przed["dolna"]
        assert przed["dolna"] == po["dolna"] and po["A"] / przed["A"] == pytest.approx(2 / 3)


@wymaga_node
def test_bateria_zgodna_z_kluczem_cke():
    """Czerwiec 2024, zadanie 9: najlepsza prosta przecina wszystkie odcinki niepewności, r = 0,3 Ω, SEM = 9,0 V."""
    d = CKE["2024-czerwiec-9-2"]["dane"]
    (b, a), tak, zle, (r, E), prad = js("obwod-bateria", f"""(() => {{ const [I, U] = [{d['I']}, {d['U']}], [b, a] = fizyka.dopasowanie(I, U);
        return [[b, a], fizyka.przecina(b, a, I, U, 0.3), fizyka.przecina(9.5, a, I, U, 0.3), fizyka.bateria(5, 7.5, 10, 6), fizyka.prad(9, 0.3, {d['R']})]; }})()""")
    assert all(tak) and not all(zle) and b == pytest.approx(9.116, abs=0.001) and a == pytest.approx(-0.3174, abs=0.001)
    assert r == pytest.approx(0.3) and E == pytest.approx(9) and prad == pytest.approx(5)


@wymaga_node
def test_ladunki_w_kwadracie_zgodne_z_kluczami_cke():
    """Maj 2024, zadanie 6: 2kq/a² w stronę Q2. Maj 2026, zadanie 7: rysunek A i (√2 − ½)kQ/a²."""
    wzor = """(nazwa, Q, lista, mnoznik) => fizyka.suma(lista.map((i) => fizyka.natezenie(Q[i], UKLADY[nazwa].Q[i], UKLADY[nazwa].punkt))).map((c) => c * mnoznik)"""
    S, F, P = js("ladunki-kwadrat", f"""((w) => [w("srodek", {CKE['2024-maj-6']['dane']['Q']}, [0, 1, 2], 1), w("sila", {CKE['2026-maj-7-1']['dane']['Q']}, [0, 1], 1),
        w("pole", {CKE['2026-maj-7-2']['dane']['Q']}, [0, 1, 2], 1)])({wzor})""")
    assert S == pytest.approx([math.sqrt(2), -math.sqrt(2)]) and math.hypot(*S) == pytest.approx(2)  # w prawo i w dół, do Q2
    assert F[0] < 0 < F[1] and abs(F[0]) > F[1]  # w lewo i trochę w górę
    assert P[0] == pytest.approx(-P[1]) and P[0] > 0 and math.hypot(*P) == pytest.approx(math.sqrt(2) - 0.5)


@wymaga_node
def test_przyciagana_kulka_zgodna_z_kluczem_cke():
    """Czerwiec 2024, zadanie 8: siła rośnie (A1), W = 20 μJ, v_B ≈ 0,089 m/s; ruch spełnia zasadę zachowania energii."""
    FA, FB, W, v, r, pole, predkosc = js("ladunki-kulki", """(() => { const [rA, C, m] = [0.1, 2e-6, 0.005], n = 2000, h = 1e-4;
        const r = [0, 0.5, 1, 1.4].map((t) => fizyka.polozenie(rA, t, C, m));
        let pole = 0; for (let i = 0; i < n; i++) pole += fizyka.sila(0.05 + ((i + 0.5) * 0.05) / n, C) * (0.05 / n);
        return [fizyka.sila(0.1, C), fizyka.sila(0.05, C), fizyka.praca(rA, 0.05, C), fizyka.predkosc(rA, 0.05, C, m), r, pole,
            (fizyka.polozenie(rA, 1 - h, C, m) - fizyka.polozenie(rA, 1 + h, C, m)) / (2 * h) - fizyka.predkosc(rA, r[2], C, m)]; })()""")
    assert FA == pytest.approx(2e-4) and FB == pytest.approx(8e-4) and W == pytest.approx(20e-6) and pole == pytest.approx(W, rel=1e-4)
    assert round(v, 3) == 0.089 and r == sorted(r, reverse=True) and r[0] == pytest.approx(0.1) and predkosc == pytest.approx(0, abs=1e-5)


@wymaga_node
def test_swiatlo_w_krazku_zgodne_z_kluczem_cke():
    """Maj 2023, zadanie 9: γpad = β < γzał = α, a v ≈ 1,8 · 10⁸ m/s niezależnie od kąta padania."""
    o, wyjscie, v = js("swiatlo-krazek", """[fizyka.odcinki(60 * RAD, 1.625, 9), [30, 60, 75].map((a) => fizyka.wyjscie(fizyka.zalamanie(a * RAD, 1.625), 1.625) / RAD),
        [30, 60, 75].map((a) => { const o = fizyka.odcinki(a * RAD, 1.625, 9); return fizyka.predkosc(o.BC, o.BD); })]""")
    assert [round(o[k], 1) for k in ("AC", "BC", "BD")] == [4.5, 7.8, 4.8] and o["AD"] == pytest.approx(7.7, abs=0.15)
    assert wyjscie == pytest.approx([30, 60, 75]) and v == pytest.approx([v[0]] * 3) and round(v[0], 1) == 1.8


@wymaga_node
def test_kula_i_polaryzatory_zgodne_z_kluczami_cke():
    """Maj 2026, zadanie 8: φ = 83,6°, B2. Maj 2025, zadanie 9: PPP dla 45°."""
    k, w, czesci, calk = js("swiatlo-kula", "[fizyka.graniczny(1.5, 1) / RAD, fizyka.graniczny(1.5, 1.33) / RAD, [fizyka.czesc(1.5, 1), fizyka.czesc(1.5, 1.33)], Number.isNaN(fizyka.zalamanie(42 * RAD, 1.5, 1))]")
    assert 2 * k == pytest.approx(83.6, abs=0.05) and w > k and czesci[1] > czesci[0] and calk
    assert czesci[0] == pytest.approx((1 - math.cos(math.radians(2 * k))) / 2)
    E2, (I, I1, I2) = js("swiatlo-polaryzator", "[fizyka.amplituda(45 * RAD), fizyka.natezenia(45 * RAD)]")
    assert 1 / E2 == pytest.approx(math.sqrt(2)) and I1 == pytest.approx(2 * I2) and I == pytest.approx(4 * I2)


@wymaga_node
def test_fala_na_granicy_zgodna_z_kluczami_cke():
    """Maj 2025, zadanie 3: A3 i rysunek C (13,6°). Maj 2026, zadanie 4.4: fala skręca do prostopadłej, λ1/λ2 = 2."""
    l1, l2, g, calk, b = js("fala-granica", "[fizyka.dlugosc(340, 40), fizyka.dlugosc(1450, 40), fizyka.graniczny(340, 1450) / RAD, Number.isNaN(fizyka.zalamanie(45 * RAD, 340, 1450)), fizyka.zalamanie(45 * RAD, 2, 1) / RAD]")
    assert l2 > l1 and g == pytest.approx(13.6, abs=0.05) and calk
    assert b < 45 and math.sin(math.radians(b)) == pytest.approx(math.sin(math.radians(45)) / 2)


@wymaga_node
def test_glosniki_i_fala_plaska_zgodne_z_kluczami_cke():
    """Maj 2025, zadanie 4: 3,2 · 10⁻⁵ W/m², osłabienie. Maj 2026, zadanie 4: 1,3 · 10⁵ Hz; za wąską szczeliną półokręgi co λ."""
    I, l, x, a = js("fala-glosniki", "(() => { const l = fizyka.dlugosc(340, 850), x = fizyka.roznica(10.5, 11.5, l); return [fizyka.natezenie(40, 10), l, x, fizyka.amplituda(x)]; })()")
    assert I == pytest.approx(31.8, abs=0.05) and l == pytest.approx(0.4) and x == pytest.approx(2.5) and a == pytest.approx(0, abs=1e-9)
    f, waska, szeroka, odstep = js("fala-plaska", """(() => { const m = (x, y, d) => Math.hypot(...fizyka.zaSzczelina(x, y, d)), q = (x) => Math.atan2(...fizyka.zaSzczelina(x, 0, 0.3).reverse());
        const bok = (d) => m(5 * Math.cos(1), 5 * Math.sin(1), d) / m(5, 0, d); return [fizyka.czestotliwosc(0.07, 9), bok(0.3), bok(6), Math.cos(q(4) - q(3))]; })()""")
    assert f == pytest.approx(1.29e5, rel=0.005) and waska > 0.5 and szeroka < 0.25 and odstep == pytest.approx(1, abs=1e-3)
