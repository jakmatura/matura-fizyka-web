// Belka podparta w O z klockami A i B zanurzonymi w cieczy i ciężarkiem C (czerwiec 2023, zadanie 3).
// Masy w gramach, długości w centymetrach, gęstość w g/cm³. Położenia na belce liczone od jej środka.
const fizyka = {
  // Momenty sił względem O podzielone przez g, w g·cm. xA: odległość klocka A od środka belki, s: przesunięcie O w stronę B.
  momenty({ m, aA, aB, ro, mC, M, h, xA = h, s = 0 }) {
    return { A: (m - ro * aA ** 3) * (xA + s), B: (m - ro * aB ** 3) * (h - s), C: mC * (h - s), belka: M * s };
  },
  // Różnica momentów: dodatnia, gdy przeważa strona A.
  roznica(d) {
    const { A, B, C, belka } = fizyka.momenty(d);
    return A + belka - B - C;
  },
  masaC: ({ aA, aB, ro }) => ro * (aB ** 3 - aA ** 3),
  bezwladnosc: ({ m, mC, M, h, xA = h, s = 0 }) => m * (xA + s) ** 2 + (m + mC) * (h - s) ** 2 + (M * h ** 2) / 3 + M * s ** 2,
};

const ZWOLNIENIE = 3;

