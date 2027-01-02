// Elektrony krążące w jednorodnym polu magnetycznym (maj 2026, zadanie 9). B w mT, prędkość w 10⁶ m/s.
const fizyka = {
  okres: (B) => (2 * Math.PI * M_ELEKTRON) / (LADUNEK * B * 1e-3), // w sekundach
  promien: (v, B) => (100 * M_ELEKTRON * v * 1e6) / (LADUNEK * B * 1e-3), // w centymetrach
};

function start(element, dane) {
  const [CX, CY, CM, WYS] = [166, 166, 40, 332]; // środek okręgów, piksele na centymetr
  const suwaki = { B: ["Indukcja pola", 1, 3, 0.05], v1: ["1. elektron, <i>v</i>", 1, 6, 0.5], v2: ["2. elektron, <i>v</i>", 1, 6, 0.5] };
  const nazwy = Object.keys(suwaki);
  const BARWA = [SILY.v, PRAD];
  const w = uklad({ x: 412, y: 270, szer: 190, wys: 200, xmax: 3.2, ymax: 40 });
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Dwa elektrony krążące w polu magnetycznym">
      <rect width="640" height="${WYS}" fill="#fff"/>
      ${pole([26, 96, 166, 236, 306], [26, 96, 166, 236, 306])}
      <path id="promien" stroke="#94a3b8" stroke-width="2.5"/>
      ${[1, 2].map((i) => `<circle id="okr${i}" cx="${CX}" cy="${CY}" fill="none" stroke="${BARWA[i - 1]}" stroke-width="2.5"/>`).join("")}
      ${[1, 2].map((i) => wektor(`rv${i}`, BARWA[i - 1])).join("")}
      ${[1, 2].map((i) => `<g id="e${i}"><circle r="10" fill="${BARWA[i - 1]}" stroke="#fff" stroke-width="2"/><path d="M-5 0h10" stroke="#fff" stroke-width="2.5"/></g>`).join("")}
      ${w.osie([1, 2, 3].map((x) => [x, x]), [10, 20, 30].map((x) => [x, x]), "", '<tspan font-style="italic">T</tspan>, ns')}<text x="626" y="316" text-anchor="end"><tspan font-style="italic">B</tspan>, mT</text>
      <path id="krzywa" fill="none" stroke="${SILY.w}" stroke-width="3.5"/><path id="odczyt" fill="none" stroke="${SILY.w}" stroke-width="2" stroke-dasharray="5 4"/><circle id="punkt" r="8" fill="${SILY.w}" stroke="#fff" stroke-width="2"/>
    </svg></div>
    ${legendaBarw([[BARWA[0], "1. elektron"], [BARWA[1], "2. elektron"], [SILY.w, "okres obiegu"]])}
    <p class="podpis">Oba elektrony krążą w tym samym polu. Prędkości przyjęliśmy sami, bo zadanie ich nie podaje. Pole na rysunku jest zwrócone za płaszczyznę. Ruch jest zwolniony około 200 milionów razy.</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, obieg;
  const r = (i) => fizyka.promien(s["v" + i], s.B);
  function odnow() {
    opisz();
    sklejMagnes(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    odnow();
  }
  function wroc() {
    s = { B: dane.B, v1: dane.v1, v2: dane.v2 };
    obieg = 0;
    odnow();
  }
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    ustawPole(element, false);
    $("wB").textContent = `${liczba(s.B)} mT`;
    for (const i of [1, 2]) {
      $("wv" + i).innerHTML = `${krotko(s["v" + i], 1)}·10<sup>6</sup> m/s`;
      $("okr" + i).setAttribute("r", CM * r(i));
    }
    const T = fizyka.okres(s.B);
    $("krzywa").setAttribute("d", "M" + Array.from({ length: 61 }, (_, i) => 0.9 + (i / 60) * 2.3).map((b) => `${w.X(b).toFixed(1)} ${w.Y(1e9 * fizyka.okres(b)).toFixed(1)}`).join("L"));
    $("odczyt").setAttribute("d", `M${w.X(s.B)} ${w.Y(0)}V${w.Y(T * 1e9)}H${w.X(0)}`);
    $("punkt").setAttribute("cx", w.X(s.B));
    $("punkt").setAttribute("cy", w.Y(T * 1e9));
    $("li1").innerHTML = `Siła Lorentza jest siłą dośrodkową: <i>mv</i><sup>2</sup>/<i>r</i> = <i>evB</i>, więc <i>v</i>/<i>r</i> = <i>eB</i>/<i>m</i>. Promienie na rysunku: ${liczba(r(1), 1)} cm i ${liczba(r(2), 1)} cm`;
    $("li2").innerHTML = `Okres <i>T</i> = 2π<i>r</i>/<i>v</i> = 2π<i>m</i>/(<i>eB</i>). Prędkość i promień się upraszczają: szybszy elektron ma do przebycia dłuższy okrąg`;
    $("li3").innerHTML = `<i>T</i> = 2 · 3,142 · 9,109 · 10<sup>−31</sup> / (1,602 · 10<sup>−19</sup> · ${liczba(s.B)} · 10<sup>−3</sup>) s ≈ <b>${naukowa(T, 2).replace("-", "−")} s</b>`;
  }
  function rysuj() {
    const q = Math.PI / 2 - 2 * Math.PI * obieg; // elektron w polu zwróconym za płaszczyznę krąży zgodnie z ruchem wskazówek zegara
    const [c, z] = [Math.cos(q), Math.sin(q)];
    const R = Math.max(r(1), r(2)) * CM;
    $("promien").setAttribute("d", `M${CX} ${CY}L${CX + R * c} ${CY - R * z}`);
    for (const i of [1, 2]) {
      const [x, y] = [CX + CM * r(i) * c, CY - CM * r(i) * z];
      $("e" + i).setAttribute("transform", `translate(${x} ${y})`);
      const dl = 14 + 7 * s["v" + i];
      rysujWektor(element, "rv" + i, x, y, dl * z, dl * c);
    }
    const n = Math.floor(obieg + 1e-9);
    $("li0").innerHTML = `Liczba pełnych obiegów obu elektronów: <b>${n}</b>. ${s.v1 === s.v2 ? "Mają tę samą prędkość, więc krążą po tym samym okręgu" : "Mają różne prędkości i różne okręgi, a mimo to kończą obieg w tej samej chwili"}`;
  }
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    obieg += dt / (2e8 * fizyka.okres(s.B));
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
