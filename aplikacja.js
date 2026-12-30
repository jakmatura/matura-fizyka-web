// Interfejs wersji webowej. Dane przygotowuje `python -m matura strona`.
const $ = (id) => document.getElementById(id);
const TRESC = $("tresc");
let CKE, NOWE, DZIALY;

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
const obrazy = (lista, opis) => lista.map((s) => `<img class="wycinek" loading="lazy" src="obrazy/${s}" alt="${html(opis)}">`).join("");
const opcje = (lista, wybrana) => lista.map(([w, t]) => `<option value="${html(w)}"${w === wybrana ? " selected" : ""}>${html(t)}</option>`).join("");
const losowy = (lista) => lista[Math.floor(Math.random() * lista.length)];

function rozwiazanie(z) {
  if (z.obrazy_rozwiazania) return `<div class="zadanie">${obrazy(z.obrazy_rozwiazania, `Rozwiązanie i zasady oceniania: ${z.temat}`)}</div>`;
  const kroki = z.rozwiazanie
    .map((k, i) => `<h3>${z.zasady ? "" : `${i + 1}. `}${html(k.krok)}</h3><div class="wzor">${wzor(k.wzor, true)}</div>${k.uzasadnienie ? md(k.uzasadnienie) : ""}`)
    .join("");
  const zamkniete = (z.wybory || []).map((w) => `; ${html(w.nazwa)} ${w.pytania.map((p, i) => p.opcje[w.poprawne[i]][0]).join("")}`).join("");
  const animacja = z.animacja
    ? `<p><strong>Zobacz, dlaczego tak jest.</strong> Zmieniaj dane i patrz, co się dzieje.</p><iframe title="Animacja: ${html(z.temat)}" src="animacje/${z.animacja.nazwa}.html#${encodeURIComponent(JSON.stringify(z.animacja.dane))}"></iframe>`
    : "";
  const zasady = z.zasady ? `<h3>Zasady oceniania</h3>${z.zasady.map(md).join("")}` : "";
  return `<div class="zadanie">${kroki}<div class="odpowiedz">Odpowiedź: ${md(z.odpowiedz).replace(/^<p>|<\/p>$/g, "")}${zamkniete}</div>${animacja}${zasady}</div>`;
}

// Ramka animacji dopasowuje wysokość do zawartości.
function dopasujRamki(element) {
  for (const ramka of element.querySelectorAll("iframe"))
    ramka.addEventListener("load", () => {
      const cialo = ramka.contentDocument.body;
      const ustaw = () => (ramka.style.height = `${cialo.offsetHeight + 4}px`);
      new ResizeObserver(ustaw).observe(cialo);
      ustaw();
    });
}

// Przycisk „Pokaż rozwiązanie” z samooceną pod spodem.
function podepnijRozwiazanie(z) {
  $("pokaz").addEventListener("click", (zd) => {
    const otwarte = zd.target.getAttribute("aria-expanded") !== "true";
    zd.target.setAttribute("aria-expanded", otwarte);
    zd.target.textContent = otwarte ? "Ukryj rozwiązanie" : "Pokaż rozwiązanie";
    if (!otwarte) return ($("rozwiazanie").innerHTML = "");
    $("rozwiazanie").innerHTML = `${rozwiazanie(z)}<h3>Ile punktów za Twoje rozwiązanie?</h3>
      <div class="rzad punkty">${Array.from({ length: z.punkty + 1 }, (_, i) => `<button data-punkty="${i}">${i}</button>`).join("")}</div><p id="zapisano" role="status"></p>`;
    dopasujRamki($("rozwiazanie"));
    for (const b of $("rozwiazanie").querySelectorAll("[data-punkty]"))
      b.addEventListener("click", () => {
        zapiszWynik(z, +b.dataset.punkty);
        for (const c of b.parentElement.children) c.setAttribute("aria-pressed", c === b);
        $("zapisano").textContent = `Zapisano: ${b.dataset.punkty} / ${z.punkty}`;
      });
  });
}
const ROZWIAZANIE = '<div class="rzad"><button id="pokaz" class="glowny" aria-expanded="false">Pokaż rozwiązanie</button></div><div id="rozwiazanie"></div>';

// --- Zadania CKE ---------------------------------------------------------
const filtr = { dzial: "", sesja: "", stan: "", tekst: "" };

