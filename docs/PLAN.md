# Plan: baza zadań z fizyki (matura rozszerzona)

## Cel

Jedno miejsce do nauki: prawdziwe zadania CKE z oficjalnymi rozwiązaniami, nowe zadania
tworzone na ich podstawie oraz informacja, które działy wymagają powtórki.

## Główne decyzje

| Decyzja | Powód |
| --- | --- |
| Zadania CKE pokazujemy jako wycinki z arkusza (PNG) | Rysunki, wykresy i wzory są wtedy dokładnie takie jak na egzaminie; tekst z PDF gubi ułamki i rysunki. |
| Tekst z PDF służy tylko do wyszukiwania | Jak wyżej. |
| Rozwiązanie = wycinek z zasad oceniania CKE | Oficjalne, razem ze schematem punktowania. |
| Dział ustalany z kodów podstawy programowej w zasadach oceniania | CKE sama przypisuje każde zadanie, np. „II.7”. Nie zgadujemy. |
| Nowe zadania powstają z szablonów wzorowanych na konkretnych zadaniach CKE | Wynik liczy kod, więc rozwiązanie zawsze zgadza się z danymi. |
| Każdy szablon ma test z niezależnie policzonym wynikiem | Błędny klucz jest gorszy niż brak zadania. |
| GUI: Streamlit, lokalnie | Obsługuje LaTeX i obrazy, nie wymaga serwera ani konta. |

## Etapy

Stan na 2026-12-29: etapy 1–6 gotowe, następny jest etap 7.

1. **Arkusze.** `python -m matura pobierz` i `wytnij`: 7 sesji Formuły 2023 (2023–2026) z zasadami oceniania.
2. **Baza.** Schemat z obrazami, działy zgodne z podstawą programową, walidacja całości.
3. **Generator.** Szablony na poziomie rozszerzonym, z podstawieniem liczb w rozwiązaniu, po kilka na dział.
4. **GUI.** Zadania CKE, nowe zadania ze sprawdzaniem wyniku, próbny arkusz na 60 punktów, postępy.
5. **GitHub.** Publiczne repo z kodem na licencji MIT i strona na GitHub Pages.
6. **Zadania z życia.** 12 zadań w stylu maturalnym z interaktywną animacją w rozwiązaniu, co najmniej jedno z każdego działu.
7. **Dalej, stopniowo.**
   - więcej szablonów (teraz 27): najpierw działy z największą liczbą punktów w arkuszach i najsłabszym wynikiem ucznia;
   - Formuła 2015 (2015–2022), inna numeracja podstawy programowej, więc potrzebna osobna tabela działów;
   - zadania jakościowe (prawda/fałsz, uzasadnij) pisane przez model językowy, oznaczone jako niezweryfikowane do czasu sprawdzenia;
   - wydruk arkusza próbnego do PDF.

## Czego nie robimy

- Nie obejmujemy materiałów CKE licencją projektu; przy zadaniach podajemy ich źródło.
- Nie poprawiamy treści CKE.
