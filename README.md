# Matura z fizyki (poziom rozszerzony)

**Strona dla uczniów: https://jakmatura.pl/**

Prawdziwe zadania CKE z oficjalnymi rozwiązaniami oraz nowe zadania na ich wzór, z losowanymi danymi i interaktywnymi animacjami. Za darmo i bez konta.

To niekomercyjny projekt [JakMaTura](https://www.youtube.com/@jakmatura-fizyka207), tworzony po godzinach z pomocą [Claude Opus 5.6 i innych narzędzi AI](#narzędzia-ai) ([kilka słów od autora](https://jakmatura.pl/#o-projekcie)). Każda pomoc się przyda: [zgłoś błąd albo pomysł](https://github.com/jakmatura/matura-fizyka-web/issues/new) lub zobacz, [jak pomóc](#jak-pomóc).

Oprócz strony jest tu też aplikacja, która działa lokalnie na komputerze. Internet jest jej potrzebny tylko do instalacji i do pobierania arkuszy.

- [Jak pomóc](#jak-pomóc)
- [Uruchomienie](#uruchomienie)
- [Co jest w aplikacji](#co-jest-w-aplikacji)
- [Skąd są zadania CKE](#skąd-są-zadania-cke)
- [Jak powstają nowe zadania](#jak-powstają-nowe-zadania)
- [Sprawdzanie odpowiedzi i postępy](#sprawdzanie-odpowiedzi-i-postępy)
- [Lista typów nowych zadań](#lista-typów-nowych-zadań)
- [Rozwijanie projektu](#rozwijanie-projektu)
- [Narzędzia AI](#narzędzia-ai)
- [Licencja](#licencja)

## Jak pomóc

- **Błąd lub niejasność:** [napisz zgłoszenie](https://github.com/jakmatura/matura-fizyka-web/issues/new). Najlepiej wklej adres zadania ze strony, bo zawiera numer jego wariantu.
- **Pomysł na zadanie:** wystarczy opis sytuacji i pytanie. Nie trzeba umieć programować.
- **Zmiana w kodzie:** zrób fork, wprowadź zmianę, uruchom testy i otwórz pull request do gałęzi `main`. Jak dodać typ zadania, opisuje [Rozwijanie projektu](#rozwijanie-projektu).

## Uruchomienie

Na Macu kliknij dwukrotnie `start.command` albo wpisz w terminalu:

```bash
./start.command
```

Za pierwszym razem skrypt sam zainstaluje potrzebne biblioteki. Potem otwórz http://localhost:8501, jeśli przeglądarka nie otworzy się sama. Aplikację zatrzymuje `Ctrl+C` w terminalu.

### Z innego komputera, przez SSH

Aplikacja przyjmuje połączenia tylko z komputera, na którym działa, więc potrzebny jest tunel. Na drugim komputerze wpisz (podstaw swoją nazwę użytkownika, adres i ścieżkę):

```bash
ssh -t -L 8501:localhost:8501 UZYTKOWNIK@ADRES 'SCIEZKA_DO_REPO/start.command'
```

Nie zamykaj tego terminala i otwórz na drugim komputerze http://localhost:8501.

### Wersja webowa

Te same zadania jako strona, która działa w telefonie, tablecie i komputerze, bez Pythona. Po pierwszym otwarciu nowe zadania i animacje działają także bez internetu, a z zadań CKE te, które były już wyświetlone.

```bash
PYTHONPATH=src .venv/bin/python -m matura strona
python3 -m http.server 8600 --bind 127.0.0.1 --directory dist
```

Potem otwórz http://localhost:8600. Pierwsze polecenie tworzy katalog `dist` z gotową stroną, którą można umieścić na dowolnym serwerze plików statycznych.

Strona jest opublikowana pod adresem https://jakmatura.pl/. Kod źródłowy jest w gałęzi `main`, a gotowe pliki strony w gałęzi `gh-pages`. Aktualizacja po zbudowaniu `dist`, dla osób z prawem zapisu:

```bash
git clone --branch gh-pages https://github.com/jakmatura/matura-fizyka-web.git ../matura-fizyka-strona
rsync -a --delete --exclude .git --exclude README.md --exclude CNAME --exclude .strona-matura dist/ ../matura-fizyka-strona/
cd ../matura-fizyka-strona
git add -A && git commit -m "Update the study site" && git push
```

Plik `CNAME` w gałęzi `gh-pages` łączy stronę z domeną jakmatura.pl, dlatego aktualizacja go pomija. Dawny adres jakmatura.github.io/matura-fizyka-web przekierowuje na nową domenę.

Każdy typ nowego zadania ma na stronie 30 przygotowanych wariantów. Wyniki zapisują się tylko w przeglądarce ucznia; w Postępach można pobrać ich kopię i wczytać ją na innym urządzeniu.

## Co jest w aplikacji

| Strona | Do czego służy |
| --- | --- |
| **Zadania CKE** | 183 zadania i podpunkty z 7 egzaminów. Można je filtrować według działu, egzaminu, treści i wyniku („Nierozwiązane”, „Do poprawy”). Pod zadaniem jest oficjalne rozwiązanie z zasadami oceniania, a przy niektórych także przycisk „Ćwicz podobne z nowymi danymi”. Czterdzieści dziewięć zadań ma też interaktywną animację: pięć o soczewkach (czerwiec 2023, 7; maj 2024, 9; czerwiec 2024, 7; grudzień 2024, 7; maj 2025, 7), siedem o gazie (maj 2023, 6; czerwiec 2023, 6; maj 2024, 8; czerwiec 2024, 6; grudzień 2024, 5; maj 2025, 6; maj 2026, 6), siedem o orbitach (maj 2023, 5; czerwiec 2023, 8; maj 2024, 5; czerwiec 2024, 4; grudzień 2024, 4; maj 2025, 5; maj 2026, 5), siedem o bryle sztywnej (maj 2023, 3; czerwiec 2023, 3; maj 2024, 2; czerwiec 2024, 2; grudzień 2024, 3; maj 2025, 2; maj 2026, 3), trzy o zjawisku Dopplera (maj 2023, 4; maj 2024, 4; czerwiec 2024, 5), trzy o drganiach (czerwiec 2023, 4; maj 2024, 3; czerwiec 2024, 3), pięć o magnetyzmie (maj 2023, 7; czerwiec 2023, 5; grudzień 2024, 6; maj 2025, 8; maj 2026, 9), trzy o obwodach elektrycznych (maj 2023, 8; maj 2024, 7; czerwiec 2024, 9), trzy o elektrostatyce (maj 2024, 6; czerwiec 2024, 8; maj 2026, 7) i sześć o falach i świetle (maj 2023, 9; maj 2025, 3, 4 i 9; maj 2026, 4 i 8). |
| **Nowe zadania** | 27 typów zadań z losowanymi danymi. Wpisujesz wynik, aplikacja go sprawdza i pokazuje rozwiązanie krok po kroku. Zadanie można zapisać na później. |
| **Nowe zadania → Zadania z życia** | Zadania w stylu maturalnym o sytuacjach z codzienności: huśtawka, skrzynia na pochylni, lampka ze ściemniaczem, telefon na desce rozdzielczej, rzut do kosza, butelka z lodówki, stacja kosmiczna, naelektryzowane balony, dynamo rowerowe, lampa w basenie, dioda świecąca, promieniotwórczy banan. W rozwiązaniu jest animacja, w której zmieniasz dane i od razu widzisz skutek. |
| **Arkusz próbny** | Całe zadania CKE z różnych działów, razem dokładnie 60 punktów, z limitem 180 minut. Arkusz i wpisane punkty nie znikają po zamknięciu przeglądarki. |
| **Postępy** | Skuteczność w działach, od najsłabszego, oraz działy jeszcze niećwiczone. |

Przykładowa nauka: rozwiąż arkusz próbny, sprawdź w Postępach najsłabszy dział, przerób z niego zadania CKE, a potem ćwicz podobne z nowymi danymi.

## Skąd są zadania CKE

Baza obejmuje Formułę 2023: maj i czerwiec 2023, maj, czerwiec i grudzień (próbna) 2024, maj 2025 oraz maj 2026.

1. `pobierz` ściąga PDF-y arkuszy i zasad oceniania.
2. `wytnij` znajduje w nich nagłówki zadań i wycina każde zadanie jako obraz. Dzięki temu rysunki, wykresy i wzory wyglądają tak jak na egzaminie. Puste kratki na odpowiedź są usuwane.
3. Rozwiązanie to wycinek z zasad oceniania CKE.
4. Dział wynika z kodów podstawy programowej, które CKE podaje przy każdym zadaniu, np. `IV.5` to grawitacja i astronomia. Wszystkie podpunkty jednego zadania mają ten sam dział.
5. Jeśli liczba punktów w arkuszu i w zasadach oceniania się różni, wycinanie kończy się błędem. Testy sprawdzają też, czy każdy egzamin ma razem 60 punktów.

Tekst z PDF służy tylko do wyszukiwania, bo gubi ułamki i rysunki.

## Jak powstają nowe zadania

Nowych zadań **nie pisze na bieżąco sztuczna inteligencja**. Każdy typ to szablon, czyli krótki program z ustaloną treścią, wzorami i zakresem danych. Losują się tylko liczby, a wynik i rozwiązanie są liczone z tych samych liczb. Same szablony i animacje powstały z pomocą AI, dlatego wyniki sprawdzają [testy](#skąd-wiadomo-że-wyniki-są-poprawne).

```mermaid
flowchart LR
    A[Zadanie CKE] -->|wzór dla autora| B[Szablon]
    B --> C[Losowanie danych]
    C --> D[Obliczenie wyniku]
    D --> E[Treść, odpowiedź i rozwiązanie]
```

Przykład, szablon `rownia-tarcie`:

1. **Losowanie danych.** Kąt 25–45° co 5°, współczynnik tarcia 0,1–0,4 co 0,05, droga 1–6 m co 0,5 m. Dane, przy których skrzynka by się nie zsunęła albo zsuwałaby się bardzo wolno, są odrzucane. Wylosowano α = 30°, μ = 0,3 i s = 1,5 m.
2. **Obliczenie wyniku** z pełną dokładnością:

   $$a = g(\sin\alpha - \mu\cos\alpha) \approx 2{,}36\ \mathrm{m/s^2}, \qquad v = \sqrt{2as} \approx 2{,}66\ \mathrm{m/s}$$

3. **Treść:** „Skrzynkę puszczono swobodnie na równi nachylonej do poziomu pod kątem α = 30°… Oblicz wartość *a* przyspieszenia skrzynki oraz wartość *v* jej prędkości po przebyciu drogi s = 1,5 m.”
4. **Rozwiązanie w krokach:** równania ruchu, przyspieszenie, prędkość. Każdy krok ma wzór, a zwykle także podstawienie liczb i krótkie wyjaśnienie.

Te same dane dają zawsze to samo zadanie z tym samym identyfikatorem (tutaj `nowe-rownia-tarcie-7500b10e`). Dzięki temu zapisane zadania się nie powtarzają.

### Skąd wiadomo, że wyniki są poprawne

Wynik każdego szablonu jest w testach porównywany z obliczeniem inną metodą albo z wartościami tablicowymi:

- rzut ukośny: z symulacją ruchu krok po kroku;
- równia: z bilansem energii zamiast równań ruchu;
- energia wiązania: z wartościami tablicowymi dla 10 nuklidów;
- III prawo Keplera: także z kluczem CKE (maj 2025, zadanie 5.3).

Test nie przejdzie, jeśli nowy szablon nie ma takiego sprawdzenia.

### Zadania z życia i animacje

Powstają tak samo jak pozostałe, ale mają podpunkty, pytanie zamknięte, zasady oceniania i animację. Animacja startuje z danych z zadania. Test sprawdza, czy jej obliczenia dają te same wyniki co rozwiązanie. Kod jest w `src/matura/szablony/zycie.py` i `src/matura/animacje/`.

Animację może mieć także zadanie CKE. Jej dane są przepisane ręcznie z arkusza (słownik `CKE` w `src/matura/animacje/__init__.py`), a test porównuje wyniki z zasadami oceniania. Strona zaznacza, że animacja nie pochodzi od CKE.

### Ograniczenia

- Zmieniają się liczby, a nie sytuacja fizyczna. Po kilku losowaniach jednego typu znasz już metodę i warto wrócić do zadań CKE.
- Nowe zadania są głównie rachunkowe. Wykresy, „uzasadnij” i prawda/fałsz ćwicz na zadaniach CKE.
- Punktacja nowych zadań to propozycja autora szablonu, a nie CKE.

## Sprawdzanie odpowiedzi i postępy

- Liczbę można wpisać jako `3,2`, `3.2`, `3,2e-7` albo `3,2*10^-7`, bez jednostki. Oczekiwana jednostka jest podana obok pola.
- Wynik jest uznawany, gdy różni się od dokładnego o najwyżej 2%, więc zaokrąglanie po drodze nie szkodzi.
- Aplikacja sprawdza tylko wynik końcowy. Punkty za całe rozwiązanie przyznajesz samodzielnie, porównując je z rozwiązaniem i zasadami oceniania.
- W Postępach liczy się ostatnie podejście do każdego zadania.

Wyniki i zapisane zadania są tylko na komputerze, na którym działa aplikacja (`data/postepy.json`, `data/wygenerowane.json`, `data/arkusz_probny.json`). Nie trafiają na GitHuba, więc przed zmianą komputera skopiuj te pliki.

## Lista typów nowych zadań

| Dział | Typ zadania | Punkty | Wzór CKE |
| --- | --- | --- | --- |
| Mechanika | Rzut ukośny z wysokości | 4 | brak |
| Mechanika | Równia pochyła z tarciem | 3 | brak |
| Mechanika | Zderzenie niesprężyste | 4 | `2023-czerwiec-2-2` |
| Mechanika | Siła wyporu i gęstość cieczy | 3 | `2024-grudzien-2-2` |
| Mechanika bryły sztywnej | Staczanie bez poślizgu | 4 | `2025-maj-2-2` |
| Mechanika bryły sztywnej | Ciężarek odwijający nić z walca | 4 | `2023-maj-3-2` |
| Grawitacja i astronomia | III prawo Keplera dla orbity eliptycznej | 4 | `2025-maj-5-3` |
| Grawitacja i astronomia | Masa planety z ruchu księżyca | 3 | `2023-czerwiec-8-3` |
| Drgania | Drgania ciężarka na sprężynie | 4 | `2024-maj-3-3` |
| Drgania | Wyznaczanie g za pomocą wahadła | 3 | `2023-czerwiec-4-2` |
| Termodynamika | Sprawność silnika cieplnego | 4 | `2024-grudzien-5-3` |
| Termodynamika | Pierwsza zasada termodynamiki w przemianie izobarycznej | 4 | `2026-maj-6-3` |
| Termodynamika | Równanie Clapeyrona i gęstość gazu | 3 | `2023-czerwiec-6-3` |
| Elektrostatyka | Natężenie pola dwóch ładunków | 4 | `2026-maj-7-2` |
| Elektrostatyka | Odchylenie elektronu w kondensatorze | 4 | brak |
| Prąd elektryczny | SEM i opór wewnętrzny baterii | 4 | `2024-czerwiec-9-2` |
| Prąd elektryczny | Opór włókna żarówki a temperatura | 3 | `2023-maj-8-2` |
| Magnetyzm i indukcja | Ruch protonu w polu magnetycznym | 4 | `2023-maj-7-3` |
| Magnetyzm i indukcja | Poprzeczka na szynach w polu magnetycznym | 4 | `2023-czerwiec-5-4` |
| Fale i optyka | Obraz rzeczywisty w soczewce skupiającej | 4 | `2024-czerwiec-7-2` |
| Fale i optyka | Zjawisko Dopplera | 4 | `2024-maj-4-2` |
| Fale i optyka | Natężenie i poziom natężenia dźwięku | 3 | `2025-maj-4-1` |
| Fizyka atomowa | Emisja fotonu przez atom wodoru | 3 | `2024-grudzien-9-3` |
| Fizyka atomowa | Zjawisko fotoelektryczne | 4 | brak |
| Relatywistyka i fizyka jądrowa | Energia wiązania jądra | 4 | `2023-maj-11-3` |
| Relatywistyka i fizyka jądrowa | Energia i prędkość relatywistyczna | 3 | `2023-maj-10-2` |
| Relatywistyka i fizyka jądrowa | Prawo rozpadu promieniotwórczego | 3 | brak |

Identyfikator `2025-maj-5-3` oznacza maj 2025, zadanie 5.3. „Brak” oznacza typowe zadanie maturalne bez jednego konkretnego pierwowzoru w bazie.

## Rozwijanie projektu

| Ścieżka | Zawartość |
| --- | --- |
| `app.py` | interfejs (Streamlit) |
| `src/matura/arkusze.py` | pobieranie PDF-ów i wycinanie zadań |
| `src/matura/szablony/` | szablony nowych zadań |
| `src/matura/generator.py` | losowanie zadań i sprawdzanie odpowiedzi |
| `src/matura/arkusz_probny.py`, `postepy.py`, `baza.py` | arkusz próbny, historia wyników, odczyt i kontrola danych |
| `data/zadania.json`, `data/obrazy/` | baza zadań CKE i wycinki |
| `web/`, `src/matura/strona_web.py` | wersja webowa: strona i jej budowanie |
| `tests/` | testy |

Polecenia (po pierwszym uruchomieniu `start.command`):

```bash
PYTHONPATH=src .venv/bin/python -m pytest -q
PYTHONPATH=src .venv/bin/python -m matura waliduj
PYTHONPATH=src .venv/bin/python -m matura lista --dzial grawitacja
PYTHONPATH=src .venv/bin/python -m matura pobierz
PYTHONPATH=src .venv/bin/python -m matura wytnij --sesja 2025-maj
```

**Nowy egzamin:** dopisz adresy PDF-ów w `SESJE_CKE` (`src/matura/arkusze.py`), potem uruchom `pobierz` i `wytnij`.

**Nowy typ zadania:**

1. W pliku działu w `src/matura/szablony/` napisz funkcję losującą dane oraz funkcję z dekoratorem `@szablon`, która zwraca treść, wyniki i kroki rozwiązania. Najprostszy wzór to `rownia` w `mechanika.py`.
2. W `tests/test_szablony.py` dopisz obliczenie wyniku inną metodą i dodaj je do słownika `NIEZALEZNE`.
3. Uruchom testy. Nowy typ sam pojawi się w aplikacji.

Format danych opisuje [docs/INTERFACES.md](docs/INTERFACES.md), a dalsze kroki [docs/PLAN.md](docs/PLAN.md).

## Narzędzia AI

Pomysł, decyzje i uwagi są autora. Kod, nowe zadania i animacje napisały modele AI:

| Narzędzie | Co zrobiło |
| --- | --- |
| Claude Opus 5.6 w programie [Claude Code](https://claude.com/product/claude-code) | prawie wszystko: program wycinający zadania z arkuszy CKE, nowe zadania, wszystkie animacje, wygląd i kod strony, aplikację lokalną oraz większość testów i tekstów |
| DeepSeek V4.1 Flash w programie [Cline](https://cline.bot) | pierwszą wersję generatora i trzech szablonów: `rzut_ukosny`, `spadek_energia`, `obwod_prad`; później przerobił je Claude Opus |
| mai-code-2-flash w programie [GitHub Copilot](https://github.com/features/copilot) | bazę zadań (`src/matura/baza.py`), jej polecenia i testy |
| [delegAItor](https://github.com/jakmatura/delegAItor), własne narzędzie autora, tu w lżejszej wersji | podział projektu na małe zadania dla tańszych modeli; użyty na początku, pracę rozdzielał wtedy Claude Haiku 5.5 |
| [Mobbin](https://mobbin.com), biblioteka ekranów z prawdziwych aplikacji | inspiracje do wyglądu strony |

Strona i aplikacja nie łączą się z żadnym modelem AI. Jak sprawdzane są wyniki, opisuje [Skąd wiadomo, że wyniki są poprawne](#skąd-wiadomo-że-wyniki-są-poprawne).

## Licencja

Kod, nowe zadania i animacje są na licencji [MIT](LICENSE): można ich używać, zmieniać je i rozpowszechniać, także w innych projektach, pod warunkiem zachowania informacji o autorze i licencji.

Licencja MIT **nie obejmuje**:

- zadań egzaminacyjnych i zasad oceniania w `data/`, które pochodzą od Centralnej Komisji Egzaminacyjnej (https://cke.gov.pl); projekt jest nieoficjalny i niezwiązany z CKE;
- nazwy i logo JakMaTura (`web/logo.jpg`, `web/jak.webp`);
- dołączonych bibliotek: KaTeX (licencja MIT, `web/vendor/katex/LICENSE`) i kroju pisma Lexend (licencja OFL, `web/vendor/lexend/LICENSE`).

Wycinanie zadań z PDF-ów korzysta z biblioteki PyMuPDF, instalowanej osobno, na licencji AGPL.
