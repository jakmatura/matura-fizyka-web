"""Wersja webowa: komplet plików i ta sama logika co w Pythonie."""

import json
import re
import shutil
import subprocess

import pytest

from matura.animacje import CKE
from matura.arkusz_probny import PUNKTY_ARKUSZA
from matura.baza import wczytaj
from matura.generator import na_liczbe, poprawna
from matura.postepy import podsumowanie
from matura.strona_web import ADRES, KORZEN, dane, pliki_danych, zbuduj
from matura.szablony import SZABLONY

wymaga_node = pytest.mark.skipif(not shutil.which("node"), reason="brak Node")


@pytest.fixture(scope="module")
def strona(tmp_path_factory):
    return zbuduj(tmp_path_factory.mktemp("strona") / "dist", warianty=4)


def node(kod, *pliki):
    zrodla = "\n".join((KORZEN / "web" / p).read_text(encoding="utf-8") for p in pliki)
    wynik = subprocess.run(["node"], input=f"{zrodla}\n{kod}", check=True, capture_output=True, text=True, encoding="utf-8")
    return json.loads(wynik.stdout)


def test_strona_jest_kompletna(strona):
    d, zycie = (json.loads((strona / f"{n}.json").read_text(encoding="utf-8")) for n in ("zadania", "zycie"))
    d["nowe"] += zycie
    assert [s["id"] for s in d["nowe"]] == list(SZABLONY)
    assert len(d["cke"]) == len(wczytaj(KORZEN / "data" / "zadania.json"))
    for z in d["cke"]:
        assert all((strona / "obrazy" / o).exists() for o in z["obrazy"] + z["obrazy_rozwiazania"])
    assert {z["id"] for z in d["cke"] if "animacja" in z} == set(CKE)
    for z in [*d["cke"], *(z for s in d["nowe"] for z in s["zadania"])]:
        assert "animacja" not in z or (strona / "animacje" / f"{z['animacja']['nazwa']}.html").exists()
        assert "rysunek" not in z or (strona / "rysunki" / z["rysunek"]).exists()
    pliki = json.loads(re.search(r"const PODSTAWA = (\[.*?\]);", (strona / "sw.js").read_text(encoding="utf-8")).group(1))
    assert not any("WERSJA_PLIKOW" in p.read_text(encoding="utf-8") for p in strona.glob("*.*s")) and "WERSJA_PLIKOW" not in (strona / "index.html").read_text(encoding="utf-8")
    assert {"zadania.json", "zycie.json"} <= set(pliki) and "sitemap.xml" not in pliki and all((strona / p).exists() for p in pliki)


def test_wyszukiwarka_moze_przeczytac_strone(strona):
    index, robots, mapa = ((strona / p).read_text(encoding="utf-8") for p in ("index.html", "robots.txt", "sitemap.xml"))
    assert "noindex" not in index and f'<link rel="canonical" href="{ADRES}">' in index
    assert "Disallow: /\n" not in robots and f"Sitemap: {ADRES}sitemap.xml" in robots and f"<loc>{ADRES}</loc>" in mapa
    naglowek = re.search(r"<h1>.*?</h1>", index).group(0)
    assert naglowek in (strona / "aplikacja.js").read_text(encoding="utf-8")
    assert all("noindex,indexifembedded" in p.read_text(encoding="utf-8") for p in (strona / "animacje").glob("*.html"))
    # Google czyta tylko pierwsze 2 MB każdego pliku, a ucięty JSON zatrzymałby całą stronę.
    rozmiary = [len(t.encode()) for t in pliki_danych(dane()).values()] + [p.stat().st_size for p in strona.rglob("*.*") if p.suffix in (".html", ".js", ".css")]
    assert max(rozmiary) < 2_000_000


def test_nie_nadpisuje_obcego_katalogu(tmp_path):
    (tmp_path / "wazne.txt").write_text("x")
    with pytest.raises(ValueError):
        zbuduj(tmp_path)
    assert (tmp_path / "wazne.txt").exists()


