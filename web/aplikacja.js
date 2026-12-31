// Interfejs wersji webowej. Dane przygotowuje `python -m matura strona`.
const $ = (id) => document.getElementById(id);
const TRESC = $("tresc");
let CKE, NOWE, DZIALY;
// Wersja plików w adresach: bez niej przeglądarka łączyła nową stronę ze starym wyglądem z pamięci.
const WERSJA = "WERSJA_PLIKOW";

const wzor = (t, blok = false) => katex.renderToString(t, { displayMode: blok, throwOnError: false, output: "html" });
const md = (t) => markdown(t, wzor);

// --- pamięć przeglądarki -------------------------------------------------
const PAMIEC = { postepy: "matura-postepy", zapisane: "matura-zapisane", arkusz: "matura-arkusz" };
function czytaj(klucz, domyslnie) {
  try {
    return JSON.parse(localStorage.getItem(PAMIEC[klucz])) ?? domyslnie;
  } catch {
    return domyslnie;
  }
}
function pisz(klucz, wartosc) {
  try {
    localStorage.setItem(PAMIEC[klucz], JSON.stringify(wartosc));
  } catch {
    alert("Przeglądarka nie pozwala zapisać wyniku. Wyłącz tryb prywatny albo zwolnij miejsce.");
  }
}
function zapiszWynik(z, punkty) {
  pisz("postepy", [...czytaj("postepy", []), { id: z.id, dzial: z.dzial, szablon: z.szablon || null, punkty, maks: z.punkty, kiedy: new Date().toISOString().slice(0, 19) }]);
}

// --- wspólne fragmenty ---------------------------------------------------
const losowy = (lista) => lista[Math.floor(Math.random() * lista.length)];
const opcje = (lista, wybrana) => lista.map(([w, t]) => `<option value="${html(w)}"${w === wybrana ? " selected" : ""}>${html(t)}</option>`).join("");
const obrazy = (lista, opis) => lista.map((s) => `<img class="wycinek" loading="lazy" src="obrazy/${s}" alt="${html(opis)}">`).join("");
const dzialyCke = () => Object.fromEntries(CKE.map((z) => [z.id, z.dzial]));
const ikona = (szablon, dzial, klasa = "") => `<span class="ikona ${klasa}" style="${kolor(dzial)}">${ilustracja(szablon, dzial)}</span>`;
const znaczek = (dzial) => `<span class="znaczek" style="${kolor(dzial)}">${ikona(null, dzial, "mala")}${html(DZIALY[dzial])}</span>`;
const cofnij = (adres, tekst) => `<a class="cofnij" href="${adres}">${ZNAKI.wstecz}${tekst}</a>`;
const adresAnimacji = (a, skrot) => `animacje/${a.nazwa}.html?v=${WERSJA}${skrot ? "&skrot" : ""}#${encodeURIComponent(JSON.stringify(a.dane))}`;
const numer = (z) => z.temat.replace("Zadanie ", "");
const przyciskiPunktow = (z, wybrane, zablokowane) =>
  Array.from({ length: z.punkty + 1 }, (_, i) => `<button data-punkty="${i}" aria-pressed="${wybrane === i}"${zablokowane ? " disabled" : ""}>${i}</button>`).join("");

function rozwiazanie(z) {
  const animacja = z.animacja
    ? `<div class="karta animacja"><h3>Zobacz, dlaczego tak jest</h3><p>Zmieniaj dane i patrz, co się dzieje.${z.obrazy_rozwiazania ? " Animacja jest dodatkiem do rozwiązania i nie pochodzi od CKE." : ""}</p><iframe title="Animacja: ${html(z.temat)}" src="${adresAnimacji(z.animacja)}"></iframe></div>`
    : "";
  if (z.obrazy_rozwiazania) return `<div class="karta skan">${obrazy(z.obrazy_rozwiazania, `Rozwiązanie i zasady oceniania: ${z.temat}`)}</div>${animacja}`;
  const kroki = z.rozwiazanie
    .map((k) => `<div class="krok"><h3>${html(k.krok)}</h3><div class="wzor">${wzor(k.wzor, true)}</div>${k.uzasadnienie ? md(k.uzasadnienie) : ""}</div>`)
    .join("");
  const zamkniete = (z.wybory || []).map((w) => `; ${html(w.nazwa)} ${w.pytania.map((p, i) => p.opcje[w.poprawne[i]][0]).join("")}`).join("");
  const zasady = z.zasady ? `<div class="karta zasady"><h3 style="margin-top:12px">Zasady oceniania</h3>${z.zasady.map(md).join("")}</div>` : "";
  return `<div class="kroki">${kroki}</div><div class="wynik">Odpowiedź: ${md(z.odpowiedz)}${zamkniete}</div>${animacja}${zasady}`;
}

// Ramka animacji dopasowuje wysokość do zawartości.
function dopasujRamki(element) {
  for (const ramka of element.querySelectorAll("iframe"))
    ramka.addEventListener("load", () => {
      const cialo = ramka.contentDocument.body;
      const ustaw = () => (ramka.style.height = `${cialo.offsetHeight + 2}px`);
      new ResizeObserver(ustaw).observe(cialo);
      ustaw();
    });
}