function start(element, dane) {
  const zdania = dane.widok === "zdania";
  const [OX, Y, PX, YK, LUSTRO, DNO, WYS] = [320, 112, 15, 312, 208, 420, 440];
  const [SILA, NAJW] = [0.6, 6 * RAD]; // piksele na gram ciężaru; największe wychylenie belki
  const suwaki = zdania
    ? { xA: ["Odległość A od środka belki", 2, 15, 0.5], s: ["Punkt <i>O</i>", -6, 6, 0.5], ro: ["Gęstość cieczy", 0.5, 1.25, 0.125], mC: ["Masa ciężarka C", 0, 70, 1] }
    : { mC: ["Masa ciężarka C", 0, 70, 1], aA: [`Krawędź ${dol("a", "A")}`, 1, 3, 1], aB: [`Krawędź ${dol("a", "B")}`, 3, 4, 1], m: ["Masa każdego klocka", 92, 152, 10] };
  const nazwy = Object.keys(suwaki);
  // Każde zdanie zmienia tylko to, o czym mówi; reszta zostaje jak na rysunku 3.
  const TRYBY = { 1: { mC: 0, xA: 5 }, 2: { mC: 0, s: 3 }, 3: { ro: 0.75, mC: 42 } };
  const WIDOCZNE = { 1: ["xA"], 2: ["s"], 3: ["ro", "mC"] };
  const klocek = (id, barwa) => `<path id="nit${id}" stroke="#475569" stroke-width="2"/><rect id="${id}" fill="${barwa}" stroke="#1d2733" stroke-width="1.5"/><text id="n${id}">${id}</text>`;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Belka z klockami zanurzonymi w cieczy">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <g id="naczynie"><rect id="ciecz" x="24" y="${LUSTRO}" width="592" height="${DNO - LUSTRO}"/><path d="M24 ${LUSTRO - 24}V${DNO}H616V${LUSTRO - 24}" fill="none" stroke="#1d2733" stroke-width="3"/></g>
      <path id="poziom" d="M60 ${Y}H580" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6 5"/>
      <g id="podpora"><path d="M0 ${Y + 6}l-15 44h30Z" fill="#e2e8f0" stroke="#1d2733" stroke-width="1.5"/><path d="M-34 ${Y + 50}h68" stroke="#1d2733" stroke-width="4"/></g>
      ${klocek("A", "#94a3b8")}${klocek("B", KOLOR.W2)}
      <g id="belka"><rect x="${OX - dane.h * PX}" y="${Y - 6}" width="${2 * dane.h * PX}" height="12" fill="#c5ccd5" stroke="#64748b" stroke-width="1.5"/>
        <rect id="C" fill="${KOLOR.post}" stroke="#1d2733" stroke-width="1.5"/><text id="nC" text-anchor="middle">C</text></g>
      <text id="nO" y="${Y - 14}" text-anchor="middle" font-style="italic">O</text>
      ${["A", "B"].map((k) => wektor("Q" + k, KOLOR.Q, ind("F", "g")) + wektor("W" + k, KOLOR.T, ind("F", "w"))).join("")}
      ${uchwyt("uchwyt")}
    </svg></div>
    <p class="podpis">${dol("F", "g")} to ciężar klocka, ${dol("F", "w")} to siła wyporu (zielona strzałka, przy małym klocku krótka). ${zdania ? "Wybierz zdanie i zmieniaj to, o czym ono mówi." : "Zmień masę ciężarka albo wyjmij klocki z wody."} Masę klocków (${dane.m} g)${zdania ? `, masę belki (${dane.M} g)` : ""} i długość belki (${2 * dane.h} cm) przyjęliśmy sami, bo arkusz ich nie podaje. Słupki pokazują momenty sił względem <i>O</i>. Belkę puszczamy z położenia poziomego, a na rysunku zatrzymujemy po wychyleniu o 6°. Ruch jest zwolniony ${ZWOLNIENIE} razy.</p>
    ${zdania ? ["1. Przesuń A", "2. Przesuń <i>O</i>", "3. Zmień ciecz"].map((o, i) => `<button id="t${i + 1}">${o}</button>`).join("") : '<button id="woda"></button>'}
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${slupki([["s1", "Strona A"], ["s2", "Strona B"]])}
    ${legendaBarw([["#94a3b8", "klocek A"], [KOLOR.W2, "klocek B"], [KOLOR.post, "ciężarek C"], ...(zdania ? [["#c4a6e8", "belka"]] : [])])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, kat, omega, D, przysp; // kat dodatni: strona A niżej
  function odnow() {
    [kat, omega] = [0, 0];
    D = { ...s, ro: s.woda ? s.ro : 0 };
    const r = fizyka.roznica(D);
    przysp = Math.abs(r) < 1e-6 ? 0 : (r * G * 100) / fizyka.bezwladnosc(D);
    opisz();
    sklejJednostki(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    const [, od, do_, krok] = suwaki[nazwa];
    s[nazwa] = ogranicz(Math.round(wartosc / krok) * krok, od, do_);
    if (nazwa === "m") s.m = ogranicz(92 + Math.round((wartosc - 92) / 10) * 10, 92, 152);
    odnow();
  }
  function tryb(t) {
    s = { ...dane, woda: true, ...(zdania ? { xA: dane.h, s: 0, tryb: t, ...TRYBY[t] } : {}) };
    odnow();
  }
  const wroc = () => tryb((s && s.tryb) || 1);
  const cm = (x) => krotko(x, 1) + " cm";
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    $("wmC").textContent = `${s.mC} g`;
    const M = fizyka.momenty(D);
    const Nm = (x) => (x * G) / 1e5;
    const lewa = [[M.A, "#94a3b8"]];
    const prawa = [[M.B, KOLOR.W2], [M.C, KOLOR.post]];
    if (M.belka) (M.belka > 0 ? lewa : prawa).push([Math.abs(M.belka), "#c4a6e8"]);
    for (const [id, czesci] of [["s1", lewa], ["s2", prawa]]) {
      const suma = czesci.reduce((a, [w]) => a + w, 0);
      slupek(element, id, czesci.map(([w, b]) => [Nm(w), b]), 0.24, `${liczba(Nm(suma), 3)} N·m`);
    }
    const stan = !przysp ? "Momenty sił po obu stronach są równe: belka jest <b>w równowadze</b>"
      : `Moment sił po stronie ${przysp > 0 ? "A" : "B"} jest większy: belka <b>przechyla się w stronę ${przysp > 0 ? "A" : "B"}</b>`;
    $("li0").innerHTML = stan;
    const [VA, VB] = [s.aA ** 3, s.aB ** 3];
    const [mA, mB, mC, ro] = [dol("m", "A"), dol("m", "B"), dol("m", "C"), dol("ρ", "w")];
    if (!zdania) {
      for (const n of ["aA", "aB"]) $("w" + n).textContent = `${s[n]} cm`;
      $("wm").textContent = `${s.m} g`;
      $("woda").textContent = s.woda ? "Wyjmij klocki z wody" : "Zanurz klocki w wodzie";
      $("li1").innerHTML = `Etap pierwszy, bez wody i bez ciężarka: ramiona są równe, więc ${mA}<i>g</i> = ${mB}<i>g</i>. Stąd <b>${mA} = ${mB}</b>`;
      $("li2").innerHTML = s.woda
        ? `Etap drugi: woda wypycha większy klocek mocniej. Klocek A ma ${VA} cm<sup>3</sup> i ciągnie belkę tak, jakby był lżejszy o ${VA} g, a klocek B ma ${VB} cm<sup>3</sup> i ciągnie tak, jakby był lżejszy o ${VB} g`
        : "Teraz klocki wiszą w powietrzu, więc nie ma siły wyporu. Równowaga jest tylko bez ciężarka C, jak na rysunku 2";
      $("li3").innerHTML = `Ciężarek C wyrównuje różnicę sił wyporu: ${mC} = ${ro}(${dol("V", "B")} − ${dol("V", "A")}) = 1 g/cm<sup>3</sup> · (${VB} − ${VA}) cm<sup>3</sup>, więc <b>${mC} = ${fizyka.masaC(s)} g</b>. Masa klocków nie ma wpływu, bo się skraca`;
      return;
    }
    for (const n of nazwy) $(n).parentElement.style.display = WIDOCZNE[s.tryb].includes(n) ? "" : "none";
    for (const t of [1, 2, 3]) $("t" + t).setAttribute("aria-pressed", t === s.tryb);
    $("wxA").textContent = cm(s.xA);
    $("ws").textContent = s.s ? `${cm(Math.abs(s.s))} w stronę ${s.s > 0 ? "B" : "A"}` : "w środku";
    $("wro").textContent = `${Math.round(s.ro * 1000)} kg/m³`;
    const [nA, nB] = [s.m - VA, s.m - VB]; // „masy” klocków pomniejszone o wypór w wodzie
    if (s.tryb === 1) {
      $("li1").innerHTML = `W wodzie klocek A ciągnie belkę tak jak ${nA} g, a klocek B tylko tak jak ${nB} g. Bez ciężarka i przy równych ramionach przeważa A`;
      $("li2").innerHTML = `Gdy A wisi bliżej <i>O</i>, jego ramię i moment siły maleją. Równowaga: ${nA} g · <i>x</i> = ${nB} g · ${dane.h} cm, czyli <i>x</i> = ${cm((nB * dane.h) / nA)}`;
      $("li3").innerHTML = "Zdanie 1. jest <b>prawdziwe</b>";
    } else if (s.tryb === 2) {
      $("li1").innerHTML = "Po przesunięciu <i>O</i> w stronę B rośnie ramię klocka A, a maleje ramię klocka B. A to A ciągnie w wodzie mocniej, więc przewaga A jeszcze się zwiększa";
      $("li2").innerHTML = `Do tego środek belki zostaje po stronie A, więc jej ciężar też ją tam przechyla. Równowaga jest po przesunięciu w <b>drugą stronę</b>: tutaj o ${cm(((nA - nB) * dane.h) / (nA + nB + dane.M))} w stronę A`;
      $("li3").innerHTML = "Zdanie 2. jest <b>fałszywe</b>";
    } else {
      $("li1").innerHTML = `Im mniejsza gęstość cieczy, tym mniejsze siły wyporu i mniejsza różnica między nimi. Do równowagi trzeba ${mC} = <i>ρ</i>(${dol("V", "B")} − ${dol("V", "A")})`;
      $("li2").innerHTML = `Dla cieczy o gęstości ${Math.round(s.ro * 1000)} kg/m<sup>3</sup> to <b>${krotko(fizyka.masaC(s), 1)} g</b>, a dla wody 56 g`;
      $("li3").innerHTML = "Zdanie 3. jest <b>prawdziwe</b>";
    }
  }
  function rysuj() {
    const xo = OX + (s.s || 0) * PX;
    const [c, n] = [Math.cos(kat), Math.sin(kat)];
    const punkt = (x) => { const r = OX + x * PX - xo; return [xo + r * c, Y - r * n]; };
    $("belka").setAttribute("transform", `rotate(${-kat / RAD} ${xo} ${Y})`);
    $("podpora").setAttribute("transform", `translate(${xo} 0)`);
    $("nO").setAttribute("x", xo);
    $("naczynie").setAttribute("visibility", s.woda ? "visible" : "hidden");
    $("ciecz").setAttribute("fill", `rgb(${[232, 243, 252].map((k, i) => Math.round(k - (s.ro - 0.5) * [44, 24, 8][i])).join()})`);
    const xA = zdania ? s.xA : dane.h;
    for (const [k, x, a, strona] of [["A", -xA, s.aA, -1], ["B", dane.h, s.aB, 1]]) {
      const [px, py] = punkt(x);
      const [bok, yk] = [a * PX, YK + py - Y];
      $("nit" + k).setAttribute("d", `M${px} ${py}V${yk - bok / 2}`);
      for (const [w, v] of [["x", px - bok / 2], ["y", yk - bok / 2], ["width", bok], ["height", bok]]) $(k).setAttribute(w, v);
      $("n" + k).setAttribute("text-anchor", strona < 0 ? "end" : "start");
      ustawTekst($("n" + k), px + strona * (bok / 2 + 8), yk + 6);
      rysujWektor(element, "Q" + k, px, yk, 0, SILA * s.m);
      rysujWektor(element, "W" + k, px, yk, 0, -SILA * D.ro * a ** 3);
    }
    const bok = s.mC ? 8 + 6.5 * Math.cbrt(s.mC) : 0;
    const xc = OX + dane.h * PX - 12;
    for (const [w, v] of [["x", xc - bok / 2], ["y", Y - 6 - bok], ["width", bok], ["height", bok]]) $("C").setAttribute(w, v);
    $("nC").setAttribute("x", xc);
    $("nC").setAttribute("y", Y - 12 - bok);
    $("nC").setAttribute("visibility", s.mC ? "visible" : "hidden");
    const [ux, uy] = s.tryb === 2 ? [xo, Y + 50] : punkt(-xA);
    $("uchwyt").setAttribute("transform", `translate(${ux} ${uy})`);
    $("uchwyt").style.display = zdania && s.tryb !== 3 ? "" : "none";
  }
  if (zdania) {
    chwytanie($("scena"), $("uchwyt"), (p) => (s.tryb === 1 ? ustaw("xA", (OX - p.x) / PX) : ustaw("s", (p.x - OX) / PX)));
    for (const t of [1, 2, 3]) $("t" + t).addEventListener("click", () => tryb(t));
  } else $("woda").addEventListener("click", () => { s.woda = !s.woda; odnow(); });
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt || !przysp || Math.abs(kat) >= NAJW) return;
    omega += (przysp * Math.cos(kat) * dt) / ZWOLNIENIE;
    kat = ogranicz(kat + (omega * dt) / ZWOLNIENIE, -NAJW, NAJW);
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
