// Włókno wolframowe żarówki (maj 2023, zadanie 8). T w K, R w Ω, d w μm, ρ w Ω·m.
const T0 = 300;
const fizyka = {
  // Krzywa R/R0 odczytana z rysunku w arkuszu i prosta narysowana tam przerywaną kreską.
  krzywa: (T, u = (T - T0) / 1000) => 1 + 4.42 * u + 0.604 * u ** 2 - 0.051 * u ** 3,
  prosta: (T) => 1 + 0.00482 * (T - T0),
  alfa: (iloraz, T) => (iloraz - 1) / (T - T0),
  opor: (U, P) => (U * U) / P,
  temperatura(iloraz) {
    let [a, b] = [T0, 3600];
    for (let i = 0; i < 50; i++) [a, b] = fizyka.krzywa((a + b) / 2) < iloraz ? [(a + b) / 2, b] : [a, (a + b) / 2];
    return a;
  },
  pole: (d) => Math.PI * (d * 0.5e-6) ** 2,
  dlugosc: (R, d, ro) => (R * fizyka.pole(d)) / ro,
};

function start(element, dane) {
  const { widok, R0 } = dane;
  const [alfa, temperatura] = [widok === "alfa", widok === "temperatura"];
  const wykres = alfa || temperatura;
  const suwaki = alfa ? { T: ["Temperatura odczytu", 400, 3600, 50] }
    : temperatura ? { P: ["Moc żarówki", 45, 100, 5], U: ["Napięcie", 150, 240, 5] }
    : { d: ["Średnica drutu", 20, 40, 1], R: [`Opór ${dol("R", "0")}`, 40, 100, 5] };
  const nazwy = Object.keys(suwaki);
  const w = uklad({ x: 72, y: 340, szer: 506, wys: 280, xmax: 3700, ymax: 21 });
  const [WX, WY, MM] = [40, 226, 232]; // drut: lewy koniec, wysokość, piksele na metr
  const WYS = wykres ? 390 : 330;
  const iloraz = `<i>R</i>/${dol("R", "0")}`;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="${wykres ? "Wykres oporu włókna żarówki od temperatury" : "Żarówka i drut z jej włókna"}">
      <rect width="640" height="${WYS}" fill="#fff"/>
      ${wykres ? `${w.osie([1000, 2000, 3000].map((t) => [t, t]), [5, 10, 15, 20].map((r) => [r, r]), '<tspan font-style="italic">T</tspan>, K', `<tspan font-style="italic">R</tspan>/${ind("R", "0")}`)}
      <path id="prosta" fill="none" stroke="#64748b" stroke-width="2.5" stroke-dasharray="8 6"/><path id="krzywa" fill="none" stroke="${SILY.v}" stroke-width="3.5"/>
      <path id="odczyt" fill="none" stroke="${SILY.s}" stroke-width="2.5"/><path id="sieczna" fill="none" stroke="${SILY.s}" stroke-width="3.5"/>${zarowka(188, 118)}
      ${alfa ? `<circle cx="${w.X(T0)}" cy="${w.Y(1)}" r="6" fill="#1d2733"/>${uchwyt("punkt", SILY.s)}` : `<circle id="punkt" r="8" fill="${SILY.s}" stroke="#fff" stroke-width="2"/>`}`
      : `${zarowka(110, 92)}
      <circle cx="420" cy="92" r="74" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><circle id="przekroj" cx="420" cy="92" fill="#94a3b8" stroke="#1d2733" stroke-width="2"/><path id="srednica" stroke="#1d2733" stroke-width="2.5"/><text id="nd" x="506" y="98"></text>
      <path d="M180 92h150" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/><text x="255" y="80" text-anchor="middle">przekrój drutu</text>
      <path id="drut" stroke="#64748b" stroke-linecap="round"/><g id="kropki" fill="${PRAD}"></g>
      <path d="M${WX} ${WY + 50}h${2.4 * MM}${Array.from({ length: 25 }, (_, i) => `M${WX + (i * MM) / 10} ${WY + 50}v${i % 5 ? 7 : 13}`).join("")}" stroke="#1d2733" stroke-width="2" fill="none"/>
      ${[0, 0.5, 1, 1.5, 2].map((x) => `<text x="${WX + x * MM}" y="${WY + 84}" text-anchor="middle">${krotko(x)}${x === 2 ? " m" : ""}</text>`).join("")}
      <text id="nl" text-anchor="middle"></text>`}
    </svg></div>
    ${legendaBarw(alfa ? [[SILY.v, "opór włókna"], ["#64748b", "prosta z rysunku"], [SILY.s, "odczyt"]] : temperatura ? [[SILY.v, "opór włókna"], [SILY.s, "odczyt temperatury"]] : [["#64748b", "drut wolframowy"], [PRAD, "ładunki"]])}
    <p class="podpis">${alfa ? "Przeciągnij czerwony punkt po krzywej albo użyj suwaka. Krzywą odczytaliśmy z rysunku w arkuszu. Barwa włókna na rysunku jest przybliżona."
      : temperatura ? "Żarówka ma zawsze opór 65 Ω w temperaturze 300 K. Suwaki pokazują, jak gorące musiałoby być włókno, żeby przy danym napięciu pobierać daną moc. Krzywą odczytaliśmy z rysunku w arkuszu, a barwa włókna jest przybliżona."
      : "Drut jest rozprostowany, a podziałka pokazuje jego prawdziwą długość. W żarówce jest ciasno zwinięty w spiralę. Przekrój jest bardzo powiększony, a grubość drutu na podziałce przesadzona. Kropki pokazują prąd przy takim samym napięciu."}</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${temperatura ? slupki([["s1", `Opór ${dol("R", "0")}`], ["s2", "Opór <i>R</i>"]]) : ""}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${wykres ? '<button id="powrot">Dane z zadania</button>' : PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, faza = 0;
  function odnow() {
    opisz();
    sklejMagnes(element);
    for (const li of element.querySelectorAll(".wartosci li")) li.innerHTML = li.innerHTML.replace(/(\d) (?=(K|μm)(?![a-z]))/g, "$1\u00a0");
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    odnow();
  }
  function wroc() {
    s = { T: dane.T, P: dane.P, U: dane.U, d: dane.d, R: R0 };
    odnow();
  }
  const punkty = (f, od, do_) => "M" + Array.from({ length: 67 }, (_, i) => od + ((do_ - od) * i) / 66).map((t) => `${w.X(t).toFixed(1)} ${w.Y(f(t)).toFixed(1)}`).join("L");
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    if (wykres) {
      $("krzywa").setAttribute("d", punkty(fizyka.krzywa, T0, 3600));
      $("prosta").setAttribute("d", punkty(fizyka.prosta, T0, 3600));
    }
    if (alfa) {
      const y = fizyka.krzywa(s.T);
      const a = fizyka.alfa(y, s.T);
      const [X, Y] = [w.X(s.T), w.Y(y)];
      $("wT").textContent = `${s.T} K`;
      $("punkt").setAttribute("transform", `translate(${X} ${Y})`);
      $("odczyt").setAttribute("d", `M${w.X(T0)} ${w.Y(1)}H${X}V${Y}`);
      $("sieczna").setAttribute("d", `M${w.X(T0)} ${w.Y(1)}L${X} ${Y}`);
      ustawZarowke(element, s.T, (s.T - 800) / 2800);
      const w1 = krotko(y, 1);
      $("li0").innerHTML = s.T <= 1000 ? `W tym zakresie krzywa pokrywa się z prostą, więc nachylenie wszędzie jest prawie takie samo` : `<b>Uwaga:</b> powyżej 1000 K krzywa odchodzi od prostej, więc ten odczyt nie nadaje się do zadania`;
      $("li1").innerHTML = `Ze wzorów na egzamin: <i>R</i> = ${dol("R", "0")}(1 + <i>α</i>Δ<i>T</i>), więc <i>α</i> = (${iloraz} − 1)/Δ<i>T</i>. To nachylenie prostej na wykresie`;
      $("li2").innerHTML = `Odczyt: dla <i>T</i> = ${s.T} K jest ${iloraz} ≈ ${w1}, a Δ<i>T</i> = ${s.T} K − 300 K = ${s.T - T0} K`;
      $("li3").innerHTML = `<i>α</i> ≈ (${w1} − 1)/${s.T - T0} K ≈ ${liczba(a, 4)} 1/K ≈ <b>${liczba(a, 3)} 1/K</b>`;
      return;
    }
    if (temperatura) {
      const R = fizyka.opor(s.U, s.P);
      const k = R / R0;
      const T = fizyka.temperatura(k);
      const [X, Y] = [w.X(T), w.Y(k)];
      $("wP").textContent = `${s.P} W`;
      $("wU").textContent = `${s.U} V`;
      $("odczyt").setAttribute("d", `M${w.X(0)} ${Y}H${X}V${w.Y(0)}`);
      $("punkt").setAttribute("cx", X);
      $("punkt").setAttribute("cy", Y);
      ustawZarowke(element, T, s.P / 100);
      slupek(element, "s1", [[R0, "#94a3b8"]], 1300, `${R0} Ω`);
      slupek(element, "s2", [[R, SILY.s]], 1300, `${Math.round(R)} Ω`);
      $("li0").innerHTML = `Moc i napięcie dają opór gorącego włókna: <i>P</i> = <i>UI</i> i <i>U</i> = <i>IR</i>, więc <i>R</i> = <i>U</i><sup>2</sup>/<i>P</i>`;
      $("li1").innerHTML = `<i>R</i> = (${s.U} V)<sup>2</sup>/${s.P} W ≈ <b>${Math.round(R)} Ω</b>`;
      $("li2").innerHTML = `${iloraz} ≈ ${Math.round(R)} Ω/${R0} Ω ≈ <b>${liczba(k, 1)}</b>`;
      $("li3").innerHTML = `Z linii ciągłej na wykresie odczytujemy temperaturę: <i>T</i> ≈ <b>${Math.round(T / 10) * 10} K</b>. Prosta przerywana już tu nie pasuje`;
      return;
    }
    const l = fizyka.dlugosc(s.R, s.d, dane.ro);
    $("wd").textContent = `${s.d} μm`;
    $("wR").textContent = `${s.R} Ω`;
    ustawZarowke(element, T0, 0);
    const r = s.d * 1.6;
    $("przekroj").setAttribute("r", r);
    $("srednica").setAttribute("d", wymiar(420 - r, 92, 420 + r, 92));
    $("nd").innerHTML = `<tspan font-style="italic">d</tspan> = ${s.d} μm`;
    $("drut").setAttribute("d", `M${WX} ${WY}h${l * MM}`);
    $("drut").setAttribute("stroke-width", s.d * 0.5);
    $("nl").innerHTML = `<tspan font-style="italic">l</tspan> = ${liczba(l)} m`;
    $("nl").setAttribute("x", WX + Math.max(50, (l * MM) / 2));
    $("nl").setAttribute("y", WY - 24);
    $("li0").innerHTML = `Opór drutu: ${dol("R", "0")} = ${dol("ρ", "0")}<i>l</i>/<i>S</i>, więc <i>l</i> = ${dol("R", "0")}<i>S</i>/${dol("ρ", "0")}. Bierzemy opór w temperaturze 300 K, bo dla niej podano ${dol("ρ", "0")}`;
    $("li1").innerHTML = `Pole przekroju: <i>S</i> = π(<i>d</i>/2)<sup>2</sup> = 3,14 · (${krotko(s.d / 2)} · 10<sup>−6</sup> m)<sup>2</sup> ≈ ${naukowa(fizyka.pole(s.d), 2).replace("-", "−")} m<sup>2</sup>`;
    $("li2").innerHTML = `<i>l</i> = ${s.R} Ω · ${naukowa(fizyka.pole(s.d), 2).replace("-", "−")} m<sup>2</sup> / (5,6 · 10<sup>−8</sup> Ω·m) ≈ <b>${liczba(l)} m</b>`;
    $("li3").innerHTML = `Dwa razy grubszy drut ma cztery razy większe pole przekroju, więc przy tym samym oporze musi być cztery razy dłuższy`;
    rysuj();
  }
  function rysuj() {
    const l = fizyka.dlugosc(s.R, s.d, dane.ro) * MM;
    $("kropki").innerHTML = kropkiNaTrasie([[WX, WY], [WX + l, WY]], faza);
  }
  if (wykres) {
    for (const n of nazwy) $(n).addEventListener("input", (z) => ustaw(n, +z.target.value));
    $("powrot").addEventListener("click", wroc);
    wroc();
    if (alfa) chwytanie($("scena"), $("punkt"), (q) => ustaw("T", w.zX(q.x)));
    return;
  }
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    faza += (2600 * dt) / s.R;
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