// Przycisk „Pokaż rozwiązanie” z samooceną pod spodem.
const ROZWIAZANIE = '<div class="rzad"><button id="pokaz" class="prz" aria-expanded="false">Pokaż rozwiązanie</button></div><div id="rozwiazanie"></div>';
function podepnijRozwiazanie(z) {
  $("pokaz").addEventListener("click", (zd) => {
    const otwarte = zd.target.getAttribute("aria-expanded") !== "true";
    zd.target.setAttribute("aria-expanded", otwarte);
    zd.target.textContent = otwarte ? "Ukryj rozwiązanie" : "Pokaż rozwiązanie";
    zd.target.classList.toggle("bialy", otwarte);
    if (!otwarte) return ($("rozwiazanie").innerHTML = "");
    $("rozwiazanie").innerHTML = `${rozwiazanie(z)}<h3>Ile punktów za Twoje rozwiązanie?</h3><div class="punkty">${przyciskiPunktow(z)}</div><p id="zapisano" class="opis" role="status"></p>`;
    dopasujRamki($("rozwiazanie"));
    for (const b of $("rozwiazanie").querySelectorAll("[data-punkty]"))
      b.addEventListener("click", () => {
        zapiszWynik(z, +b.dataset.punkty);
        for (const c of b.parentElement.children) c.setAttribute("aria-pressed", c === b);
        $("zapisano").innerHTML = `Zapisano: ${b.dataset.punkty} / ${z.punkty}. <a href="#postepy">Zobacz postępy</a>`;
      });
  });
}

// --- Start ---------------------------------------------------------------
const najslabszy = (suma) => Object.entries(suma).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0];
const kartaTypu = (s) => `<li><a class="karta typ" style="${kolor(s.dzial)}" href="#nowe/${s.id}">${ikona(s.id, s.dzial)}<span><strong>${html(s.temat)}</strong><small>${html(DZIALY[s.dzial])} · ${punktyTxt(s.zadania[0].punkty)}</small></span></a></li>`;

const GITHUB = "https://github.com/jakmatura/matura-fizyka-web";
// List autora: na końcu strony Start i osobno pod adresem #o-projekcie.
const list = (naglowek) => `<section class="list"><div class="wasko">
  <${naglowek}>Cześć, tu JAK</${naglowek}>
  <p>Dawno się nie odzywałem, a w międzyczasie przestaliśmy być najsprytniejszymi „istotami” we wszechświecie. Co prawda póki co używamy naszych przyjaciół agentów do wypełniania świata memami i slopem oraz ogólnego straszenia ludzi, ale myślę, że najważniejsze to nie panikować.</p>
  <p>Ponieważ spędziłem ostatnie lata gdzieś na granicy fizyki i badań nad sztuczną inteligencją, chciałem się odpłacić i uzupełnić moje youtube’owe szaleństwa o coś bardziej praktycznego.</p>
  <p>Żyjemy w czasach wielkich zmian i to, jak uczyliśmy się do tej pory, nie musi już być najlepszym sposobem. Jaki będzie lepszy? Chyba nikt jeszcze nie wie. Na pewno nasi przyjaciele agenci potrafią świetnie uczyć, pytanie, czy my potrafimy się uczyć od nich. Mnie zajęło to kilka lat, a matura już za kilka miesięcy.</p>
  <p>Naturalnie robię tę stronę po godzinach, gdzieś pomiędzy publikowaniem artykułów naukowych a instalowaniem komputera kwantowego w Holandii. Przy okazji testuję, jak sztuczna inteligencja może pomóc w nauce. To z jej pomocą powstały nowe zadania, animacje i kod strony (<a href="#o-projekcie/narzedzia">zobacz, które narzędzia co zrobiły</a>). Zadania CKE pochodzą z prawdziwych arkuszy.</p>
  <p>Liczę na feedback, więc projekt jest otwarty. Jeśli widzisz błąd, coś jest niejasne albo masz pomysł na zadanie, daj znać. AI czasem się myli, ale ja dużo bardziej, więc każda uwaga się przyda.</p>
  <p>Pozdrawiam z Holandii,<br><strong>JAK</strong></p>
  <div class="rzad"><a class="prz" href="${GITHUB}/issues/new" target="_blank" rel="noopener">Zgłoś błąd lub pomysł</a><a class="prz bialy" href="${GITHUB}" target="_blank" rel="noopener">Zobacz projekt na GitHubie</a></div>
</div></section>`;
// Jawna lista narzędzi AI: co które zrobiło. Ta sama lista jest w README.
const odnosnik = (adres, tekst) => `<a href="${adres}" target="_blank" rel="noopener">${tekst}</a>`;
const NARZEDZIA = [
  ["Claude Opus 5.6", `w programie ${odnosnik("https://claude.com/product/claude-code", "Claude Code")}`, "Prawie wszystko: program wycinający zadania z arkuszy CKE, nowe zadania, wszystkie animacje, wygląd i kod strony oraz większość testów i tekstów."],
  ["DeepSeek V4.1 Flash", `w programie ${odnosnik("https://cline.bot", "Cline")}`, "Pierwsza wersja generatora i trzech typów zadań: rzutu ukośnego, spadku i obwodu prądu. Później przerobił je Claude Opus."],
  ["mai-code-2-flash", `w programie ${odnosnik("https://github.com/features/copilot", "GitHub Copilot")}`, "Baza zadań, czyli wczytywanie, sprawdzanie i filtrowanie."],
  [odnosnik("https://github.com/jakmatura/delegAItor", "delegAItor"), "moje własne narzędzie, tu w lżejszej wersji", "Dzieli projekt na małe kawałki i rozdaje je tańszym modelom. Tak powstały pierwsze części. Pracę rozdzielał wtedy Claude Haiku 5.5."],
  [odnosnik("https://mobbin.com", "Mobbin"), "biblioteka ekranów z prawdziwych aplikacji", "Inspiracje do wyglądu strony."],
];
const narzedzia = () => `<section class="narzedzia"><div class="wasko">
  <h2 id="narzedzia">Kto tu co zrobił</h2>
  <p>Pomysł, decyzje i uwagi są moje. Kod, nowe zadania i animacje napisały modele AI. Oto one i pozostałe narzędzia:</p>
  <dl class="karta">${NARZEDZIA.map(([nazwa, gdzie, rola]) => `<div><dt>${nazwa}<small>${gdzie}</small></dt><dd>${rola}</dd></div>`).join("")}</dl>
  <h3>Czy można temu ufać?</h3>
  <p>Zadania CKE, zasady oceniania i podział na działy pochodzą od CKE. AI napisało tylko program, który wycina je z oficjalnych arkuszy.</p>
  <p>Nowe zadania nie powstają na żywo. To gotowe szablony, w których losują się tylko liczby, a testy porównują wyniki z obliczeniem inną metodą albo z wartościami z tablic. Błąd i tak może się trafić, więc jeśli coś się nie zgadza, ${odnosnik(`${GITHUB}/issues/new`, "daj znać")}.</p>
</div></section>`;
const stronaList = () => { TRESC.innerHTML = list("h1") + narzedzia(); };

