import argparse
import sys
from pathlib import Path

from .baza import BladBazy, filtruj, wczytaj, zapisz


REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_FILE = REPO_ROOT / "data" / "zadania.json"
ARKUSZE = REPO_ROOT / "data" / "arkusze"
OBRAZY = REPO_ROOT / "data" / "obrazy"


def _argumenty():
    parser = argparse.ArgumentParser(prog="python -m matura")
    podkomendy = parser.add_subparsers(dest="polecenie", required=True)

    waliduj = podkomendy.add_parser("waliduj")
    waliduj.add_argument("plik", nargs="?", default=str(DEFAULT_FILE))

    lista = podkomendy.add_parser("lista")
    lista.add_argument("--dzial")
    lista.add_argument("--poziom")
    lista.add_argument("--rok", type=int)
    lista.add_argument("--tekst")

    pokaz = podkomendy.add_parser("pokaz")
    pokaz.add_argument("id")

    podkomendy.add_parser("pobierz", help="pobiera arkusze CKE (PDF)")
    wytnij = podkomendy.add_parser("wytnij", help="wycina zadania z arkuszy do bazy")
    wytnij.add_argument("--sesja", action="append", help="np. 2025-maj; domyślnie wszystkie")
    strona = podkomendy.add_parser("strona", help="buduje wersję webową")
    strona.add_argument("--cel", default=str(REPO_ROOT / "dist"))
    return parser


def _pobierz():
    from .arkusze import pobierz

    nowe = pobierz(ARKUSZE)
    print("Pobrano: " + (", ".join(nowe) if nowe else "nic nowego"))
    return 0


def _wytnij(sesje):
    from concurrent.futures import ProcessPoolExecutor, as_completed

    from .arkusze import SESJE_CKE, wytnij

    klucze = [k for k in SESJE_CKE if not sesje or f"{k[0]}-{k[1]}" in sesje]
    if not klucze or (sesje and len(klucze) != len(set(sesje))):
        print("Nieznana sesja. Dostępne: " + ", ".join(f"{r}-{s}" for r, s in SESJE_CKE))
        return 1
    baza = {z["id"]: z for z in wczytaj(DEFAULT_FILE)}
    with ProcessPoolExecutor(2) as pula:
        zlecenia = {pula.submit(wytnij, *k, ARKUSZE, OBRAZY): k for k in klucze}
        for zlecenie in as_completed(zlecenia):
            (rok, sesja), rekordy = zlecenia[zlecenie], zlecenie.result()
            stare = [i for i in baza if i.startswith(f"{rok}-{sesja}-")]
            for i in stare:
                del baza[i]
            baza.update((r["id"], r) for r in rekordy)
            zapisz(DEFAULT_FILE, list(baza.values()))
            print(f"{rok}-{sesja}: {len(rekordy)} zadań, {sum(r['punkty'] for r in rekordy)} pkt", flush=True)
    return 0


def _lista(args):
    try:
        zadania = wczytaj(DEFAULT_FILE)
    except BladBazy as exc:
        print(exc, file=sys.stderr)
        return 1

    zadania = filtruj(
        zadania,
        dzial=args.dzial,
        poziom=args.poziom,
        rok=args.rok,
        tekst=args.tekst,
    )
    print("id | dział | rok | temat")
    print("--- | --- | --- | ---")
    for zadanie in zadania:
        rok = zadanie["zrodlo"].get("rok")
        print(f"{zadanie['id']} | {zadanie['dzial']} | {rok if rok is not None else '-'} | {zadanie['temat']}")
    return 0


def _pokaz(args):
    try:
        zadania = wczytaj(DEFAULT_FILE)
    except BladBazy as exc:
        print(exc, file=sys.stderr)
        return 1

    zadanie = next((pozycja for pozycja in zadania if pozycja["id"] == args.id), None)
    if zadanie is None:
        print(f"Nie znaleziono zadania o ID: {args.id}", file=sys.stderr)
        return 1

    print("Treść:")
    print(zadanie["tresc"])
    print("\nOdpowiedź:")
    print(zadanie["odpowiedz"])
    print("\nKroki rozwiązania:")
    for numer, krok in enumerate(zadanie["rozwiazanie"], start=1):
        print(f"{numer}. {krok['krok']}")
        print(f"   Wzór: {krok['wzor']}")
        if krok["uzasadnienie"]:
            print(f"   Uzasadnienie: {krok['uzasadnienie']}")
    return 0


def main(argv=None):
    args = _argumenty().parse_args(argv)
    if args.polecenie == "waliduj":
        try:
            wczytaj(args.plik)
            print("OK")
            return 0
        except BladBazy as exc:
            print(exc, file=sys.stderr)
            return 1
    if args.polecenie == "lista":
        return _lista(args)
    if args.polecenie == "pokaz":
        return _pokaz(args)
    if args.polecenie == "pobierz":
        return _pobierz()
    if args.polecenie == "wytnij":
        return _wytnij(args.sesja)
    if args.polecenie == "strona":
        from .strona_web import zbuduj

        print(f"Gotowe: {zbuduj(args.cel)}")
        return 0
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