function stronaCke(id) {
  const wyniki = ostatnie(czytaj("postepy", []));
  const pasuje = (z) => {
    const w = wyniki[z.id];
    return (
      (!filtr.dzial || z.dzial === filtr.dzial) &&
      (!filtr.sesja || `${z.rok}-${z.sesja}` === filtr.sesja) &&
      z.tresc.toLowerCase().includes(filtr.tekst.toLowerCase().trim()) &&
      (filtr.stan !== "nowe" || !w) &&
      (filtr.stan !== "poprawa" || (w && w.punkty < w.maks))
    );
  };
  // Zadanie otwarte z odnośnika pokazujemy nawet wtedy, gdy nie pasuje do filtrów.
  const lista = CKE.filter((z) => pasuje(z) || z.id === id);
  const sesje = [...new Map(CKE.map((z) => [`${z.rok}-${z.sesja}`, egzamin(z)]))];
  TRESC.innerHTML = `<h1>Zadania CKE</h1>
    <div class="siatka">
      <label>Dział<select id="f-dzial">${opcje([["", "Wszystkie"], ...Object.entries(DZIALY).filter(([d]) => CKE.some((z) => z.dzial === d))], filtr.dzial)}</select></label>
      <label>Egzamin<select id="f-sesja">${opcje([["", "Wszystkie"], ...sesje], filtr.sesja)}</select></label>
      <label>Szukaj w treści<input type="search" id="f-tekst" placeholder="np. soczewka" value="${html(filtr.tekst)}"></label>
      <label>Pokaż<select id="f-stan">${opcje([["", "Wszystkie"], ["nowe", "Nierozwiązane"], ["poprawa", "Do poprawy"]], filtr.stan)}</select></label>
    </div><div id="wybrane"></div>`;
  for (const nazwa of ["dzial", "sesja", "tekst", "stan"])
    $(`f-${nazwa}`).addEventListener("change", (zd) => {
      filtr[nazwa] = zd.target.value;
      if (location.hash === "#cke") pokazStrone();
      else location.hash = "#cke";
    });
  if (!lista.length) {
    $("wybrane").innerHTML = "<p>Brak zadań dla tych filtrów. Zmień dział, egzamin lub szukany tekst.</p>";
    return;
  }
  const z = lista.find((x) => x.id === id) || lista[0];
  const i = lista.indexOf(z);
  const etykieta = (x) => `${x.temat} · ${egzamin(x)} · ${x.punkty} pkt${wyniki[x.id] ? ` · wynik ${wyniki[x.id].punkty}/${x.punkty}` : ""}`;
  const grupa = grupy(CKE).get(`${z.rok}-${z.sesja}-${z.numer}`);
  const wczesniejsze = grupa.slice(0, grupa.indexOf(z));
  const podobne = NOWE.filter((s) => s.wzorzec === z.id);
  $("wybrane").innerHTML = `
    <label>Zadanie (pasujących: ${lista.length})<select id="f-zadanie">${opcje(lista.map((x) => [x.id, etykieta(x)]), z.id)}</select></label>
    <div class="rzad rowne"><button id="wstecz">← Poprzednie</button><button id="losowe">Losowe</button><button id="dalej">Następne →</button></div>
    <h2>${html(z.temat)}, ${egzamin(z)}</h2>
    <p class="opis">${html(DZIALY[z.dzial])} · ${punktyTxt(z.punkty)} · podstawa programowa: ${z.wymagania.join(", ") || "brak"}</p>
    <div class="zadanie">${obrazy(z.obrazy, `Treść: ${z.temat}, ${egzamin(z)}`)}</div>
    ${wczesniejsze.length ? `<details><summary>Wcześniejsze podpunkty tego zadania</summary><div class="zadanie">${wczesniejsze.map((x) => obrazy(x.obrazy.slice(-1), x.temat)).join("")}</div></details>` : ""}
    ${ROZWIAZANIE}
    ${podobne.map((s) => `<div class="rzad"><a class="przycisk" href="#nowe/${s.id}">Ćwicz podobne z nowymi danymi: ${html(s.temat)}</a></div>`).join("")}`;
  const otworz = (x) => (location.hash = `#cke/${x.id}`);
  $("f-zadanie").addEventListener("change", (zd) => otworz({ id: zd.target.value }));
  $("wstecz").addEventListener("click", () => otworz(lista[(i - 1 + lista.length) % lista.length]));
  $("dalej").addEventListener("click", () => otworz(lista[(i + 1) % lista.length]));
  $("losowe").addEventListener("click", () => otworz(losowy(lista)));
  podepnijRozwiazanie(z);
}

// --- Nowe zadania --------------------------------------------------------
const nowe = { zycie: false, dzial: "", szablon: "", zadanie: null };