function stronaStart() {
  const lata = CKE.map((z) => z.rok);
  const sesje = new Set(CKE.map((z) => `${z.rok}-${z.sesja}`)).size;
  const zycie = NOWE.filter((s) => s.zycie);
  const przyklad = NOWE.find((s) => s.id === "hustawka").zadania[0].animacja;
  const slaby = najslabszy(podsumowanie(czytaj("postepy", []), dzialyCke()));
  const wyjasnienie = (rys, barwa, tytul, tresc, adres, przycisk) => `<article class="karta wyjasnienie"><header><span class="ikona" style="--d:${barwa}">${ILUSTRACJE[rys]}</span><h3 style="font-size:1.25rem">${tytul}</h3></header>${tresc}<a class="prz bialy" href="${adres}">${przycisk}</a></article>`;
  TRESC.innerHTML = `
    <section class="bohater"><div class="szeroko">
      <div>
        <h1>Fizyka, którą możesz <em>poruszyć</em></h1>
        <p>Przygotuj się do matury rozszerzonej na prawdziwych zadaniach CKE i na nowych zadaniach z animacjami. Za darmo i bez konta.</p>
        <div class="rzad"><a class="prz" href="#nowe">Wybierz zadanie</a><a class="prz bialy" href="#cke">Zadania CKE</a></div>
      </div>
      <div class="pokaz">
        <p><strong>Wypróbuj:</strong> przeciągnij okrągły uchwyt w górę, jakby dziewczynka wstawała. Co się dzieje z okresem <i>T</i>?</p>
        <iframe title="Animacja: huśtawka" src="${adresAnimacji(przyklad, true)}"></iframe>
        <details><summary>Dlaczego tak jest?</summary><p>Gdy dziewczynka wstaje, środek jej masy jest bliżej osi obrotu. Mniejsza odległość <i>l</i> oznacza krótszy okres, więc huśtawka waha się szybciej. Masa nie ma tu znaczenia.</p></details>
      </div>
    </div></section>
    <div class="szeroko">
      ${slaby ? `<div class="karta powrot">${ikona(null, slaby[0])}<div><strong>Twój najsłabszy dział: ${html(DZIALY[slaby[0]])}</strong><p class="opis" style="margin:2px 0">${slaby[1][0]} z ${slaby[1][1]} pkt</p></div><button class="prz" id="cwicz">Ćwicz ten dział</button></div>` : ""}
      <section class="sekcja">
        <h2>Zadania z życia</h2>
        <p>Zadania w stylu maturalnym o rzeczach, które znasz. W rozwiązaniu każdego jest animacja: zmieniasz dane i od razu widzisz skutek.</p>
        <ul class="siatka">${zycie.map(kartaTypu).join("")}</ul>
      </section>
      <section class="sekcja">
        <h2>Co tu znajdziesz</h2>
        <div class="wyjasnienia">
          ${wyjasnienie("cke", "#8a5fd0", "Zadania CKE", `<p>${CKE.length} zadań i podpunktów z ${sesje} egzaminów z lat ${Math.min(...lata)}–${Math.max(...lata)}, wyciętych z oryginalnych arkuszy.</p><ul><li>Wybierz dział, egzamin albo wpisz słowo z treści.</li><li>Rozwiąż na kartce, a potem porównaj z oficjalnym rozwiązaniem i zasadami oceniania.</li><li>Przyznaj sobie punkty. Zadania do poprawy łatwo potem znaleźć.</li></ul>`, "#cke", "Otwórz zadania CKE")}
          ${wyjasnienie("sciemniacz", "#e0a100", "Nowe zadania i animacje", `<p>${NOWE.length} typów zadań, za każdym razem z innymi liczbami.</p><ul><li>Wpisz wynik, a strona go sprawdzi. Różnica do 2% jest w porządku, więc możesz zaokrąglać.</li><li>Zobacz rozwiązanie krok po kroku.</li><li>W ${zycie.length} zadaniach z życia poruszaj animacją, żeby zrozumieć wynik.</li></ul>`, "#nowe", "Wybierz nowe zadanie")}
          ${wyjasnienie("arkusz", "#3b6ef5", "Arkusz próbny", "<p>Zestaw całych zadań CKE z różnych działów, razem dokładnie 60 punktów, jak na egzaminie.</p><ul><li>Strona pokazuje, o której minie 180 minut.</li><li>Po pracy porównaj rozwiązania z zasadami oceniania i wpisz punkty.</li><li>Arkusz nie zniknie, gdy zamkniesz stronę.</li></ul>", "#arkusz", "Przejdź do arkusza")}
          ${wyjasnienie("postepy", "#2fa84f", "Postępy", "<p>Twoja skuteczność w każdym dziale, od najsłabszego, żeby było widać, co powtórzyć.</p><ul><li>Liczy się ostatnie podejście do zadania.</li><li>Wyniki są tylko w Twojej przeglądarce i nikt inny ich nie widzi.</li><li>Na inne urządzenie przeniesiesz je przyciskiem „Pobierz kopię”.</li></ul>", "#postepy", "Zobacz postępy")}
        </div>
      </section>
      <section class="sekcja">
        <h2>Od czego zacząć</h2>
        <ol class="plan"><li>Rozwiąż arkusz próbny.</li><li>Sprawdź w Postępach najsłabszy dział.</li><li>Przerób zadania CKE z tego działu.</li><li>Utrwal je na nowych zadaniach.</li></ol>
      </section>
      <section class="sekcja">
        <h2>Strona jako aplikacja w telefonie</h2>
        <p><strong>iPhone:</strong> otwórz stronę w Safari i wybierz Udostępnij, a potem „Do ekranu początkowego”.</p>
        <p><strong>Android:</strong> otwórz stronę w Chrome i wybierz z menu „Dodaj do ekranu głównego”.</p>
        <p>Nowe zadania i animacje działają potem także bez internetu, a z zadań CKE te, które już były otwarte.</p>
      </section>
    </div>
    ${list("h2")}`;
  dopasujRamki(TRESC);
  if (slaby)
    $("cwicz").addEventListener("click", () => {
      Object.assign(filtr, { dzial: slaby[0], sesja: "", stan: "", tekst: "" });
      location.hash = "#cke";
    });
}

