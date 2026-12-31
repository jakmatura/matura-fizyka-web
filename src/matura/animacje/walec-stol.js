// Pełny walec toczący się po stole, ciągnięty za oś linką z ciężarkiem przewieszoną przez lekki bloczek (maj 2023, zadanie 3).
const fizyka = {
  // mc·g = (mc + mw + ½mw)·a
  przyspieszenie: (mw, mc) => (mc * G) / (mc + 1.5 * mw),
  // Tarcie działające na walec i siła napięcia linki.
  sily(mw, mc) {
    const a = fizyka.przyspieszenie(mw, mc);
    return { T: 0.5 * mw * a, F: mc * (G - a) };
  },
  // Energie po opadnięciu ciężarka o x: ciężarek, ruch postępowy walca, ruch obrotowy walca.
  energie(mw, mc, x) {
    const v2 = 2 * fizyka.przyspieszenie(mw, mc) * x;
    return [(mc * v2) / 2, (mw * v2) / 2, (mw * v2) / 4];
  },
};

const ZWOLNIENIE = 4;

function start(element, dane) {
  const energia = dane.widok === "energia";
  const PX = 480; // piksele na metr
  const [DROGA, SILA] = [energia ? 0.45 : 0.24, 7];
  const [X0, STOL, XB, RB, YC, WYS] = [energia ? 80 : 110, 170, 520, 15, 210, energia ? 484 : 510]; // blat, bloczek, górny brzeg ciężarka na starcie
  const suwaki = { mw: ["Masa walca", 0.5, 2, 0.1], mc: ["Masa ciężarka", 0.5, 2, 0.1], ...(energia ? { R: ["Promień <i>R</i>", 4, 7, 0.5] } : {}) };
  const nazwy = Object.keys(suwaki);
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Walec na stole połączony linką z opadającym ciężarkiem">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path d="M44 ${STOL + 14}V${WYS}M${XB - 44} ${STOL + 14}V${WYS}" stroke="#cbd5e1" stroke-width="14"/>
      <rect x="16" y="${STOL}" width="${XB - 32}" height="14" fill="#cbd5e1" stroke="#64748b" stroke-width="1.5"/>
      <path id="obwod" fill="none" stroke="#1d2733" stroke-width="2"/><text id="opisO" text-anchor="middle"></text>
      <path id="ramie" stroke="#475569" stroke-width="6"/><path id="linka" fill="none" stroke="#64748b" stroke-width="3"/>
      <circle id="bloczek" cx="${XB}" r="${RB}" fill="#94a3b8" stroke="#1d2733" stroke-width="1.5"/>
      <g id="W"><circle id="kolo" fill="${KOLOR.W1}" stroke="#1d2733" stroke-width="1.5"/><path id="znak" stroke="#1d2733" stroke-width="4"/><circle r="4" fill="#1d2733"/></g>
      <rect id="C" fill="${KOLOR.W2}" stroke="#1d2733" stroke-width="1.5"/>
      ${energia ? "" : wektor("F1", KOLOR.obr, "F") + wektor("T", KOLOR.T, "T") + wektor("F2", KOLOR.obr, "F") + wektor("Fg", KOLOR.Q, ind("F", "g"))}
      <text id="opisV" x="20" y="34"></text>
    </svg></div>
    <p class="podpis">${energia ? "Zmieniaj masy i promień walca. Klamra pod stołem ma długość obwodu walca, a kreska na walcu startuje z dołu." : "Zmieniaj masy walca i ciężarka. Linka jest lekka, więc ciągnie walec i ciężarek siłami o tej samej wartości <i>F</i>. Sił pionowych działających na walec nie rysujemy, bo się równoważą."} W zadaniu obie masy są równe. Jest ono na symbolach, dlatego masy ${dane.mw} kg${energia ? `, promień ${dane.R} cm` : ""} i drogę ${krotko(DROGA * 100, 0)} cm przyjęliśmy sami. Ruch jest zwolniony ${ZWOLNIENIE} razy.</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${energia ? legendaBarw([[KOLOR.W2, "ruch ciężarka"], [KOLOR.post, "ruch postępowy walca"], [KOLOR.obr, "ruch obrotowy walca"], [KOLOR.zapas, "energia potencjalna ciężarka"]]) : ""}
    ${slupki(energia ? [["s1", "Ciężarek"], ["s2", "Walec, ruch"], ["s3", "Walec, obrót"], ["s4", "Razem"]] : [["s1", `Ciężar ${dol("F", "g")}`], ["s2", "Linka <i>F</i>"], ["s3", "Tarcie <i>T</i>"]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, t = 0;
  const a = () => fizyka.przyspieszenie(s.mw, s.mc);
  function ustaw(nazwa, wartosc) {
    const przed = a();
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    t *= Math.sqrt(przed / a()); // walec zostaje na miejscu
    opisz();
    rysuj();
  }
  function wroc() {
    s = { mw: dane.mw, mc: dane.mc, R: dane.R };
    t = 0;
    opisz();
    rysuj();
  }
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    for (const n of ["mw", "mc"]) $("w" + n).textContent = `${liczba(s[n], 1)} kg`;
    const rowne = s.mw === s.mc;
    const [mw, mc] = [rowne ? "<i>m</i>" : dol("m", "w"), rowne ? "<i>m</i>" : dol("m", "c")];
    if (energia) {
      $("wR").textContent = `${krotko(s.R, 1)} cm`;
      $("li0").innerHTML = `Bez poślizgu na stół „odwija się” cały obwód: jeden obrót to droga <b>2<i>πR</i></b> = ${liczba(2 * Math.PI * s.R, 1)} cm`;
      $("li1").innerHTML = `Walec: ½${mw}<i>v</i><sup>2</sup> w ruchu postępowym i ½ · ½${mw}<i>R</i><sup>2</sup> · (<i>v</i>/<i>R</i>)<sup>2</sup> = ¼${mw}<i>v</i><sup>2</sup> w obrotowym. Energia ruchu postępowego jest zawsze <b>większa</b>, dokładnie 2 razy`;
      const [c, p, o] = fizyka.energie(s.mw, s.mc, 1).map((E) => `${liczba((100 * E) / (s.mc * G), 0)}%`);
      $("li2").innerHTML = `Energia potencjalna ciężarka zamienia się <b>nie tylko</b> na energię walca. Sam ciężarek też się rozpędza i zabiera ${c} energii`;
      $("li3").innerHTML = `Walec dostaje ${p} w ruchu postępowym i ${o} w obrotowym. Promień nie zmienia tego podziału, a masy tak`;
      return;
    }
    const { T, F } = fizyka.sily(s.mw, s.mc);
    for (const [id, w, barwa] of [["s1", s.mc * G, KOLOR.Q], ["s2", F, KOLOR.obr], ["s3", T, KOLOR.T]]) slupek(element, id, [[w, barwa]], 20, `${liczba(w, 1)} N`);
    $("li0").innerHTML = `Walec: ${mw}<i>a</i> = <i>F</i> − <i>T</i> oraz ½${mw}<i>R</i><sup>2</sup> · <i>a</i>/<i>R</i> = <i>RT</i>, więc <i>T</i> = ½${mw}<i>a</i>`;
    $("li1").innerHTML = `Ciężarek: ${mc}<i>a</i> = ${mc}<i>g</i> − <i>F</i>. Linka ciągnie go słabiej niż ciężar, dlatego przyspiesza w dół`;
    $("li2").innerHTML = rowne
      ? `Po dodaniu równań: <i>ma</i> + <i>ma</i> + ½<i>ma</i> = <i>mg</i>, czyli <b><i>a</i> = ⅖<i>g</i> = ${liczba(a())} m/s²</b>`
      : `Po dodaniu równań: (${mc} + ${mw} + ½${mw})<i>a</i> = ${mc}<i>g</i>, czyli <i>a</i> = ${liczba(a() / G)}<i>g</i> = <b>${liczba(a())} m/s²</b>`;
    $("li3").innerHTML = rowne ? "Gdy masy są równe, przyspieszenie nie zależy od ich wartości. Ustaw obie na 2 kg i sprawdź" : "Im cięższy ciężarek w porównaniu z walcem, tym bliżej <i>a</i> = <i>g</i>. Lekki ciężarek rozpędza układ powoli";
  }
  function rysuj() {
    const x = Math.min(DROGA, (a() * t * t) / 2);
    const R = (s.R / 100) * PX;
    const [sx, sy, dx] = [X0 + x * PX, STOL - R, x * PX];
    const yb = sy + RB;
    const bok = 26 + 8 * s.mc;
    $("W").setAttribute("transform", `translate(${sx} ${sy})`);
    $("kolo").setAttribute("r", R);
    const kat = Math.PI / 2 + dx / R;
    $("znak").setAttribute("d", `M0 0L${R * Math.cos(kat)} ${R * Math.sin(kat)}`);
    $("bloczek").setAttribute("cy", yb);
    $("ramie").setAttribute("d", `M${XB} ${yb}L${XB - 22} ${STOL + 7}`);
    const yc = YC + dx;
    $("linka").setAttribute("d", `M${sx} ${sy}H${XB}A${RB} ${RB} 0 0 1 ${XB + RB} ${yb}V${yc}`);
    for (const [n, w] of [["x", XB + RB - bok / 2], ["y", yc], ["width", bok], ["height", bok]]) $("C").setAttribute(n, w);
    $("opisV").textContent = `v = ${liczba(Math.sqrt(2 * a() * x))} m/s`;
    if (energia) {
      const O = 2 * Math.PI * R;
      const y = STOL + 26;
      $("obwod").setAttribute("d", `M${X0} ${y - 6}V${y + 6}M${X0} ${y}H${X0 + O}M${X0 + O} ${y - 6}V${y + 6}`);
      $("opisO").innerHTML = `2πR, obroty: ${liczba(dx / O)}`;
      $("opisO").setAttribute("x", X0 + O / 2);
      $("opisO").setAttribute("y", y + 28);
      const E = fizyka.energie(s.mw, s.mc, x);
      const pot = s.mc * G * DROGA;
      const barwy = [KOLOR.W2, KOLOR.post, KOLOR.obr];
      E.forEach((e, i) => slupek(element, `s${i + 1}`, [[e, barwy[i]]], pot, `${liczba(e)} J`));
      slupek(element, "s4", [...E.map((e, i) => [e, barwy[i]]), [s.mc * G * (DROGA - x), KOLOR.zapas]], pot, `${liczba(pot)} J`);
      return;
    }
    const { T, F } = fizyka.sily(s.mw, s.mc);
    rysujWektor(element, "F1", sx, sy, SILA * F, 0);
    rysujWektor(element, "T", sx, STOL, -SILA * T, 0);
    ustawTekst($("nT"), sx - Math.max(40, SILA * T + 14), STOL - 8); // krótka strzałka też ma podpis
    $("nT").setAttribute("visibility", "visible");
    rysujWektor(element, "F2", XB + RB, yc, 0, -SILA * F, true);
    rysujWektor(element, "Fg", XB + RB, yc + bok / 2, 0, SILA * s.mc * G);
  }
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    t += dt / ZWOLNIENIE;
    if (t > Math.sqrt((2 * DROGA) / a()) + 0.3) t = 0;
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
