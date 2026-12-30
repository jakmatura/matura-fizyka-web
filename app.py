"""Matura z fizyki: GUI. Uruchomienie: ``streamlit run app.py``."""

import json
import os
import random
import sys
import time
from pathlib import Path

import streamlit as st

KATALOG = Path(__file__).parent
sys.path.insert(0, str(KATALOG / "src"))

from matura import animacje, arkusz_probny, generator, postepy  # noqa: E402
from matura.baza import NAZWY_DZIALOW, wczytaj  # noqa: E402
from matura.szablony import SZABLONY  # noqa: E402

DANE = KATALOG / "data"
UCZEN = Path(os.environ.get("MATURA_UCZEN", DANE))  # pliki ucznia; testy podają katalog tymczasowy
POSTEPY = UCZEN / "postepy.json"
WYGENEROWANE = UCZEN / "wygenerowane.json"
ARKUSZ = UCZEN / "arkusz_probny.json"

st.set_page_config(page_title="Matura z fizyki", page_icon="⚛️", layout="centered")
st.html("<style>.katex-display {padding: 4px 0}</style>")


@st.cache_data
def baza_cke(_zmiana):
    return sorted(wczytaj(DANE / "zadania.json"), key=arkusz_probny.kolejnosc)


def egzamin(rok, sesja):
    return f"{ {'grudzien': 'grudzień', 'sierpien': 'sierpień'}.get(sesja, sesja) } {rok}"


def nazwa(z):
    return f"{z['temat']} · {egzamin(z['zrodlo']['rok'], z['zrodlo']['sesja'])}"


def punkty_txt(n):
    if n == 1:
        return "1 punkt"
    return f"{n} punkty" if n in (2, 3, 4) else f"{n} punktów"


def pokaz_obrazy(sciezki):
    for s in sciezki:
        st.image(str(DANE / "obrazy" / s), width="stretch")


def pokaz_animacje(a, dopisek=""):
    st.markdown(f"**Zobacz, dlaczego tak jest.** Zmieniaj dane i patrz, co się dzieje.{dopisek}")
    st.iframe(animacje.strona(a["nazwa"], a["dane"]))


def pokaz_rozwiazanie(z):
    if z.get("obrazy_rozwiazania"):
        pokaz_obrazy(z["obrazy_rozwiazania"])
        if z["id"] in animacje.CKE:
            pokaz_animacje(animacje.CKE[z["id"]], " Animacja jest dodatkiem do rozwiązania i nie pochodzi od CKE.")
        return
    for i, k in enumerate(z["rozwiazanie"], 1):
        numer = "" if z.get("zasady") else f"{i}. "  # zadania z podpunktami mają numery w tytułach kroków
        st.markdown(f"**{numer}{k['krok']}**")
        st.latex(k["wzor"])
        if k["uzasadnienie"]:
            st.markdown(k["uzasadnienie"])
    zamkniete = [
        f"{w['nazwa']} " + "".join(p["opcje"][k][0] for p, k in zip(w["pytania"], w["poprawne"]))
        for w in z.get("wybory", [])
    ]
    st.success("Odpowiedź: " + "; ".join([z["odpowiedz"], *zamkniete]))
    if z.get("animacja"):
        pokaz_animacje(z["animacja"])
    if z.get("zasady"):
        st.markdown("**Zasady oceniania**")
        for zasada in z["zasady"]:
            st.markdown(zasada)


def ocena(z, klucz):
    """Samoocena według schematu punktowania; zapisuje podejście."""
    st.markdown("**Ile punktów za Twoje rozwiązanie?**")
    kolumny = st.columns(z["punkty"] + 1)
    for pkt, kol in enumerate(kolumny):
        if kol.button(str(pkt), key=f"{klucz}-pkt-{pkt}", width="stretch"):
            postepy.zapisz_wynik(POSTEPY, z, pkt)
            st.session_state[f"{klucz}-zapisano"] = pkt
    if f"{klucz}-zapisano" in st.session_state:
        st.caption(f"Zapisano: {st.session_state[f'{klucz}-zapisano']} / {z['punkty']}")


def cwicz_podobne(szablon_id):
    """Przejście do nowego zadania z wybranego szablonu."""
    st.session_state.strona = "Nowe zadania"
    st.session_state.zycie = SZABLONY[szablon_id].zycie
    st.session_state.dzial_nowe = SZABLONY[szablon_id].dzial
    st.session_state.szablon = szablon_id
    losuj_nowe(szablon_id)


def losuj_nowe(szablon_id):
    st.session_state.nowe = generator.generuj(szablon_id, 1, random.randrange(10**9))[0]