// --- Zadania CKE ---------------------------------------------------------
const ZNAK_ANIMACJI = '<span class="z-animacja" role="img" aria-label="z animacją"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.500V17.500L18 12Z"/></svg></span>';
const filtr = { dzial: "", sesja: "", stan: "", tekst: "" };
function przefiltrowane() {
  const wyniki = ostatnie(czytaj("postepy", []));
  return CKE.filter((z) => {
    const w = wyniki[z.id];
    return (
      (!filtr.dzial || z.dzial === filtr.dzial) &&
      (!filtr.sesja || `${z.rok}-${z.sesja}` === filtr.sesja) &&
      z.tresc.toLowerCase().includes(filtr.tekst.toLowerCase().trim()) &&
      (filtr.stan !== "nowe" || !w) &&
      (filtr.stan !== "animacja" || z.animacja) &&
      (filtr.stan !== "poprawa" || (w && w.punkty < w.maks))
    );
  });
}

function stronaCke(id) {
  const z = CKE.find((x) => x.id === id);
  if (z) return pokazCke(z);
  const sesje = [...new Map(CKE.map((x) => [`${x.rok}-${x.sesja}`, egzamin(x)]))];
  const dzialy = Object.keys(DZIALY).filter((d) => CKE.some((x) => x.dzial === d));
  TRESC.innerHTML = `<div class="szeroko"><h1>Zadania CKE</h1>
    <p class="opis">Wybierz zadanie. Kolor oznacza dział, a pod numerem widać punkty albo Twój ostatni wynik. Znak ${ZNAK_ANIMACJI} oznacza animację w rozwiązaniu.</p>
    <div class="dzialy" role="group" aria-label="Dział"><button data-dzial="" aria-pressed="${!filtr.dzial}">Wszystkie</button>${dzialy.map((d) => `<button data-dzial="${d}" aria-pressed="${filtr.dzial === d}" style="${kolor(d)}">${ikona(null, d, "mala")}${html(DZIALY[d])}</button>`).join("")}</div>
    <div class="filtry">
      <label class="pole">Szukaj w treści<input type="search" id="f-tekst" placeholder="np. soczewka" value="${html(filtr.tekst)}"></label>
      <label class="pole">Egzamin<select id="f-sesja">${opcje([["", "Wszystkie"], ...sesje], filtr.sesja)}</select></label>
      <label class="pole">Pokaż<select id="f-stan">${opcje([["", "Wszystkie"], ["nowe", "Nierozwiązane"], ["poprawa", "Do poprawy"], ["animacja", "Z animacją"]], filtr.stan)}</select></label>
    </div><div id="mapa"></div></div>`;
  const mapa = () => {
    const wyniki = ostatnie(czytaj("postepy", []));
    const lista = przefiltrowane();
    const egzaminy = Map.groupBy ? Map.groupBy(lista, egzamin) : lista.reduce((m, x) => m.set(egzamin(x), [...(m.get(egzamin(x)) || []), x]), new Map());
    $("mapa").innerHTML = lista.length
      ? [...egzaminy]
          .map(([nazwa, zadania]) => {
            const ile = zadania.filter((x) => wyniki[x.id]).length;
            return `<section><div class="egzamin"><h2>${nazwa}</h2><span class="opis">${ile ? `ocenione: ${ile} z ${zadania.length}` : `zadania: ${zadania.length}`}</span></div>
              <ul class="kafle">${zadania
                .map((x) => {
                  const w = wyniki[x.id];
                  return `<li><a class="kafel ${w ? (w.punkty === w.maks ? "pelny" : "czesc") : ""}" style="${kolor(x.dzial)}" href="#cke/${x.id}" title="${html(DZIALY[x.dzial])}${x.animacja ? ", z animacją w rozwiązaniu" : ""}">${x.animacja ? ZNAK_ANIMACJI : ""}<strong>${numer(x)}</strong><small>${w ? `${w.punkty} / ${w.maks}` : `${x.punkty} pkt`}</small></a></li>`;
                })
                .join("")}</ul></section>`;
          })
          .join("")
      : '<div class="karta pusto"><span class="jak-kafel"></span><div><h3>Nic tu nie pasuje</h3><p>Zmień dział, egzamin lub szukane słowo.</p></div></div>';
  };
  for (const b of TRESC.querySelectorAll("[data-dzial]"))
    b.addEventListener("click", () => {
      filtr.dzial = b.dataset.dzial;
      for (const c of b.parentElement.children) c.setAttribute("aria-pressed", c === b);
      mapa();
    });
  for (const [nazwa, zdarzenie] of [["tekst", "input"], ["sesja", "change"], ["stan", "change"]])
    $(`f-${nazwa}`).addEventListener(zdarzenie, (zd) => {
      filtr[nazwa] = zd.target.value;
      mapa();
    });
  mapa();
}