function losujNowe(szablonId) {
  const wariantow = NOWE.find((s) => s.id === szablonId).zadania;
  const inne = wariantow.filter((z) => !nowe.zadanie || z.id !== nowe.zadanie.id);
  nowe.zadanie = losowy(inne.length ? inne : wariantow);
}

function stronaNowe(szablonId) {
  const wskazany = NOWE.find((s) => s.id === szablonId);
  if (wskazany) {
    Object.assign(nowe, { zycie: wskazany.zycie, dzial: wskazany.dzial, szablon: wskazany.id });
    losujNowe(wskazany.id);
    history.replaceState(null, "", "#nowe");
  }
  const typy = NOWE.filter((s) => s.zycie === nowe.zycie);
  const dostepne = typy.filter((s) => !nowe.dzial || s.dzial === nowe.dzial);
  const zapisane = czytaj("zapisane", []);
  TRESC.innerHTML = `<h1>Nowe zadania</h1>
    <p>Oblicz wynik na kartce, wpisz go i porównaj z rozwiązaniem. Każde losowanie daje inne liczby.</p>
    <label class="przelacznik"><input type="checkbox" id="zycie"${nowe.zycie ? " checked" : ""}>Zadania z życia, z animacją w rozwiązaniu</label>
    <div class="siatka">
      <label>Dział<select id="n-dzial">${opcje([["", "Wszystkie"], ...Object.entries(DZIALY).filter(([d]) => typy.some((s) => s.dzial === d))], nowe.dzial)}</select></label>
      <label>Typ zadania<select id="n-typ">${opcje([["", "Dowolny"], ...dostepne.map((s) => [s.id, s.temat])], nowe.szablon)}</select></label>
    </div>
    <div class="rzad"><button id="losuj" class="glowny">Losuj zadanie</button></div>
    <div id="wybrane"></div>
    ${zapisane.length ? `<details><summary>Zapisane zadania (${zapisane.length})</summary><div class="rzad">${zapisane.map((x, i) => `<button data-zapisane="${i}">${html(x.temat)} (${x.id.slice(-4)})</button>`).join("")}</div></details>` : ""}`;
  $("zycie").addEventListener("change", (zd) => {
    Object.assign(nowe, { zycie: zd.target.checked, dzial: "", szablon: "", zadanie: null });
    stronaNowe();
  });
  $("n-dzial").addEventListener("change", (zd) => {
    Object.assign(nowe, { dzial: zd.target.value, szablon: "" });
    stronaNowe();
  });
  $("n-typ").addEventListener("change", (zd) => (nowe.szablon = zd.target.value));
  $("losuj").addEventListener("click", () => {
    losujNowe(nowe.szablon || losowy(dostepne).id);
    stronaNowe();
  });
  for (const b of TRESC.querySelectorAll("[data-zapisane]"))
    b.addEventListener("click", () => {
      nowe.zadanie = zapisane[+b.dataset.zapisane];
      stronaNowe();
      window.scrollTo(0, 0);
    });
  if (nowe.zadanie) pokazNowe(nowe.zadanie);
}

