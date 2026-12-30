"""Pobieranie arkuszy CKE i wycinanie z nich zadań (docs/INTERFACES.md, pkt 2)."""

import re
import subprocess
from collections import Counter
from functools import lru_cache
from pathlib import Path

from .baza import DZIALY_PODSTAWY

_OKE = "https://www.oke.poznan.pl/files/cms/"
_ARCHIWUM = (
    "https://fhbkobuhipsjzpbdsmpu.supabase.co/storage/v1/object/public/"
    "cke-archive/matura-rozszerzona/fizyka/"
)

# (rok, sesja) -> (arkusz, zasady oceniania). Tam, gdzie się da, źródłem jest OKE Poznań.
SESJE_CKE = {
    (2023, "maj"): (_OKE + "773/mfap_r0_100_2305.pdf", _OKE + "773/mfap_r0_100_2305_zasady.pdf"),
    (2023, "czerwiec"): (
        _ARCHIWUM + "2023-czerwiec-matura-rozszerzona/arkusz.pdf",
        _ARCHIWUM + "2023-czerwiec-matura-rozszerzona/odpowiedzi.pdf",
    ),
    (2024, "maj"): (_OKE + "829/mfap_r0_100_2405.pdf", _OKE + "829/mfap_r0_100_2405_zasady.pdf"),
    (2024, "czerwiec"): (
        _ARCHIWUM + "2024-czerwiec-matura-rozszerzona/arkusz.pdf",
        _ARCHIWUM + "2024-czerwiec-matura-rozszerzona/odpowiedzi.pdf",
    ),
    (2024, "grudzien"): (
        _ARCHIWUM + "2024-grudzien-probna-matura-rozszerzona/arkusz.pdf",
        _ARCHIWUM + "2024-grudzien-probna-matura-rozszerzona/odpowiedzi.pdf",
    ),
    (2025, "maj"): (
        _ARCHIWUM + "2025-maj-matura-rozszerzona/arkusz.pdf",
        _OKE + "875/mfap_r0_100_2505_zasady.pdf",
    ),
    (2026, "maj"): (
        _ARCHIWUM + "2026-maj-matura-rozszerzona/arkusz.pdf",
        _ARCHIWUM + "2026-maj-matura-rozszerzona/odpowiedzi.pdf",
    ),
}

NAGLOWEK = re.compile(r"^Zadanie (\d+)(?:\.(\d+))?\.(?:\s*\(0[–-](\d+)\))?")

GORA, DOL = 60, 786  # nagłówek i stopka strony są poza tym zakresem
LEWO, PRAWO = 30, 578
SZARY_KRATKI = 166 / 255
DPI = 130


def nazwa_pliku(rok, sesja, zasady=False):
    return f"{rok}-{sesja}{'-zasady' if zasady else ''}.pdf"


def pobierz(katalog):
    """Pobiera brakujące pliki PDF; zwraca listę nowo pobranych."""
    katalog = Path(katalog)
    katalog.mkdir(parents=True, exist_ok=True)
    nowe = []
    for (rok, sesja), adresy in SESJE_CKE.items():
        for adres, zasady in zip(adresy, (False, True)):
            cel = katalog / nazwa_pliku(rok, sesja, zasady)
            if cel.exists():
                continue
            # curl korzysta z systemowych certyfikatów; serwer OKE nie wysyła pełnego łańcucha.
            dane = subprocess.run(
                ["curl", "-fsSL", "-m", "60", adres], check=True, capture_output=True
            ).stdout
            if not dane.startswith(b"%PDF"):
                raise ValueError(f"To nie jest plik PDF: {adres}")
            cel.write_bytes(dane)
            nowe.append(cel.name)
    return nowe


def _linie(strona):
    for blok in strona.get_text("dict")["blocks"]:
        for linia in blok.get("lines", []):
            tekst = "".join(s["text"] for s in linia["spans"]).strip()
            if tekst:
                yield linia["bbox"], tekst, linia["spans"][0]


def _sekcje(dokument):
    """Dzieli dokument na sekcje ``(numer, podpunkt, punkty, [(strona, y0, y1), ...])``."""
    naglowki = []
    for strona in dokument:
        for bbox, tekst, span in _linie(strona):
            trafienie = NAGLOWEK.match(tekst)
            if trafienie and "Bold" in span["font"] and span["size"] > 10 and bbox[0] < 80:
                n, p, pkt = trafienie.groups()
                naglowki.append((strona.number, bbox[1] - 3, int(n), int(p or 0), int(pkt or 0)))
    naglowki.sort()
    sekcje = []
    for i, (strona, y, n, p, pkt) in enumerate(naglowki):
        if i + 1 < len(naglowki):
            koniec_s, koniec_y = naglowki[i + 1][:2]
        else:
            koniec_s, koniec_y = _koniec_zadan(dokument, strona), DOL
        zakresy = []
        for s in range(strona, koniec_s + 1):
            y0 = y if s == strona else GORA
            y1 = koniec_y if s == koniec_s else DOL
            if y1 - y0 > 8:
                zakresy.append((s, y0, y1))
        sekcje.append((n, p, pkt, zakresy))
    return sekcje