function pokazCke(z) {
  // Kolejność według filtrów; zadanie spoza nich przeglądamy w całej bazie.
  let lista = przefiltrowane();
  if (!lista.includes(z)) lista = CKE;
  const i = lista.indexOf(z);
  const grupa = grupy(CKE).get(`${z.rok}-${z.sesja}-${z.numer}`);
  const wczesniejsze = grupa.slice(0, grupa.indexOf(z));
  const podobne = NOWE.filter((s) => s.wzorzec === z.id);
  const w = ostatnie(czytaj("postepy", []))[z.id];
  const sasiad = (o) => `#cke/${lista[(i + o + lista.length) % lista.length].id}`;
  TRESC.innerHTML = `<div class="wasko">${cofnij("#cke", "Zadania CKE")}
    <div class="tytul">${ikona(null, z.dzial)}<h1>${html(z.temat)}, ${egzamin(z)}</h1></div>
    <div class="meta">${znaczek(z.dzial)}<span>${punktyTxt(z.punkty)}</span>${w ? `<span>ostatni wynik: ${w.punkty} / ${w.maks}</span>` : ""}<span>podstawa programowa: ${z.wymagania.join(", ") || "brak"}</span></div>
    <div class="karta skan">${obrazy(z.obrazy, `Treść: ${z.temat}, ${egzamin(z)}`)}</div>
    ${wczesniejsze.length ? `<details><summary>Wcześniejsze podpunkty tego zadania</summary><div class="karta skan">${wczesniejsze.map((x) => obrazy(x.obrazy.slice(-1), x.temat)).join("")}</div></details>` : ""}
    ${ROZWIAZANIE}
    ${podobne.length ? `<h2 style="margin-top:30px">Ćwicz podobne z innymi liczbami</h2><ul class="siatka">${podobne.map(kartaTypu).join("")}</ul>` : ""}
    <div class="rzad" style="justify-content:space-between;margin-top:36px"><a class="prz bialy" id="poprzednie" href="${sasiad(-1)}">${ZNAKI.wstecz}Poprzednie</a><a class="prz bialy" id="nastepne" href="${sasiad(1)}">Następne${ZNAKI.dalej}</a></div></div>`;
  podepnijRozwiazanie(z);
}

// --- Nowe zadania --------------------------------------------------------
let klasyczne = false;

function stronaNowe(szablonId, wariant) {
  const s = NOWE.find((x) => x.id === szablonId);
  if (s) {
    const zapisane = czytaj("zapisane", []).find((x) => x.id === wariant);
    const z = s.zadania.find((x) => x.id === wariant) || zapisane || losowy(s.zadania);
    // Wariant trafia do adresu, żeby odświeżenie strony nie zmieniło liczb.
    history.replaceState(null, "", `#nowe/${s.id}/${z.id}`);
    return pokazNowe(s, z);
  }
  const zapisane = czytaj("zapisane", []).filter((z) => NOWE.some((x) => x.id === z.szablon));
  const typy = NOWE.filter((x) => x.zycie !== klasyczne);
  const lista = klasyczne
    ? Object.keys(DZIALY)
        .filter((d) => typy.some((x) => x.dzial === d))
        .map((d) => `<h2 class="dzial">${ikona(null, d, "mala")}${html(DZIALY[d])}</h2><ul class="siatka">${typy.filter((x) => x.dzial === d).map(kartaTypu).join("")}</ul>`)
        .join("")
    : `<ul class="siatka">${typy.map(kartaTypu).join("")}</ul>`;
  TRESC.innerHTML = `<div class="szeroko"><h1>Nowe zadania</h1>
    <p>${klasyczne ? "Krótsze zadania podobne do maturalnych, ułożone działami." : "Zadania w stylu maturalnym o rzeczach, które znasz, z animacją w rozwiązaniu."} Za każdym razem dostajesz inne liczby.</p>
    <div class="przelacznik" role="group" aria-label="Rodzaj zadań"><button data-klasyczne="" aria-pressed="${!klasyczne}">Z życia</button><button data-klasyczne="1" aria-pressed="${klasyczne}">Klasyczne</button></div>
    <div class="rzad"><button class="prz" id="losuj">${ZNAKI.kostka}Wylosuj za mnie</button></div>
    ${lista}
    ${zapisane.length ? `<h2 class="dzial">Zapisane na później</h2><ul class="siatka">${zapisane.map((z) => `<li><a class="karta typ" style="${kolor(z.dzial)}" href="#nowe/${z.szablon}/${z.id}">${ikona(z.szablon, z.dzial)}<span><strong>${html(z.temat)}</strong><small>zestaw liczb ${html(z.id.slice(-4))}</small></span></a></li>`).join("")}</ul>` : ""}</div>`;
  $("losuj").addEventListener("click", () => (location.hash = `#nowe/${losowy(typy).id}`));
  for (const b of TRESC.querySelectorAll("[data-klasyczne]"))
    b.addEventListener("click", () => {
      klasyczne = Boolean(b.dataset.klasyczne);
      stronaNowe();
    });
}