function pokazNowe(z) {
  const [przed, po] = z.tresc.split("[rysunek]");
  const s = NOWE.find((x) => x.id === z.szablon);
  const wzorzec = s && s.wzorzec ? ` · na wzór <a href="#cke/${s.wzorzec}">zadania CKE</a>` : "";
  $("wybrane").innerHTML = `<h2>${html(z.temat)}</h2>
    <p class="opis">${html(DZIALY[z.dzial])} · ${punktyTxt(z.punkty)}${wzorzec}</p>
    <div class="zadanie">${md(przed)}${po ? `<img src="rysunki/${z.rysunek}" alt="Schemat do zadania">${md(po)}` : ""}</div>
    <form id="odpowiedzi">
      <div class="siatka">${z.wyniki.map((w, i) => `<label>${wzor(w.symbol)}${w.jednostka ? ` [${html(w.jednostka)}]` : ""}<input type="text" name="w${i}" autocomplete="off" placeholder="np. 3,2 albo 3,2*10^-7"></label>`).join("")}</div>
      ${(z.wybory || [])
        .map((w, i) => `<h3>${html(w.nazwa)}</h3>${w.pytania.map((p, j) => `<fieldset><legend>${html(p.tekst)}</legend>${p.opcje.map((o, k) => `<label class="opcja"><input type="radio" name="o${i}-${j}" value="${k}">${html(o)}</label>`).join("")}</fieldset>`).join("")}`)
        .join("")}
      <div class="rzad"><button>Sprawdź</button><button type="button" id="zapisz">Zapisz zadanie na później</button></div>
      <div id="ocena" role="status"></div>
    </form>${ROZWIAZANIE}`;
  $("odpowiedzi").addEventListener("submit", (zd) => {
    zd.preventDefault();
    const pola = new FormData(zd.target);
    const wiersz = (klasa, t) => `<div class="wynik ${klasa}">${t}</div>`;
    const liczby = z.wyniki.map((w, i) => {
      const [tekst, nazwa] = [pola.get(`w${i}`), wzor(w.symbol)];
      const x = naLiczbe(tekst);
      if (!tekst.trim()) return wiersz("", `${nazwa}: brak odpowiedzi`);
      if (x === null) return wiersz("", `${nazwa}: wpisz samą liczbę, bez jednostki, np. 3,2 albo 3,2*10^-7`);
      return poprawna(x, w.wartosc) ? wiersz("dobrze", `${nazwa}: dobrze`) : wiersz("zle", `${nazwa}: wynik się nie zgadza. Sprawdź jednostki i obliczenia.`);
    });
    const zamkniete = (z.wybory || []).map((w, i) => {
      const odp = w.pytania.map((_, j) => pola.get(`o${i}-${j}`));
      if (odp.includes(null)) return wiersz("", `${html(w.nazwa)} Zaznacz odpowiedź i uzasadnienie.`);
      return odp.every((o, j) => +o === w.poprawne[j]) ? wiersz("dobrze", `${html(w.nazwa)} Dobrze`) : wiersz("zle", `${html(w.nazwa)} Odpowiedź lub uzasadnienie się nie zgadza.`);
    });
    $("ocena").innerHTML = [...liczby, ...zamkniete].join("");
  });
  $("zapisz").addEventListener("click", (zd) => {
    pisz("zapisane", [...czytaj("zapisane", []).filter((x) => x.id !== z.id), z]);
    zd.target.textContent = "Zapisano";
    zd.target.disabled = true;
  });
  podepnijRozwiazanie(z);
}

