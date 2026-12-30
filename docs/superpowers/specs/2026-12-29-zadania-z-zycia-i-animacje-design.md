# Projekt: zadania maturalne z życia, z animacją w rozwiązaniu

Oznaczenie **[U]** to decyzja ucznia, **[A]** to propozycja autora, którą można zmienić.

## Cel

Powstają nowe zadania, które mogłyby się pojawić na maturze rozszerzonej, a po włączeniu „Pokaż rozwiązanie” częścią rozwiązania jest interaktywna animacja. **[U]** Zadanie, rozwiązanie i animacja powstają razem, jako jedna całość.

## Jedno zadanie

1. **Sytuacja** znana z codzienności. **[U]**
2. **Treść w stylu CKE:** wspólny wstęp, założenia, 2–4 podpunkty z punktami, polecenia takie jak w arkuszach („Zapisz obliczenia”, „Zaznacz odpowiedź A, B albo C i jej uzasadnienie 1., 2. albo 3.”). Co najmniej jeden podpunkt rachunkowy i jeden pojęciowy. **[A]**
3. **Rozwiązanie** podpunkt po podpunkcie, z losowanymi liczbami, oraz **zasady oceniania**.
4. **Animacja** w rozwiązaniu: te same oznaczenia, wzory i dane co w zadaniu. Na początku pokazuje dokładnie obliczone wyniki, a po zmianie danych nowe. Pozwala zobaczyć także odpowiedź na podpunkt pojęciowy.

Zadania są przygotowane wcześniej i sprawdzone; aplikacja nie korzysta ze sztucznej inteligencji na żywo. **[U]**

## Animacja

- Uczeń zmienia dane, odruchowo przewiduje skutek i widzi go w tej samej chwili. Ruch trwa cały czas, bez przycisku „start” i bez pytań kontrolnych. **[U]**
- Chwyta się sam obiekt, a suwaki pokazują dokładne wartości i działają z klawiatury. **[A]**
- Mało tekstu: strzałki, najważniejszy wykres i wzory z bieżącymi wynikami. **[A]**

## Zadania

| Id | Sytuacja | Podpunkty | Co się zmienia w animacji |
| --- | --- | --- | --- |
| `hustawka` (**gotowe**) | Huśtanie na siedząco i na stojąco | okres; prędkość i siła lin na dole; co zmienia wstanie | odległość od osi, wychylenie, masa |
| `skrzynia-na-pochylni` (**gotowe**) | Skrzynia na pochylni samochodu dostawczego | kąt, przy którym ruszy; przyspieszenie; wpływ masy | kąt pochylni, tarcie, masa |
| `sciemniacz` (**gotowe**) | Lampka z opornikiem suwakowym zasilana baterią | natężenie i napięcie; moc żarówki; co pokaże woltomierz po przesunięciu suwaka | położenie suwaka, SEM, opór wewnętrzny |
| `telefon-na-desce` (**gotowe**) | Telefon na desce rozdzielczej podczas hamowania | największe opóźnienie; droga hamowania; uderzenie w szybę; ruch względem jezdni | hamowanie, tarcie, prędkość |
| `rzut-do-kosza` (**gotowe**) | Rzut do kosza | prędkość początkowa; największa wysokość; prędkość w najwyższym punkcie | prędkość, kąt i wysokość rzutu |
| `butelka-z-lodowki` (**gotowe**) | Pusta butelka zakręcona w lodówce i postawiona na stole | ciśnienie; siła na nakrętkę; wpływ objętości | temperatura, objętość |
| `stacja-kosmiczna` (**gotowe**) | Dlaczego astronauci się unoszą | przyspieszenie grawitacyjne; okres; przyczyna nieważkości | wysokość orbity |
| `naelektryzowane-balony` (**gotowe**) | Dwa potarte balony na nitkach | siła; ładunek; skutek zbliżenia | ładunek, masa, długość nitek |
| `dynamo-rowerowe` (**gotowe**) | Lampka świeci jaśniej, gdy jedzie się szybciej | największa SEM; częstotliwość; wpływ prędkości | prędkość, liczba zwojów |
| `lampa-w-basenie` (**gotowe**) | Krąg światła na wodzie nad lampą | kąt graniczny; promień kręgu; wpływ głębokości | głębokość, współczynnik załamania |
| `swiecaca-dioda` (**gotowe**) | Kolor diody LED i jej napięcie | energia fotonu; liczba fotonów; porównanie barw | długość fali, moc |
| `promieniotworczy-banan` (**gotowe**) | Potas-40 w bananie | liczba jąder; aktywność; wpływ czasu połowicznego rozpadu | czas połowicznego rozpadu, liczba jąder |

Każdy dział podstawy programowej ma co najmniej jedno zadanie. **[A]**

## W aplikacji

- Na stronie „Nowe zadania” przełącznik **„Zadania z życia”**. Po włączeniu lista typów i losowanie obejmują tylko te zadania, po wyłączeniu tylko wcześniejsze 27 typów. **[A]**
- Wyniki liczbowe są sprawdzane jak dotąd (tolerancja 2%), pytania zamknięte po zaznaczeniu odpowiedzi i uzasadnienia. Punkty uczeń przyznaje sobie według zasad oceniania.
- Animacje do wcześniejszych 27 typów mogą powstać później; nie są częścią tego projektu. **[A]**

## Budowa

- `src/matura/szablony/zycie.py`: zadania. Funkcja szablonu zwraca dodatkowo słownik z polami `wybory`, `zasady` i `animacja` (opis w `docs/INTERFACES.md`).
- `src/matura/animacje/<nazwa>.js`: animacja z fizyką w osobnych, czystych funkcjach; `wspolne.js` zawiera chwytanie, strzałki i pętlę ruchu. Bez zewnętrznych bibliotek i bez internetu.

## Sprawdzanie

- Wynik każdego zadania jest w testach liczony także inną metodą.
- Funkcje fizyczne animacji muszą dać te same liczby co rozwiązanie (test w Node; bez Node jest pomijany).
- Każde zadanie z życia musi mieć animację, inaczej test nie przejdzie.
- Każda animacja jest wypróbowana w przeglądarce, także przy szerokości telefonu.

## Kolejność

1. `hustawka`: wzór dla pozostałych. Uczeń go wypróbowuje, zanim powstaną następne.
2. `skrzynia-na-pochylni` i `sciemniacz`.
3. Pozostałe zadania, po kilka naraz.