function pokazNowe(s, z) {
  klasyczne = !s.zycie;
  const [przed, po] = z.tresc.split("[rysunek]");
  const zapisane = czytaj("zapisane", []).some((x) => x.id === z.id);
  TRESC.innerHTML = `<div class="wasko">${cofnij("#nowe", "Nowe zadania")}
    <div class="tytul">${ikona(s.id, s.dzial)}<h1>${html(z.temat)}</h1></div>
    <div class="meta">${znaczek(z.dzial)}<span>${punktyTxt(z.punkty)}</span>${s.wzorzec ? `<a href="#cke/${s.wzorzec}">zadanie CKE, na którym jest wzorowane</a>` : ""}</div>
    <div class="karta tresc">${md(przed)}${po ? `<img src="rysunki/${z.rysunek}" alt="Schemat do zadania">${md(po)}` : ""}</div>
    <div class="rzad"><button class="prz bialy" id="inne">${ZNAKI.kostka}Inne liczby</button><button class="prz bialy" id="zapisz"${zapisane ? " disabled" : ""}>${ZNAKI.zapisz}${zapisane ? "Zapisane" : "Zapisz na później"}</button></div>
    <form id="odpowiedzi">
      <h2 style="margin:30px 0 12px">Twoja odpowiedź</h2>
      <div class="pola">${z.wyniki.map((w, i) => `<label class="pole">${wzor(w.symbol)}${w.jednostka ? ` [${html(w.jednostka)}]` : ""}<input type="text" name="w${i}" autocomplete="off" placeholder="np. 3,2 albo 3,2*10^-7"></label>`).join("")}</div>
      ${(z.wybory || [])
        .map((w, i) => `<h3 style="margin-top:26px">${html(w.nazwa)}</h3>${w.pytania.map((p, j) => `<fieldset><legend>${html(p.tekst)}</legend>${p.opcje.map((o, k) => `<label class="opcja"><input type="radio" name="o${i}-${j}" value="${k}">${html(o)}</label>`).join("")}</fieldset>`).join("")}`)
        .join("")}
      <div id="ocena" role="status"></div>
      <div class="rzad"><button class="prz" id="sprawdz">Sprawdź</button></div>
    </form>${ROZWIAZANIE.replace('class="prz"', 'class="prz bialy"')}</div>`;
  $("inne").addEventListener("click", () => (location.hash = `#nowe/${s.id}/${losowy(s.zadania.filter((x) => x.id !== z.id)).id}`));
  $("zapisz").addEventListener("click", (zd) => {
    pisz("zapisane", [...czytaj("zapisane", []).filter((x) => x.id !== z.id), z]);
    zd.currentTarget.innerHTML = `${ZNAKI.zapisz}Zapisane`;
    zd.currentTarget.disabled = true;
  });
  $("odpowiedzi").addEventListener("submit", (zd) => {
    zd.preventDefault();
    const pola = new FormData(zd.target);
    // Każdy wiersz: [stan, tekst]; stan null oznacza brak odpowiedzi.
    const liczby = z.wyniki.map((w, i) => {
      const [tekst, nazwa] = [pola.get(`w${i}`), wzor(w.symbol)];
      const x = naLiczbe(tekst);
      if (!tekst.trim()) return [null, `${nazwa}: brak odpowiedzi`];
      if (x === null) return [null, `${nazwa}: wpisz samą liczbę, bez jednostki, np. 3,2 albo 3,2*10^-7`];
      return poprawna(x, w.wartosc) ? [true, `${nazwa}: dobrze`] : [false, `${nazwa}: wynik się nie zgadza. Sprawdź jednostki i obliczenia.`];
    });
    const zamkniete = (z.wybory || []).map((w, i) => {
      const odp = w.pytania.map((_, j) => pola.get(`o${i}-${j}`));
      if (odp.includes(null)) return [null, `${html(w.nazwa)} Zaznacz odpowiedź i uzasadnienie.`];
      return odp.every((o, j) => +o === w.poprawne[j]) ? [true, `${html(w.nazwa)} Dobrze`] : [false, `${html(w.nazwa)} Odpowiedź lub uzasadnienie się nie zgadza.`];
    });
    const wiersze = [...liczby, ...zamkniete];
    const dobrze = wiersze.filter(([st]) => st).length;
    const naglowek = dobrze === wiersze.length ? "Świetnie, wszystko dobrze!" : dobrze ? `Dobrze: ${dobrze} z ${wiersze.length}` : "Jeszcze nie teraz. Spróbuj ponownie albo zobacz rozwiązanie.";
    $("ocena").innerHTML = `<div class="ocena ${dobrze === wiersze.length ? "dobrze" : dobrze ? "srednio" : ""}"><span class="jak"></span><div><strong>${naglowek}</strong><ul>${wiersze.map(([st, t]) => `<li class="${st ? "dobrze" : st === false ? "zle" : ""}">${st ? ZNAKI.dobrze : st === false ? ZNAKI.zle : ""}<span>${t}</span></li>`).join("")}</ul></div></div>`;
  });
  podepnijRozwiazanie(z);
}

// --- Arkusz próbny -------------------------------------------------------
function czasTxt(koniec) {
  const minuty = Math.ceil((koniec - Date.now()) / 60000);
  if (minuty <= 0) return "Czas minął. Sprawdź rozwiązania.";
  const zostalo = [Math.floor(minuty / 60) && `${Math.floor(minuty / 60)} h`, minuty % 60 && `${minuty % 60} min`].filter(Boolean).join(" ");
  return `Czas do ${koniec.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}, zostało ${zostalo}`;
}

