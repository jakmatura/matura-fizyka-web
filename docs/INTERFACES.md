# Format danych i moduły

## Rekord zadania (`data/zadania.json`, `data/wygenerowane.json`)

Plik to lista obiektów, sprawdzana przez `baza.waliduj`.

| Pole | Znaczenie |
| --- | --- |
| `id` | małe litery, cyfry i myślniki: `2025-maj-5-3` (CKE) albo `nowe-<szablon>-<skrót parametrów>` |
| `dzial` | klucz z `baza.NAZWY_DZIALOW`; odpowiada rozdziałom II–XII podstawy programowej |
| `temat`, `poziom`, `punkty`, `tagi` | opis zadania |
| `zrodlo` | `{rok, sesja, arkusz, numer}`; dla nowych zadań `arkusz` to `"wygenerowane"`, a reszta `null` |
| `tresc` | nowe zadania: Markdown z LaTeX-em; zadania CKE: surowy tekst z PDF, tylko do wyszukiwania |
| `obrazy`, `obrazy_rozwiazania` | tylko CKE: wycinki PNG, ścieżki względem `data/obrazy/` |
| `wymagania` | tylko CKE: kody podstawy programowej, np. `["IV.5"]` |
| `odpowiedz`, `rozwiazanie` | nowe zadania: tekst odpowiedzi i kroki `{krok, wzor, uzasadnienie}`; `wzor` bez znaków `$` |
| `wyniki` | nowe zadania: `[{symbol, wartosc, jednostka}]`, do sprawdzania odpowiedzi ucznia |
| `wybory` | opcjonalne, pytania zamknięte: `[{nazwa, pytania: [{tekst, opcje}], poprawne}]`; `poprawne` to indeksy opcji |
| `zasady` | opcjonalne: zasady oceniania podpunktów, lista tekstów Markdown |
| `rysunek` | opcjonalne: plik w `src/matura/szablony/rysunki/`; w `tresc` jego miejsce wskazuje `[rysunek]` |
| `animacja` | opcjonalne: `{nazwa, dane}`; plik `src/matura/animacje/<nazwa>.js` i jego dane startowe. Dla zadań CKE pole nie jest zapisane w `zadania.json`, tylko w `animacje.CKE` (kluczem jest `id`) |
| `szablon`, `parametry` | nowe zadania: z czego powstały; te same parametry dają to samo zadanie |

## Moduły (`src/matura/`)

| Moduł | Rola |
| --- | --- |
| `baza.py` | walidacja, odczyt, zapis, filtrowanie |
| `arkusze.py` | pobieranie PDF i wycinanie zadań; błąd, jeśli punkty w arkuszu i w zasadach oceniania się różnią |
| `szablony/` | nowe typy zadań, rejestrowane dekoratorem `@szablon` |
| `animacje/` | interaktywne animacje do rozwiązań (JavaScript bez bibliotek); do plików `gaz-*.js` dołączane są `wspolne-wykres.js` i `wspolne-gaz.js`, a do `orbita-*.js` `wspolne-wykres.js` i `wspolne-orbita.js` |
| `generator.py` | losowanie zadań, czytanie i sprawdzanie odpowiedzi (tolerancja 2%) |
| `arkusz_probny.py` | arkusz na dokładnie 60 punktów z całych zadań |
| `postepy.py` | historia wyników |

`app.py` to GUI. Pliki ucznia (`postepy.json`, `arkusz_probny.json`, `wygenerowane.json`) są poza gitem.