// --- Arkusz próbny -------------------------------------------------------
function stronaArkusz() {
  const stan = czytaj("arkusz", null);
  const poId = Object.fromEntries(CKE.map((z) => [z.id, z]));
  const wazny = stan && stan.zadania.every((id) => poId[id]);
  TRESC.innerHTML = `<h1>Arkusz próbny</h1>
    <p>60 punktów z prawdziwych zadań CKE z różnych działów. Na egzaminie masz 180 minut.</p>
    <div class="rzad"><button id="uloz" class="${wazny ? "" : "glowny"}">Ułóż nowy arkusz</button></div>
    ${stan && !wazny ? "<p>Baza zadań się zmieniła. Ułóż nowy arkusz.</p>" : ""}<div id="arkusz"></div>`;
  $("uloz").addEventListener("click", () => {
    if (wazny && !stan.zapisany && !confirm("Obecny arkusz i wpisane punkty znikną. Ułożyć nowy?")) return;
    pisz("arkusz", { start: Date.now(), zadania: ulozArkusz(CKE).flat().map((z) => z.id), punkty: {}, sprawdzanie: false, zapisany: false });
    stronaArkusz();
  });
  if (!wazny) return;
  const koniec = new Date(stan.start + 180 * 60000);
  const grupyArkusza = [...grupy(stan.zadania.map((id) => poId[id])).values()];
  $("arkusz").innerHTML = `
    <p class="wynik">${Date.now() < koniec ? `Czas do godziny ${koniec.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}` : "Czas minął. Sprawdź rozwiązania."}</p>
    ${grupyArkusza
      .map((g, i) => {
        const pokazane = new Set();
        const podpunkty = g.map((z) => {
          const nowe = z.obrazy.filter((o) => !pokazane.has(o));
          nowe.forEach((o) => pokazane.add(o));
          const ocena = stan.sprawdzanie
            ? `<details><summary>Rozwiązanie: ${html(z.temat)}</summary>${rozwiazanie(z)}</details><p>Punkty za ${html(z.temat.toLowerCase())}</p>
               <div class="rzad punkty" data-zadanie="${z.id}">${Array.from({ length: z.punkty + 1 }, (_, p) => `<button aria-pressed="${stan.punkty[z.id] === p}" data-punkty="${p}"${stan.zapisany ? " disabled" : ""}>${p}</button>`).join("")}</div>`
            : "";
          return obrazy(nowe, z.temat) + ocena;
        });
        return `<h2>Zadanie ${i + 1}</h2><p class="opis">${egzamin(g[0])}, zadanie ${g[0].numer} · ${punktyTxt(g.reduce((s, z) => s + z.punkty, 0))}</p><div class="zadanie">${podpunkty.join("")}</div>`;
      })
      .join("")}
    ${stan.sprawdzanie ? '<h2>Wynik</h2><p class="duze" id="suma"></p><p id="brak"></p><div class="rzad"><button class="glowny" id="zapisz-arkusz">Zapisz wynik arkusza</button></div>' : '<div class="rzad"><button class="glowny" id="sprawdzam">Koniec pracy, sprawdzam rozwiązania</button></div>'}`;
  if (!stan.sprawdzanie) {
    $("sprawdzam").addEventListener("click", () => {
      pisz("arkusz", { ...stan, sprawdzanie: true });
      stronaArkusz();
      window.scrollTo(0, 0);
    });
    return;
  }
  const podlicz = () => {
    const suma = Object.values(stan.punkty).reduce((a, b) => a + b, 0);
    const brak = stan.zadania.length - Object.keys(stan.punkty).length;
    $("suma").textContent = `${suma} / 60 pkt (${Math.round((suma / 60) * 100)}%)`;
    $("brak").textContent = stan.zapisany ? "Wynik zapisany w Postępach." : brak ? `Bez oceny: ${brak}. Oceń wszystkie zadania, aby zapisać wynik.` : "";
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
  const suma = podsumowanie(wpisy);
  const razem = [0, 1].map((i) => Object.values(suma).reduce((s, x) => s + x[i], 0));
  const zrobione = new Set(wpisy.map((w) => w.id));
  const proc = ([a, b]) => Math.round((100 * a) / b);
  const dzialy = Object.entries(suma).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
  const reszta = Object.keys(DZIALY).filter((d) => !suma[d] && CKE.some((z) => z.dzial === d));
  TRESC.innerHTML = `<h1>Postępy</h1>
    ${
      wpisy.length
        ? `<p class="duze">${proc(razem)}%</p><p>${razem[0]} z ${razem[1]} pkt. Ocenione zadania CKE: ${CKE.filter((z) => zrobione.has(z.id)).length} z ${CKE.length}.</p>
           <h2>Działy, od najsłabszego</h2>
           ${dzialy.map(([d, x]) => `<div>${html(DZIALY[d])}: ${proc(x)}% (${x[0]} z ${x[1]} pkt)</div><div class="pasek"><div style="width:${proc(x)}%"></div></div>`).join("")}
           ${reszta.length ? `<p><strong>Jeszcze niećwiczone:</strong> ${reszta.map((d) => html(DZIALY[d])).join(", ")}</p>` : ""}
           <p class="opis">Liczy się ostatnie podejście do każdego zadania.</p>`
        : "<p>Tu pojawią się wyniki po ocenieniu pierwszego zadania.</p>"
    }
    <h2>Kopia wyników</h2>
    <p>Wyniki są zapisane tylko w tej przeglądarce. Kopia pozwala przenieść je na inne urządzenie.</p>
    <div class="rzad"><button id="kopia">Pobierz kopię</button><button id="wczytaj">Wczytaj kopię</button></div>
    <input type="file" id="plik" accept="application/json,.json" hidden><p id="kopia-stan" role="status"></p>`;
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

// --- start ---------------------------------------------------------------
const STRONY = { cke: stronaCke, nowe: stronaNowe, arkusz: stronaArkusz, postepy: stronaPostepy };
function pokazStrone() {
  const [strona, id] = location.hash.slice(1).split("/");
  const nazwa = STRONY[strona] ? strona : "cke";
  for (const a of document.querySelectorAll("nav a")) a.toggleAttribute("aria-current", a.hash === `#${nazwa}`);
  STRONY[nazwa](id);
}

(async () => {
  try {
    const dane = await (await fetch("dane.json")).json();
    [CKE, NOWE, DZIALY] = [dane.cke, dane.nowe, dane.dzialy];
  } catch {
    TRESC.innerHTML = "<p>Nie udało się wczytać zadań. Sprawdź połączenie z internetem i odśwież stronę.</p>";
    return;
  }
  let poprzednia = null;
  const zmiana = () => {
    const strona = location.hash.split("/")[0];
    pokazStrone();
    if (poprzednia !== null && strona !== poprzednia) window.scrollTo(0, 0);
    poprzednia = strona;
  };
  window.addEventListener("hashchange", zmiana);
  zmiana();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
})();