function stronaArkusz() {
  const stan = czytaj("arkusz", null);
  const poId = Object.fromEntries(CKE.map((z) => [z.id, z]));
  const wazny = stan && stan.zadania.every((id) => poId[id]);
  TRESC.innerHTML = `<div class="wasko"><h1>Arkusz próbny</h1>
    ${
      wazny
        ? '<div class="rzad"><button id="uloz" class="prz bialy">Ułóż nowy arkusz</button></div>'
        : `<div class="karta pusto"><span class="jak-kafel"></span><div><h2>60 punktów, 180 minut</h2><p>Arkusz składa się z całych, prawdziwych zadań CKE z różnych działów. Przygotuj kartki, kalkulator i tablice wzorów.</p>${stan ? "<p>Baza zadań się zmieniła, więc poprzedni arkusz jest nieaktualny.</p>" : ""}<div class="rzad"><button id="uloz" class="prz">Ułóż arkusz i zacznij</button></div></div></div>`
    }<div id="arkusz"></div></div>`;
  $("uloz").addEventListener("click", () => {
    if (wazny && !stan.zapisany && !confirm("Obecny arkusz i wpisane punkty znikną. Ułożyć nowy?")) return;
    pisz("arkusz", { start: Date.now(), zadania: ulozArkusz(CKE).flat().map((z) => z.id), punkty: {}, sprawdzanie: false, zapisany: false });
    stronaArkusz();
    window.scrollTo(0, 0);
  });
  if (!wazny) return;
  const koniec = new Date(stan.start + 180 * 60000);
  $("arkusz").innerHTML = `
    ${stan.zapisany ? "" : `<p class="czas">${ZNAKI.arkusz}<span id="czas">${czasTxt(koniec)}</span></p>`}
    ${[...grupy(stan.zadania.map((id) => poId[id])).values()]
      .map((g, i) => {
        const pokazane = new Set();
        const podpunkty = g.map((z) => {
          const nowe = z.obrazy.filter((o) => !pokazane.has(o));
          nowe.forEach((o) => pokazane.add(o));
          const ocena = stan.sprawdzanie
            ? `<details><summary>Rozwiązanie: ${html(z.temat)}</summary>${rozwiazanie(z)}</details><p style="font-weight:500">Punkty za ${html(z.temat.toLowerCase())}</p>
               <div class="punkty" data-zadanie="${z.id}">${przyciskiPunktow(z, stan.punkty[z.id], stan.zapisany)}</div>`
            : "";
          return `<div class="karta skan">${obrazy(nowe, z.temat)}</div>${ocena}`;
        });
        return `<section class="sekcja" style="margin-top:38px"><div class="tytul">${ikona(null, g[0].dzial)}<div><h2>Zadanie ${i + 1}</h2><p class="opis" style="margin:2px 0 0">${egzamin(g[0])}, zadanie ${g[0].numer} · ${punktyTxt(g.reduce((su, z) => su + z.punkty, 0))}</p></div></div>${podpunkty.join("")}</section>`;
      })
      .join("")}
    ${stan.sprawdzanie ? '<div class="karta ogolem"><div class="kolo" id="kolo"><span id="procent"></span></div><div><h2 id="suma"></h2><p id="brak"></p><button class="prz" id="zapisz-arkusz">Zapisz wynik arkusza</button></div></div>' : '<div class="rzad" style="margin-top:34px"><button class="prz" id="sprawdzam">Koniec pracy, sprawdzam rozwiązania</button></div>'}`;
  const zegar = setInterval(() => ($("czas") ? ($("czas").textContent = czasTxt(koniec)) : clearInterval(zegar)), 20000);
  if (!stan.sprawdzanie) {
    $("sprawdzam").addEventListener("click", () => {
      pisz("arkusz", { ...stan, sprawdzanie: true });
      stronaArkusz();
      window.scrollTo(0, 0);
    });
    return;
  }
  dopasujRamki($("arkusz"));
  const podlicz = () => {
    const suma = Object.values(stan.punkty).reduce((a, b) => a + b, 0);
    const brak = stan.zadania.length - Object.keys(stan.punkty).length;
    $("suma").textContent = `${suma} / 60 pkt`;
    $("procent").textContent = `${Math.round((suma / 60) * 100)}%`;
    $("kolo").style.setProperty("--ile", (suma / 60) * 100);
    $("brak").textContent = stan.zapisany ? "Wynik zapisany w Postępach." : brak ? `Bez oceny: ${brak}. Oceń wszystkie zadania, aby zapisać wynik.` : "Wszystko ocenione.";
    $("zapisz-arkusz").disabled = brak > 0 || stan.zapisany;
  };
  for (const rzad of $("arkusz").querySelectorAll("[data-zadanie]"))
    rzad.addEventListener("click", (zd) => {
      const p = zd.target.dataset.punkty;
      if (p === undefined || stan.zapisany) return;
      stan.punkty[rzad.dataset.zadanie] = +p;
      for (const b of rzad.children) b.setAttribute("aria-pressed", b === zd.target);
      pisz("arkusz", stan);
      podlicz();
    });
  $("zapisz-arkusz").addEventListener("click", () => {
    for (const id of stan.zadania) zapiszWynik(poId[id], stan.punkty[id]);
    stan.zapisany = true;
    pisz("arkusz", stan);
    for (const b of $("arkusz").querySelectorAll("[data-punkty]")) b.disabled = true;
    podlicz();
  });
  podlicz();
}