def strona_cke(zadania):
    st.title("Zadania CKE")
    wyniki = postepy.ostatnie(postepy.wczytaj_postepy(POSTEPY))
    a, b = st.columns(2)
    dzial = a.selectbox("Dział", [None, *NAZWY_DZIALOW], format_func=lambda d: NAZWY_DZIALOW.get(d, "Wszystkie"))
    sesje = list(dict.fromkeys((z["zrodlo"]["rok"], z["zrodlo"]["sesja"]) for z in zadania))
    sesja = b.selectbox("Egzamin", [None, *sesje], format_func=lambda s: egzamin(*s) if s else "Wszystkie")
    a, b = st.columns(2)
    tekst = a.text_input("Szukaj w treści", placeholder="np. soczewka")
    stan = b.selectbox("Pokaż", ["Wszystkie", "Nierozwiązane", "Do poprawy"])

    def pasuje(z):
        w = wyniki.get(z["id"])
        return (
            (dzial is None or z["dzial"] == dzial)
            and (sesja is None or (z["zrodlo"]["rok"], z["zrodlo"]["sesja"]) == sesja)
            and tekst.lower().strip() in z["tresc"].lower()
            and (stan != "Nierozwiązane" or w is None)
            and (stan != "Do poprawy" or (w is not None and w["punkty"] < w["maks"]))
        )

    lista = [z for z in zadania if pasuje(z)]
    if not lista:
        st.info("Brak zadań dla tych filtrów. Zmień dział, egzamin lub szukany tekst.")
        return

    # Nawigacja zmienia numer pozycji; po zmianie filtrów wracamy na początek.
    ids = [z["id"] for z in lista]
    if st.session_state.get("cke_id") not in ids:
        st.session_state.cke_id = ids[0]

    def przesun(o):
        i = ids.index(st.session_state.cke_id)
        st.session_state.cke_id = ids[(i + o) % len(ids)]

    po_id = {z["id"]: z for z in lista}

    def etykieta(i):
        z, w = po_id[i], wyniki.get(i)
        return f"{nazwa(z)} · {z['punkty']} pkt" + (f" · wynik {w['punkty']}/{w['maks']}" if w else "")

    st.selectbox(f"Zadanie (pasujących: {len(lista)})", ids, key="cke_id", format_func=etykieta)
    a, b, d = st.columns(3)
    a.button("← Poprzednie", on_click=przesun, args=(-1,), width="stretch")
    b.button("Losowe", on_click=lambda: st.session_state.update(cke_id=random.choice(ids)), width="stretch")
    d.button("Następne →", on_click=przesun, args=(1,), width="stretch")

    z = po_id[st.session_state.cke_id]
    st.caption(f"{NAZWY_DZIALOW[z['dzial']]} · {punkty_txt(z['punkty'])} · podstawa programowa: {', '.join(z['wymagania']) or 'brak'}")
    with st.container(border=True):
        pokaz_obrazy(z["obrazy"])
    numer = (z["zrodlo"]["rok"], z["zrodlo"]["sesja"], z["zrodlo"]["numer"])
    wczesniejsze = [x for x in arkusz_probny.grupy(zadania)[numer] if arkusz_probny.kolejnosc(x) < arkusz_probny.kolejnosc(z)]
    if wczesniejsze:
        with st.expander("Wcześniejsze podpunkty tego zadania"):
            for x in wczesniejsze:
                pokaz_obrazy(x["obrazy"][-1:])
    if st.toggle("Pokaż rozwiązanie i zasady oceniania", key=f"rozw-{z['id']}"):
        with st.container(border=True):
            pokaz_rozwiazanie(z)
        ocena(z, z["id"])
    for s in SZABLONY.values():
        if s.wzorzec == z["id"]:
            st.button(f"Ćwicz podobne z nowymi danymi: {s.temat}", on_click=cwicz_podobne, args=(s.id,), type="primary")