def _koniec_zadan(dokument, od):
    """Ostatnia strona ostatniego zadania (przed brudnopisem i stronami końcowymi)."""
    ostatnia = od
    for s in range(od + 1, len(dokument)):
        tekst = dokument[s].get_text()
        if "BRUDNOPIS" in tekst.upper() or "Strona" not in tekst:
            break
        ostatnia = s
    return ostatnia


def _kratka(strona):
    """Zakresy pionowe pustych kratek na odpowiedź."""
    krawedzie = sorted(
        {
            round(r["rect"].y0, 1)
            for r in strona.get_drawings()
            if r.get("fill")
            and all(abs(k - SZARY_KRATKI) < 0.01 for k in r["fill"])
            and 69 < r["rect"].x0 < 73
        }
    )
    zakresy = []
    for y in krawedzie:
        if zakresy and y - zakresy[-1][1] < 17:
            zakresy[-1][1] = y
        else:
            zakresy.append([y, y])
    return [(a - 1, b + 2) for a, b in zakresy if b - a > 25]


def _bez_kratki(zakres, kratki):
    czesci = [zakres]
    for k0, k1 in kratki:
        nowe = []
        for y0, y1 in czesci:
            if k1 <= y0 or k0 >= y1:
                nowe.append((y0, y1))
                continue
            nowe += [(a, b) for a, b in ((y0, k0), (k1, y1)) if b - a > 8]
        czesci = nowe
    return czesci


def _zamaz_margines(strona):
    """Zakrywa okienka na punkty egzaminatora oraz reklamy na marginesie."""
    import pymupdf

    for (x0, y0, x1, y1), tekst, span in _linie(strona):
        if x1 < 60 and y1 - y0 > 100:
            strona.draw_rect(pymupdf.Rect(0, y0, x1 + 2, y1), color=(1, 1, 1), fill=(1, 1, 1))
        elif re.fullmatch(r"\d+(\.\d+)?\.", tekst) and span["size"] < 9 and (x0 > 535 or x1 < 60):
            srodek = (x0 + x1) / 2
            strona.draw_rect(
                pymupdf.Rect(srodek - 18, y0 - 6, srodek + 18, y0 + 84), color=(1, 1, 1), fill=(1, 1, 1)
            )


def _renderuj(dokument):
    """Zwraca funkcję ``numer strony -> obraz``; każda strona jest renderowana raz."""
    from PIL import Image

    @lru_cache(maxsize=None)
    def strona(s):
        pix = dokument[s].get_pixmap(dpi=DPI)
        return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)

    return strona


def _wytnij_obraz(strony, zakresy, cel, kratki=None):
    """Skleja fragmenty stron w jeden obraz PNG; zwraca False, gdy fragment jest pusty."""
    from PIL import Image, ImageChops

    skala = DPI / 72
    kawalki = []
    for s, y0, y1 in zakresy:
        for a, b in _bez_kratki((y0, y1), (kratki or {}).get(s, [])):
            obraz = strony(s).crop([round(v * skala) for v in (LEWO, a, PRAWO, b)])
            ramka = ImageChops.invert(obraz.convert("L")).point(lambda v: 255 if v > 12 else 0).getbbox()
            if ramka and ramka[3] - ramka[1] > 6:
                kawalki.append(obraz.crop((0, ramka[1], obraz.width, ramka[3])))
    if not kawalki:
        return False
    odstep = 14
    calosc = Image.new(
        "RGB", (kawalki[0].width, sum(k.height + odstep for k in kawalki) + odstep), "white"
    )
    y = odstep
    for k in kawalki:
        calosc.paste(k, (0, y))
        y += k.height + odstep
    cel.parent.mkdir(parents=True, exist_ok=True)
    calosc.quantize(32).save(cel, optimize=True)
    return True


def _tekst(dokument, zakresy):
    import pymupdf

    czesci = [
        dokument[s].get_text("text", clip=pymupdf.Rect(65, y0, 535, y1)) for s, y0, y1 in zakresy
    ]
    return re.sub(r"\s+", " ", " ".join(czesci)).strip()