@wymaga_node
def test_sprawdzanie_odpowiedzi_jak_w_pythonie():
    teksty = ["3,2", " 3.2 ", "3,2e-7", "3,2*10^-7", "3,2 · 10^(−7)", "1 200", "2x10^3", "-5", ",5", "", "abc", "3,2 m", "1,2,3", "10^3"]
    assert node(f"console.log(JSON.stringify({json.dumps(teksty)}.map(naLiczbe)))", "logika.js") == [na_liczbe(t) for t in teksty]
    pary = [[9.9, 10], [9.8, 10], [9.79, 10], [-10, 10], [1.01e-7, 1e-7]]
    assert node(f"console.log(JSON.stringify({pary}.map(([a, b]) => poprawna(a, b))))", "logika.js") == [poprawna(a, b) for a, b in pary]


@wymaga_node
def test_arkusz_ma_60_punktow_z_calych_zadan():
    cke = dane(1)["cke"]
    arkusze = node(f"const d = {json.dumps(cke)}; console.log(JSON.stringify([1, 2, 3, 4, 5].map(() => ulozArkusz(d).map(g => g.map(z => z.id)))))", "logika.js")
    poz = {z["id"]: z for z in cke}
    for arkusz in arkusze:
        zadania = [poz[i] for g in arkusz for i in g]
        assert sum(z["punkty"] for z in zadania) == PUNKTY_ARKUSZA and len({z["dzial"] for z in zadania}) >= 9
        for g in arkusz:
            numer = {(poz[i]["rok"], poz[i]["sesja"], poz[i]["numer"]) for i in g}
            assert len(numer) == 1 and len(g) == sum((z["rok"], z["sesja"], z["numer"]) in numer for z in cke)


@wymaga_node
def test_podsumowanie_jak_w_pythonie():
    wpisy = [{"id": i, "dzial": d, "punkty": p, "maks": m} for i, d, p, m in [("a", "drgania", 1, 3), ("b", "drgania", 2, 2), ("a", "drgania", 3, 3), ("c", "grawitacja", 0, 4)]]
    for dzialy in ({}, {"c": "drgania"}):  # dział z bazy ma pierwszeństwo przed zapisanym z wynikiem
        oczekiwane = {k: list(v) for k, v in podsumowanie(wpisy, dzialy).items()}
        assert node(f"console.log(JSON.stringify(podsumowanie({json.dumps(wpisy)}, {json.dumps(dzialy)})))", "logika.js") == oczekiwane
    assert oczekiwane == {"drgania": [5, 9]}


@wymaga_node
def test_wszystkie_wzory_i_teksty_sie_skladaja():
    kod = f"""
    const katex = require({json.dumps(str(KORZEN / "web/vendor/katex/katex.min.js"))});
    const bledy = [];
    const wzor = (t) => {{ try {{ return katex.renderToString(t, {{ throwOnError: true, strict: (k) => k === "unicodeTextInMathMode" ? "ignore" : "ignore" }}); }} catch (e) {{ bledy.push([t, e.message]); return ""; }} }};
    for (const s of {json.dumps(dane(4)["nowe"])}) for (const z of s.zadania) {{
        for (const t of [...z.tresc.split("[rysunek]"), z.odpowiedz, ...(z.zasady || []), ...z.rozwiazanie.map(k => k.uzasadnienie)]) {{
            const goly = markdown(t, (w) => (wzor(w), ""));
            if (/[$\\\\]|\\*\\*/.test(goly)) bledy.push([z.id, goly]);
        }}
        z.rozwiazanie.forEach(k => wzor(k.wzor));
        z.wyniki.forEach(w => wzor(w.symbol));
    }}
    console.log(JSON.stringify(bledy));"""
    assert node(kod, "logika.js") == []


@wymaga_node
def test_tekst_nie_staje_sie_kodem_strony():
    assert node('console.log(JSON.stringify(markdown("a <img src=x> **b** $x$", (w) => `[${w}]`)))', "logika.js") == "<p>a &lt;img src=x&gt; <strong>b</strong> [x]</p>"