def strona_nowe():
    st.title("Nowe zadania")
    st.markdown("Nowe dane przy każdym losowaniu. Oblicz wynik na kartce, wpisz go i porównaj z rozwiązaniem.")
    zycie = st.toggle("Zadania z życia", key="zycie", on_change=lambda: st.session_state.pop("nowe", None), help="Zadania maturalne o sytuacjach z codzienności, z interaktywną animacją w rozwiązaniu")
    typy = [s for s in SZABLONY.values() if s.zycie == zycie]
    dzialy = [d for d in NAZWY_DZIALOW if any(s.dzial == d for s in typy)]
    if st.session_state.get("dzial_nowe") not in [None, *dzialy]:
        st.session_state.dzial_nowe = None
    a, b = st.columns(2)
    dzial = a.selectbox("Dział", [None, *dzialy], key="dzial_nowe", format_func=lambda d: NAZWY_DZIALOW.get(d, "Wszystkie"))
    dostepne = [s.id for s in typy if dzial in (None, s.dzial)]
    if st.session_state.get("szablon") not in [None, *dostepne]:
        st.session_state.szablon = None
    wybrany = b.selectbox("Typ zadania", [None, *dostepne], key="szablon", format_func=lambda i: SZABLONY[i].temat if i else "Dowolny")
    st.button("Losuj zadanie", type="primary", on_click=lambda: losuj_nowe(wybrany or random.choice(dostepne)))

    z = st.session_state.get("nowe")
    if z is None:
        return
    s = SZABLONY[z["szablon"]]
    st.subheader(z["temat"])
    st.caption(f"{NAZWY_DZIALOW[z['dzial']]} · {punkty_txt(z['punkty'])}" + (f" · na wzór zadania CKE {s.wzorzec}" if s.wzorzec else ""))
    with st.container(border=True):
        przed, *po = z["tresc"].split("[rysunek]")
        st.markdown(przed)
        if po:
            st.image(str(KATALOG / "src/matura/szablony/rysunki" / z["rysunek"]), width=460)
            st.markdown(po[0])

    with st.form(f"odp-{z['id']}"):
        wpisane = []
        for i, w in enumerate(z["wyniki"]):
            jednostka = f" [{w['jednostka']}]" if w["jednostka"] else ""
            wpisane.append(st.text_input(f"${w['symbol']}$" + jednostka, key=f"{z['id']}-{i}", placeholder="np. 3,2 albo 3,2*10^-7"))
        zaznaczone = []
        for i, wybor in enumerate(z.get("wybory", [])):
            st.markdown(f"**{wybor['nazwa']}**")
            zaznaczone.append([
                st.radio(p["tekst"], range(len(p["opcje"])), index=None, format_func=p["opcje"].__getitem__, key=f"{z['id']}-wybor-{i}-{j}")
                for j, p in enumerate(wybor["pytania"])
            ])
        if st.form_submit_button("Sprawdź"):
            st.session_state.sprawdzone = z["id"]
    if st.session_state.get("sprawdzone") == z["id"]:
        for w, tekst in zip(z["wyniki"], wpisane):
            liczba = generator.na_liczbe(tekst)
            if not tekst.strip():
                st.info(f"${w['symbol']}$: brak odpowiedzi")
            elif liczba is None:
                st.warning(f"${w['symbol']}$: wpisz samą liczbę, bez jednostki, np. 3,2 albo 3,2*10^-7")
            elif generator.poprawna(liczba, w["wartosc"]):
                st.success(f"${w['symbol']}$: dobrze")
            else:
                st.error(f"${w['symbol']}$: wynik się nie zgadza. Sprawdź jednostki i obliczenia.")
        for wybor, odp in zip(z.get("wybory", []), zaznaczone):
            if None in odp:
                st.info(f"{wybor['nazwa']} Zaznacz odpowiedź i uzasadnienie.")
            elif odp == wybor["poprawne"]:
                st.success(f"{wybor['nazwa']} Dobrze")
            else:
                st.error(f"{wybor['nazwa']} Odpowiedź lub uzasadnienie się nie zgadza.")

    if st.toggle("Pokaż rozwiązanie", key=f"rozw-{z['id']}"):
        with st.container(border=True):
            pokaz_rozwiazanie(z)
        ocena(z, z["id"])
    if st.button("Zapisz to zadanie na później"):
        generator.zapisz_wygenerowane(WYGENEROWANE, [z])
        st.toast("Zapisano")
    zapisane = wczytaj(WYGENEROWANE)
    if zapisane:
        with st.expander(f"Zapisane zadania ({len(zapisane)})"):
            for x in zapisane:
                st.button(
                    f"{x['temat']} ({x['id'][-4:]})", key=f"otworz-{x['id']}",
                    on_click=lambda x=x: st.session_state.update(nowe=x),
                )


def zapisz_arkusz(stan):
    ARKUSZ.parent.mkdir(parents=True, exist_ok=True)
    ARKUSZ.write_text(json.dumps(stan), encoding="utf-8")