def _wymagania(tekst):
    """Kody wymagań szczegółowych liceum, np. ``["II.4", "II.7"]`` (bez szkoły podstawowej)."""
    poczatek = tekst.split("Zasady oceniania", 1)[0]
    kody = []
    for m in re.finditer(r"\b([IVX]+)\.\s?(\d+)[.)]\)?\s*(\(SP\))?", poczatek):
        if not m.group(3):
            kod = f"{m.group(1)}.{m.group(2)}"
            if kod not in kody:
                kody.append(kod)
    return kody


def ustal_dzialy(rekordy):
    """Wpisuje każdemu zadaniu z arkusza jeden dział, wspólny dla wszystkich podpunktów.

    Decyduje najczęstszy rozdział w wymaganiach całego zadania; rozdział I (przekrojowy) pomijamy.
    Siły, energia i sprawność (rozdział II) przydają się wszędzie, więc mechanika wygrywa tylko
    z ponad dwukrotną przewagą nad każdym innym działem.
    """
    zadania = {}
    for r in rekordy:
        z = r["zrodlo"]
        zadania.setdefault((z["rok"], z["sesja"], z["numer"]), []).append(r)
    for podpunkty in zadania.values():
        rozdzialy = [k.split(".")[0] for r in podpunkty for k in r["wymagania"]]
        licznik = Counter(DZIALY_PODSTAWY[r] for r in rozdzialy if r in DZIALY_PODSTAWY)
        mechanika = licznik.pop("mechanika", 0)
        dzial, ile = licznik.most_common(1)[0] if licznik else ("inne", 0)
        for r in podpunkty:
            r["dzial"] = "mechanika" if mechanika > 2 * ile else dzial


def wytnij(rok, sesja, katalog_pdf, katalog_obrazow):
    """Wycina zadania jednej sesji i zwraca listę rekordów bazy."""
    import pymupdf

    katalog_pdf, katalog_obrazow = Path(katalog_pdf), Path(katalog_obrazow)
    arkusz = pymupdf.open(katalog_pdf / nazwa_pliku(rok, sesja))
    zasady = pymupdf.open(katalog_pdf / nazwa_pliku(rok, sesja, zasady=True))
    kratki = {strona.number: _kratka(strona) for strona in arkusz}
    for strona in arkusz:
        _zamaz_margines(strona)

    strony_arkusza, strony_zasad = _renderuj(arkusz), _renderuj(zasady)

    rozwiazania = {}
    for n, p, pkt, zakresy in _sekcje(zasady):
        rozwiazania.setdefault((n, p), (pkt, zakresy))

    prefiks = f"{rok}-{sesja}"
    folder = katalog_obrazow / prefiks
    sekcje = _sekcje(arkusz)
    wstepy = {}
    rekordy = []
    for n, p, pkt, zakresy in sekcje:
        nazwa = f"{n}-{p}" if p else f"{n}"
        plik = folder / f"{nazwa}.png"
        jest = _wytnij_obraz(strony_arkusza, zakresy, plik, kratki)
        if not pkt:
            wstepy[n] = (plik, _tekst(arkusz, zakresy)) if jest else None
            continue
        pkt_zasad, zakresy_zasad = rozwiazania.get((n, p), (None, []))
        if pkt_zasad != pkt:
            raise ValueError(f"{prefiks} zad. {nazwa}: arkusz {pkt} pkt, zasady {pkt_zasad} pkt")
        plik_r = folder / f"{nazwa}-rozw.png"
        _wytnij_obraz(strony_zasad, zakresy_zasad, plik_r)
        wymagania = _wymagania(_tekst(zasady, zakresy_zasad))
        wstep = wstepy.get(n) if p else None
        obrazy = ([wstep[0]] if wstep else []) + [plik]
        rekordy.append(
            {
                "id": f"{prefiks}-{nazwa}",
                "dzial": None,
                "temat": f"Zadanie {nazwa.replace('-', '.')}",
                "poziom": "rozszerzenie",
                "zrodlo": {"rok": rok, "sesja": sesja, "arkusz": "CKE, Formuła 2023", "numer": n},
                "punkty": pkt,
                "tresc": " ".join(([wstep[1]] if wstep else []) + [_tekst(arkusz, zakresy)]),
                "odpowiedz": "",
                "rozwiazanie": [],
                "obrazy": [o.relative_to(katalog_obrazow).as_posix() for o in obrazy],
                "obrazy_rozwiazania": [plik_r.relative_to(katalog_obrazow).as_posix()],
                "wymagania": wymagania,
                "szablon": None,
                "parametry": None,
                "tagi": [],
            }
        )
    ustal_dzialy(rekordy)
    return rekordy
