from pathlib import Path

import pytest
from streamlit.testing.v1 import AppTest

from matura.postepy import wczytaj_postepy
from matura.szablony import SZABLONY

APP = str(Path(__file__).parents[1] / "app.py")


@pytest.fixture
def app(tmp_path, monkeypatch):
    monkeypatch.setenv("MATURA_UCZEN", str(tmp_path))
    at = AppTest.from_file(APP, default_timeout=30).run()
    assert not at.exception
    return at


def przycisk(at, tekst):
    return next(b for b in at.button if tekst in b.label)


def test_zadanie_cke_ocena_i_podobne(app, tmp_path):
    app.selectbox(key="cke_id").set_value("2025-maj-5-3").run()
    app.toggle(key="rozw-2025-maj-5-3").set_value(True).run()
    app.button(key="2025-maj-5-3-pkt-2").click().run()
    assert [(w["id"], w["punkty"]) for w in wczytaj_postepy(tmp_path / "postepy.json")] == [("2025-maj-5-3", 2)]
    przycisk(app, "Ćwicz podobne").click().run()
    assert not app.exception
    assert app.title[0].value == "Nowe zadania" and app.session_state["nowe"]["szablon"] == "kepler-elipsa"
    app.radio(key="strona").set_value("Postępy").run()
    assert not app.exception and app.metric[0].value == "67%"


def test_filtr_i_nawigacja(app):
    app.selectbox[0].set_value("drgania").run()
    pierwszy = app.session_state["cke_id"]
    przycisk(app, "Następne").click().run()
    assert app.session_state["cke_id"] != pierwszy
    app.text_input[0].set_value("tego nie ma w arkuszach").run()
    assert not app.exception and "Brak zadań" in app.info[0].value


def test_sprawdzanie_odpowiedzi_zostaje_po_pokazaniu_rozwiazania(app):
    app.radio(key="strona").set_value("Nowe zadania").run()
    przycisk(app, "Losuj zadanie").click().run()
    z = app.session_state["nowe"]
    w = z["wyniki"]
    app.text_input(key=f"{z['id']}-0").set_value(f"{w[0]['wartosc']:.3g}".replace(".", ","))
    app.text_input(key=f"{z['id']}-1").set_value(str(3 * w[1]["wartosc"]))
    przycisk(app, "Sprawdź").click().run()
    assert "dobrze" in app.success[0].value and "nie zgadza" in app.error[0].value
    app.toggle(key=f"rozw-{z['id']}").set_value(True).run()
    assert not app.exception and app.error
    przycisk(app, "Zapisz to zadanie").click().run()
    assert not app.exception and app.expander


@pytest.mark.parametrize("sid", [s.id for s in SZABLONY.values() if s.zycie])
def test_zadanie_z_zycia(app, sid):
    app.radio(key="strona").set_value("Nowe zadania").run()
    app.toggle(key="zycie").set_value(True).run()
    app.selectbox(key="szablon").set_value(sid).run()
    przycisk(app, "Losuj zadanie").click().run()
    z = app.session_state["nowe"]
    assert not app.exception and z["szablon"] == sid
    for i, w in enumerate(z["wyniki"]):
        app.text_input(key=f"{z['id']}-{i}").set_value(f"{w['wartosc']:.3g}".replace(".", ","))
    for i, wybor in enumerate(z["wybory"]):
        for j, k in enumerate(wybor["poprawne"]):
            app.radio(key=f"{z['id']}-wybor-{i}-{j}").set_value(k)
    przycisk(app, "Sprawdź").click().run()
    assert len(app.success) == len(z["wyniki"]) + len(z["wybory"]) and not app.error
    app.toggle(key=f"rozw-{z['id']}").set_value(True).run()
    assert not app.exception and any("Zasady oceniania" in m.value for m in app.markdown)
    app.toggle(key="zycie").set_value(False).run()
    assert not app.exception and "nowe" not in app.session_state


def test_arkusz_przetrwa_odswiezenie(app, tmp_path):
    app.radio(key="strona").set_value("Arkusz próbny").run()
    przycisk(app, "Ułóż").click().run()
    naglowki = [h.value for h in app.header]
    app.toggle[0].set_value(True).run()
    app.get("button_group")[0].set_value(1).run()
    assert not app.exception and app.metric[0].value == "1 / 60 pkt"

    drugi = AppTest.from_file(APP, default_timeout=30).run()
    drugi.radio(key="strona").set_value("Arkusz próbny").run()
    assert not drugi.exception
    assert [h.value for h in drugi.header] == naglowki and drugi.metric[0].value == "1 / 60 pkt"