// --- Postępy -------------------------------------------------------------
function stronaPostepy() {
  const wpisy = czytaj("postepy", []);
  const suma = podsumowanie(wpisy, dzialyCke());
  const razem = [0, 1].map((i) => Object.values(suma).reduce((s, x) => s + x[i], 0));
  const zrobione = new Set(wpisy.map((w) => w.id));
  const proc = ([a, b]) => Math.round((100 * a) / b);
  const dzialy = Object.entries(suma).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
  const reszta = Object.keys(DZIALY).filter((d) => !suma[d] && CKE.some((z) => z.dzial === d));
  TRESC.innerHTML = `<div class="wasko"><h1>Postępy</h1>
    ${
      wpisy.length
        ? `<div class="karta ogolem"><div class="kolo" style="--ile:${proc(razem)}"><span>${proc(razem)}%</span></div><div><h2>${razem[0]} z ${razem[1]} pkt</h2><p>Ocenione zadania CKE: ${CKE.filter((z) => zrobione.has(z.id)).length} z ${CKE.length}</p><p class="opis">Liczy się ostatnie podejście do każdego zadania.</p></div></div>
           <section class="sekcja"><h2>Działy, od najsłabszego</h2>
           ${dzialy.map(([d, x]) => `<a class="pasek" data-dzial="${d}" style="${kolor(d)}" href="#cke">${ikona(null, d)}<span><span class="podpis"><span>${html(DZIALY[d])}</span><span>${proc(x)}% · ${x[0]} z ${x[1]} pkt</span></span><span class="tor" style="display:block"><div style="width:${proc(x)}%"></div></span></span></a>`).join("")}</section>
           ${reszta.length ? `<section class="sekcja"><h2>Jeszcze niećwiczone</h2><div class="rzad" style="gap:9px">${reszta.map((d) => `<a href="#cke" data-dzial="${d}" style="text-decoration:none">${znaczek(d)}</a>`).join("")}</div></section>` : ""}`
        : '<div class="karta pusto"><span class="jak-kafel"></span><div><h2>Tu zobaczysz swoje postępy</h2><p>Rozwiąż pierwsze zadanie i przyznaj sobie za nie punkty.</p><div class="rzad"><a class="prz" href="#nowe">Wybierz zadanie</a></div></div></div>'
    }
    <section class="sekcja"><h2>Kopia wyników</h2>
    <p>Wyniki są zapisane tylko w tej przeglądarce. Kopia pozwala przenieść je na inne urządzenie.</p>
    <div class="rzad"><button class="prz bialy" id="kopia">Pobierz kopię</button><button class="prz bialy" id="wczytaj">Wczytaj kopię</button></div>
    <input type="file" id="plik" accept="application/json,.json" hidden><p id="kopia-stan" role="status"></p></section></div>`;
  for (const a of TRESC.querySelectorAll("[data-dzial]")) a.addEventListener("click", () => Object.assign(filtr, { dzial: a.dataset.dzial, sesja: "", stan: "", tekst: "" }));
  $("kopia").addEventListener("click", () => {
    const dane = Object.fromEntries(Object.keys(PAMIEC).map((k) => [k, czytaj(k, null)]));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dane)], { type: "application/json" }));
    a.download = "matura-fizyka-wyniki.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $("wczytaj").addEventListener("click", () => $("plik").click());
  $("plik").addEventListener("change", async (zd) => {
    try {
      const dane = JSON.parse(await zd.target.files[0].text());
      const dobry = (w) => typeof w.id === "string" && DZIALY[w.dzial] && Number.isInteger(w.punkty) && Number.isInteger(w.maks) && w.maks > 0 && w.punkty >= 0 && w.punkty <= w.maks;
      if (!Array.isArray(dane.postepy) || !dane.postepy.every(dobry)) throw new Error("zły plik");
      if (wpisy.length && !confirm("Wyniki z kopii zastąpią obecne wyniki. Wczytać?")) return;
      // Z kopii bierzemy tylko wyniki: treści zadań z obcego pliku nie trafiają na stronę.
      pisz("postepy", dane.postepy.map(({ id, dzial, szablon, punkty, maks, kiedy }) => ({ id, dzial, szablon, punkty, maks, kiedy })));
      stronaPostepy();
      $("kopia-stan").textContent = "Wczytano wyniki.";
    } catch {
      $("kopia-stan").textContent = "To nie jest plik z kopią wyników.";
    }
  });
}

// --- uruchomienie --------------------------------------------------------
const STRONY = { start: stronaStart, cke: stronaCke, nowe: stronaNowe, arkusz: stronaArkusz, postepy: stronaPostepy, "o-projekcie": stronaList };
const MENU = [["start", "Start", "Start"], ["cke", "Zadania CKE", "CKE"], ["nowe", "Nowe zadania", "Nowe"], ["arkusz", "Arkusz próbny", "Arkusz"], ["postepy", "Postępy", "Postępy"]];

function pokazStrone() {
  const [strona, ...reszta] = location.hash.slice(1).split("/");
  const nazwa = STRONY[strona] ? strona : "start";
  for (const a of document.querySelectorAll(".menu a, .dolne a")) {
    if (a.hash === `#${nazwa}`) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  STRONY[nazwa](...reszta);
}

(async () => {
  if (window.niepelna) return;
  document.querySelector(".menu").innerHTML = MENU.map(([id, nazwa]) => `<a href="#${id}">${nazwa}</a>`).join("");
  document.querySelector(".dolne").innerHTML = MENU.map(([id, , krotko]) => `<a href="#${id}">${ZNAKI[id]}${krotko}</a>`).join("");
  try {
    const [zadania, zycie] = await Promise.all(["zadania", "zycie"].map(async (p) => (await fetch(`${p}.json?v=${WERSJA}`)).json()));
    [CKE, NOWE, DZIALY] = [zadania.cke, [...zadania.nowe, ...zycie], zadania.dzialy];
  } catch {
    brakPliku();
    return;
  }
  try {
    sessionStorage.removeItem("matura-ponowienie");
  } catch {}
  // Powrót na listę przywraca miejsce, w którym się ją opuściło.
  const miejsca = {};
  let poprzedni = null;
  const zmiana = () => {
    const teraz = location.hash || "#start";
    if (poprzedni !== null) miejsca[poprzedni] = window.scrollY;
    pokazStrone();
    window.scrollTo(0, poprzedni !== null && poprzedni.startsWith(`${teraz}/`) ? miejsca[teraz] || 0 : 0);
    if (teraz === "#o-projekcie/narzedzia") $("narzedzia").scrollIntoView();
    poprzedni = location.hash || "#start";
  };
  window.addEventListener("hashchange", zmiana);
  zmiana();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
})();