def strona_arkusz(zadania):
    st.title("Arkusz próbny")
    st.markdown("60 punktów z prawdziwych zadań CKE z różnych działów. Na egzaminie masz 180 minut.")
    if st.button("Ułóż nowy arkusz", type="primary", help="Zastępuje obecny arkusz"):
        nowy = arkusz_probny.uloz(zadania, random.randrange(10**9))
        zapisz_arkusz({"start": time.time(), "zadania": [z["id"] for g in nowy for z in g], "punkty": {}, "zapisany": False})
    # Stan arkusza jest w pliku, więc przetrwa odświeżenie strony i zamknięcie przeglądarki.
    if not ARKUSZ.exists():
        return
    stan = json.loads(ARKUSZ.read_text(encoding="utf-8"))
    po_id = {z["id"]: z for z in zadania}
    if not set(stan["zadania"]) <= set(po_id):
        st.warning("Baza zadań się zmieniła. Ułóż nowy arkusz.")
        return
    arkusz = list(arkusz_probny.grupy([po_id[i] for i in stan["zadania"]]).values())
    koniec = stan["start"] + 180 * 60
    if time.time() < koniec:
        st.info(f"Czas do godziny {time.strftime('%H:%M', time.localtime(koniec))}")
    else:
        st.info("Czas minął. Sprawdź rozwiązania.")
    nr = int(stan["start"])
    sprawdzanie = st.toggle("Koniec pracy, sprawdzam rozwiązania", value=bool(stan["punkty"]), key=f"sprawdzanie-{nr}")
    oceny = []
    for i, grupa in enumerate(arkusz, 1):
        st.header(f"Zadanie {i}")
        st.caption(f"{egzamin(grupa[0]['zrodlo']['rok'], grupa[0]['zrodlo']['sesja'])}, zadanie {grupa[0]['zrodlo']['numer']} · {punkty_txt(sum(z['punkty'] for z in grupa))}")
        pokazane = set()
        for z in grupa:
            pokaz_obrazy([o for o in z["obrazy"] if o not in pokazane])
            pokazane.update(z["obrazy"])
            if sprawdzanie:
                with st.expander(f"Rozwiązanie: {z['temat']}"):
                    pokaz_rozwiazanie(z)
                pkt = st.segmented_control(f"Punkty za {z['temat'].lower()}", range(z["punkty"] + 1), default=stan["punkty"].get(z["id"]), key=f"ark-{nr}-{z['id']}", disabled=stan["zapisany"])
                oceny.append((z, pkt))
    if sprawdzanie:
        st.divider()
        punkty = {z["id"]: p for z, p in oceny if p is not None}
        if punkty != stan["punkty"]:
            stan["punkty"] = punkty
            zapisz_arkusz(stan)
        brak = sum(p is None for _, p in oceny)
        suma = sum(p or 0 for _, p in oceny)
        st.metric("Wynik", f"{suma} / 60 pkt", f"{suma / 60:.0%}", delta_color="off", delta_arrow="off")
        if brak:
            st.caption(f"Bez oceny: {brak}. Oceń wszystkie zadania, aby zapisać wynik.")
        if stan["zapisany"]:
            st.success("Wynik zapisany w Postępach.")
        elif st.button("Zapisz wynik arkusza", disabled=bool(brak)):
            for z, p in oceny:
                postepy.zapisz_wynik(POSTEPY, z, p)
            zapisz_arkusz(stan | {"zapisany": True})
            st.rerun()


def strona_postepy(zadania):
    st.title("Postępy")
    wpisy = postepy.wczytaj_postepy(POSTEPY)
    if not wpisy:
        st.info("Tu pojawią się wyniki po ocenieniu pierwszego zadania.")
        return
    suma = postepy.podsumowanie(wpisy, {z["id"]: z["dzial"] for z in zadania})
    zdobyte, maks = (sum(x[i] for x in suma.values()) for i in (0, 1))
    a, b = st.columns(2)
    a.metric("Skuteczność", f"{zdobyte / maks:.0%}", f"{zdobyte} z {maks} pkt", delta_color="off", delta_arrow="off")
    zrobione = len({w["id"] for w in wpisy} & {z["id"] for z in zadania})
    b.metric("Zadania CKE", f"{zrobione} / {len(zadania)}")
    st.subheader("Działy, od najsłabszego")
    for d, (zd, mx) in sorted(suma.items(), key=lambda x: x[1][0] / x[1][1]):
        st.progress(zd / mx, text=f"{NAZWY_DZIALOW[d]}: {zd / mx:.0%} ({zd} z {mx} pkt)")
    nietkniete = [NAZWY_DZIALOW[d] for d in NAZWY_DZIALOW if d not in suma and any(z["dzial"] == d for z in zadania)]
    if nietkniete:
        st.markdown("**Jeszcze niećwiczone:** " + ", ".join(nietkniete))
    st.caption("Liczy się ostatnie podejście do każdego zadania.")


plik = DANE / "zadania.json"
if not plik.exists():
    st.error("Brak bazy zadań. Uruchom: `PYTHONPATH=src python -m matura pobierz`, a potem `PYTHONPATH=src python -m matura wytnij`.")
    st.stop()
zadania = baza_cke(plik.stat().st_mtime)
STRONY = {
    "Zadania CKE": lambda: strona_cke(zadania),
    "Nowe zadania": strona_nowe,
    "Arkusz próbny": lambda: strona_arkusz(zadania),
    "Postępy": lambda: strona_postepy(zadania),
}
with st.sidebar:
    st.header("Matura z fizyki")
    wybor = st.radio("Dział aplikacji", STRONY, key="strona", label_visibility="collapsed")
STRONY[wybor]()
