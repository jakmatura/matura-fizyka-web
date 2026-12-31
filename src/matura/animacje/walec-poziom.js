// Walec toczący się bez poślizgu po poziomym podłożu, ciągnięty poziomą siłą F. Moment bezwładności I = kmR².
const fizyka = {
  // Jednorodny walec z osiowym otworem o promieniu wR.
  k: (w) => (1 + w * w) / 2,
  // Siła przyłożona na wysokości hR nad osią: ma = F + Tx oraz k·ma = hF − Tx.
  przyspieszenie: (F, m, k, h = 0) => (F * (1 + h)) / (m * (1 + k)),
  tarcie: (F, k, h = 0) => (F * (h - k)) / (1 + k),
  // Energie ruchu postępowego i obrotowego przy prędkości v.
  energie: (m, k, v) => [(m * v * v) / 2, (k * m * v * v) / 2],
  // Prędkość punktu na obwodzie względem podłoża: [w prawo, w dół]; kąt od najwyższego punktu, zgodnie z obrotem.
  predkoscPunktu: (v, kat) => [v * (1 + Math.cos(kat)), v * Math.sin(kat)],
};

const DROGA = 3; // droga walca w metrach
const ZWOLNIENIE = 2;
const PODLOZE = "#cfd8e3";
const zeZnakiem = (x, miejsca = 1) => (+x.toFixed(miejsca) > 0 ? "+" : "") + liczba(+x.toFixed(miejsca) || 0, miejsca);
const naZakres = ([, od, do_, krok], x) => +ogranicz(Math.round(x / krok) * krok, od, do_).toFixed(2);

// Zadanie z maja 2024: siła przyłożona do osi. Widok „energia” pokazuje podział energii, a „przyspieszenie” siły i ruch.
function ciagnietyZaOs(element, dane) {
  const energia = dane.widok === "energia";
  const [R, X0, GY, PX, UCHWYT, SILA, WYS] = [60, 76, 226, 100, 84, 2.4, 262];
  const u = uklad({ x: 50, y: 196, szer: 540, wys: 150, xmax: 4.5, ymax: 8 });
  const suwaki = { F: ["Siła <i>F</i>", 10, 50, 1], m: ["Masa <i>m</i>", 5, 15, 0.5], w: ["Otwór: <i>r</i> / <i>R</i>", 0, 0.9, 0.01] };
  const nazwy = Object.keys(suwaki);
  const wykres = `
    <p class="podpis">Prędkość walca od czasu. Linia przerywana: ten sam walec ciągnięty po podłożu bez tarcia.</p>
    <svg class="orbita" viewBox="0 0 640 236" role="img" aria-label="Wykres prędkości od czasu">
      ${u.osie([1, 2, 3, 4].map((v) => [v, v]), [2, 4, 6].map((v) => [v, v]), "", "v, m/s")}<text x="636" y="${196 - 12}" text-anchor="end">t, s</text>
      <path id="bez" stroke="${KOLOR.post}" stroke-width="3" stroke-dasharray="7 6"/><path id="z" stroke="${KOLOR.W2}" stroke-width="4"/><circle id="pt" r="7" fill="${KOLOR.W2}" stroke="#fff" stroke-width="2.5"/></svg>`;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Walec ciągnięty za oś po poziomym podłożu">
      <rect width="640" height="${WYS}" fill="#fff"/><rect y="${GY}" width="640" height="${WYS - GY}" fill="${PODLOZE}"/><path d="M0 ${GY}H640" stroke="#64748b" stroke-width="2"/>
      <text id="opisV" x="20" y="34"></text>
      <g id="W">${tarcza("W", R, KOLOR.W1)}<path d="M0 0H${UCHWYT}" stroke="#64748b" stroke-width="4"/><circle r="5" fill="#1d2733"/></g>
      ${wektor("F", KOLOR.obr, "F")}${energia ? "" : wektor("T", KOLOR.T, "T")}
    </svg></div>
    <p class="podpis">Zmieniaj siłę, masę i otwór w walcu. W zadaniu walec jest pełny, czyli <i>r</i> = 0. ${energia ? "" : "Siły pionowe się równoważą, dlatego ich nie rysujemy. "}Walec rusza z miejsca i pokonuje ${DROGA} m (to nasze założenie). Ruch jest zwolniony ${ZWOLNIENIE} razy.</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${energia ? legendaBarw([[KOLOR.post, "ruch postępowy"], [KOLOR.obr, "ruch obrotowy"]]) : ""}
    ${slupki(energia ? [["s1", "Postępowa"], ["s2", "Obrotowa"], ["s3", "Całkowita"], ["s4", "Podział"]] : [["s1", "Siła <i>F</i>"], ["s2", "Tarcie <i>T</i>"], ["s3", "Różnica <i>ma</i>"]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${energia ? "" : wykres}
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, t = 0;
  const a = () => fizyka.przyspieszenie(s.F, s.m, fizyka.k(s.w));
  function ustaw(nazwa, wartosc) {
    const przed = a();
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    t *= Math.sqrt(przed / a()); // walec zostaje na miejscu
    opisz();
    rysuj();
  }
  function wroc() {
    s = { F: dane.F, m: dane.m, w: dane.w };
    t = 0;
    opisz();
    rysuj();
  }
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    const k = fizyka.k(s.w);
    const pelny = s.w === 0;
    $("wF").textContent = `${s.F} N`;
    $("wm").textContent = `${krotko(s.m, 1)} kg`;
    $("ww").textContent = liczba(s.w);
    const I0 = `${dol("I", 0)} = ${pelny ? "½" : liczba(k)}<i>mR</i><sup>2</sup>`;
    if (energia) {
      const [post, calk] = [`${dol("E", "post")}`, `${dol("E", "całk")}`];
      $("li0").innerHTML = `${calk} = ½<i>mv</i><sup>2</sup> + ½${dol("I", 0)}<i>ω</i><sup>2</sup>, a przy toczeniu bez poślizgu <i>ω</i> = <i>v</i>/<i>R</i>`;
      $("li1").innerHTML = `${I0}, więc ${calk} = ½<i>mv</i><sup>2</sup> + ${pelny ? "¼" : liczba(k / 2, 3)}<i>mv</i><sup>2</sup> = ${pelny ? "¾" : liczba((1 + k) / 2, 3)}<i>mv</i><sup>2</sup>`;
      $("li2").innerHTML = `${post} / ${calk} = ${pelny ? "½ / ¾ = <b>2/3</b>" : `0,5 / ${liczba((1 + k) / 2, 3)} = <b>${liczba(1 / (1 + k))}</b>`}`;
      $("li3").innerHTML = "Ten iloraz nie zależy od prędkości, masy ani siły. Zmienia go tylko <b>rozkład masy</b>, czyli otwór";
      slupek(element, "s4", [[100 / (1 + k), KOLOR.post], [(100 * k) / (1 + k), KOLOR.obr]], 100, `${liczba(100 / (1 + k), 0)}% : ${liczba((100 * k) / (1 + k), 0)}%`);
      return;
    }
    const T = -fizyka.tarcie(s.F, k);
    for (const [id, w, barwa] of [["s1", s.F, KOLOR.obr], ["s2", T, KOLOR.T], ["s3", s.F - T, KOLOR.W2]]) slupek(element, id, [[w, barwa]], 50, `${liczba(w, 1)} N`);
    const kTekst = pelny ? "½" : liczba(k);
    $("li0").innerHTML = "Ruch postępowy: <b><i>ma</i> = <i>F</i> − <i>T</i></b>";
    $("li1").innerHTML = `Ruch obrotowy: siła <i>F</i> działa na oś, więc obraca tylko tarcie: ${dol("I", 0)} · <i>a</i>/<i>R</i> = <i>RT</i>. ${I0}, stąd <b><i>T</i> = ${kTekst}<i>ma</i></b>`;
    $("li2").innerHTML = `Po połączeniu: ${liczba(1 + k, pelny ? 1 : 2)}<i>ma</i> = <i>F</i>, czyli <i>a</i> = ${s.F} N / (${liczba(1 + k, pelny ? 1 : 2)} · ${krotko(s.m, 1)} kg) = <b>${liczba(a())} m/s²</b>`;
    $("li3").innerHTML = `Bez tarcia walec sunąłby bez obrotu z przyspieszeniem <i>F</i>/<i>m</i> = ${liczba(s.F / s.m)} m/s²`;
    for (const [id, p] of [["bez", s.F / s.m], ["z", a()]]) {
      const tk = Math.sqrt((2 * DROGA) / p);
      $(id).setAttribute("d", `M${u.X(0)} ${u.Y(0)}L${u.X(tk)} ${u.Y(p * tk)}`);
    }
  }
  function rysuj() {
    const k = fizyka.k(s.w);
    const x = Math.min(DROGA, (a() * t * t) / 2);
    const v = Math.sqrt(2 * a() * x);
    const [sx, sy] = [X0 + x * PX, GY - R];
    $("W").setAttribute("transform", `translate(${sx} ${sy})`);
    ustawTarcze($, "W", R, s.w, (x * PX) / R - Math.PI / 2);
    rysujWektor(element, "F", sx + UCHWYT, sy, SILA * s.F, 0);
    $("opisV").textContent = `v = ${liczba(v)} m/s`;
    if (energia) {
      const [post, obr] = fizyka.energie(s.m, k, v);
      slupek(element, "s1", [[post, KOLOR.post]], 150, `${liczba(post, 1)} J`);
      slupek(element, "s2", [[obr, KOLOR.obr]], 150, `${liczba(obr, 1)} J`);
      slupek(element, "s3", [[post, KOLOR.post], [obr, KOLOR.obr]], 150, `${liczba(post + obr, 1)} J`);
    } else {
      rysujWektor(element, "T", sx, GY, SILA * fizyka.tarcie(s.F, k), 0);
      $("pt").setAttribute("cx", u.X(v / a()));
      $("pt").setAttribute("cy", u.Y(v));
    }
  }
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    t += dt / ZWOLNIENIE;
    if (t > Math.sqrt((2 * DROGA) / a()) + 0.6) t = 0;
    rysuj();
  });
}

const WIDOKI = {
  energia: ciagnietyZaOs,
  przyspieszenie: ciagnietyZaOs,

  // Grudzień 2024, 3.1: prędkości punktów walca względem podłoża. Obraz jedzie razem z walcem.
  punkty(element, dane) {
    const [SX, SY, R, SKALA, WYS] = [250, 176, 100, 28, 330];
    const GY = SY + R;
    const suwaki = { v: [`Prędkość środka ${dol("v", "S")}`, 0.5, 3.5, 0.1], kat: ["Położenie punktu <i>P</i>", 0, 360, 1] };
    const nazwy = Object.keys(suwaki);
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Prędkości punktów toczącego się walca">
        <rect width="640" height="${WYS}" fill="#fff"/><rect y="${GY}" width="640" height="${WYS - GY}" fill="${PODLOZE}"/>
        <path d="M0 ${GY}H640" stroke="#64748b" stroke-width="2"/><path id="kreski" stroke="#64748b" stroke-width="2"/>
        <circle cx="${SX}" cy="${SY}" r="${R}" fill="#dbe4f0" stroke="#1d2733" stroke-width="2"/>
        <path id="tor" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="5 5"/>
        <path d="M${SX} ${SY - R}V${SY}H${SX + R}" fill="none" stroke="#94a3b8" stroke-width="1.5"/><path id="promien" stroke="#1d2733" stroke-width="2"/>
        <circle cx="${SX}" cy="${SY}" r="4" fill="#1d2733"/><text x="${SX - 18}" y="${SY + 22}" font-style="italic">S</text>
        ${wektor("vA", KOLOR.T, ind("v", "A"))}${wektor("vB", KOLOR.T, ind("v", "B"))}${wektor("vS", KOLOR.post, ind("v", "S"))}
        <circle cx="${SX}" cy="${SY - R}" r="5" fill="${KOLOR.T}"/><text x="${SX - 22}" y="${SY - R + 24}" font-style="italic">A</text>
        <circle cx="${SX + R}" cy="${SY}" r="5" fill="${KOLOR.T}"/><text x="${SX + R - 24}" y="${SY + 24}" font-style="italic">B</text>
        <path id="bok" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 4"/>
        ${wektor("p1", KOLOR.post)}${wektor("p2", KOLOR.obr)}${wektor("p", "#1d2733")}
        ${uchwyt("punkt", KOLOR.W2)}<text id="nPunkt" font-style="italic" text-anchor="middle">P</text>
      </svg></div>
      <p class="podpis">Przeciągaj punkt <i>P</i> po obwodzie. Jego prędkość (czarna) to suma prędkości środka walca (niebieska) i prędkości w ruchu obrotowym (czerwona). Szara linia to tor punktu <i>P</i> względem podłoża. Rysunek jedzie razem z walcem, a ruch jest bardzo zwolniony.</p>
      <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
      ${slupki([["s1", `Punkt <i>A</i>`], ["s2", `Punkt <i>B</i>`], ["s3", `Punkt <i>P</i>`]])}
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let s, droga = 0, trzyma = false; // droga podłoża w radianach obrotu
    function ustaw(nazwa, wartosc) {
      s[nazwa] = naZakres(suwaki[nazwa], wartosc);
      if (nazwa === "kat" && !stan.stoi && !trzyma) $("stop").click(); // ustawiony suwakiem punkt zostaje na miejscu
      opisz();
      rysuj();
    }
    function wroc() {
      s = { v: dane.v, kat: 300 };
      opisz();
      rysuj();
    }
    function opisz() {
      const v = liczba(s.v, 1);
      $("v").value = s.v;
      $("wv").textContent = `${v} m/s`;
      $("li0").innerHTML = `Bez poślizgu każdy punkt obwodu krąży wokół <i>S</i> z prędkością <i>ωR</i> = ${dol("v", "S")} = <b>${v} m/s</b>. Do niej dodajemy wektor ${dol("v", "S")}`;
      $("li1").innerHTML = `W punkcie <i>A</i> oba wektory mają ten sam zwrot: ${dol("v", "A")} = ${v} + ${v} = <b>${liczba(2 * s.v, 1)} m/s</b>`;
      $("li2").innerHTML = `W punkcie <i>B</i> są prostopadłe: ${dol("v", "B")} = √(${v}² + ${v}²) = <b>${v}√2 m/s ≈ ${liczba(s.v * Math.SQRT2)} m/s</b>`;
      $("li3").innerHTML = "W punkcie styczności z podłożem mają przeciwne zwroty, więc prędkość wynosi <b>0</b>: walec się nie ślizga";
      const strz = SKALA * s.v;
      rysujWektor(element, "vA", SX, SY - R, 2 * strz, 0);
      rysujWektor(element, "vB", SX + R, SY, strz, strz);
      rysujWektor(element, "vS", SX, SY, strz, 0, true);
      slupek(element, "s1", [[2 * s.v, KOLOR.T]], 7, `${liczba(2 * s.v)} m/s`);
      slupek(element, "s2", [[s.v * Math.SQRT2, KOLOR.T]], 7, `${liczba(s.v * Math.SQRT2)} m/s`);
    }
    function rysuj() {
      const kat = s.kat * RAD;
      const naObwodzie = (k, przesun = 0) => [SX + R * Math.sin(k) - R * przesun, SY - R * Math.cos(k)];
      const [px, py] = naObwodzie(kat);
      $("kat").value = s.kat;
      $("wkat").textContent = `${liczba(s.kat, 0)}°`;
      $("promien").setAttribute("d", `M${SX} ${SY}L${px} ${py}`);
      $("punkt").setAttribute("transform", `translate(${px} ${py})`);
      ustawTekst($("nPunkt"), px + 24 * Math.sin(kat), py - 24 * Math.cos(kat) + 6);
      $("tor").setAttribute("d", [...Array(91).keys()].map((i) => (i / 90) * 2 * Math.PI).map((d, i) => `${i ? "L" : "M"}${naObwodzie(kat - d, d).map((x) => x.toFixed(1)).join(" ")}`).join(""));
      const strz = SKALA * s.v;
      const [ox, oy] = [strz * Math.cos(kat), strz * Math.sin(kat)];
      const [vx, vy] = fizyka.predkoscPunktu(s.v, kat);
      rysujWektor(element, "p1", px, py, strz, 0);
      rysujWektor(element, "p2", px, py, ox, oy);
      rysujWektor(element, "p", px, py, SKALA * vx, SKALA * vy);
      $("bok").setAttribute("d", `M${px + strz} ${py}l${ox} ${oy}L${px + ox} ${py + oy}`);
      slupek(element, "s3", [[Math.hypot(vx, vy), "#1d2733"]], 7, `${liczba(Math.hypot(vx, vy))} m/s`);
      const krok = 50;
      const od = -(((droga * R) % krok) + krok) % krok;
      $("kreski").setAttribute("d", [...Array(15).keys()].map((i) => `M${(od + i * krok).toFixed(1)} ${GY}l-10 12`).join(""));
    }
    chwytanie($("scena"), $("punkt"), (p) => {
      trzyma = true;
      ustaw("kat", ((Math.atan2(p.x - SX, SY - p.y) / RAD) + 360) % 360);
    }, () => (trzyma = false));
    const stan = sterowanie(element, nazwy, ustaw, () => {
      if (stan.stoi) $("stop").click();
      wroc();
    });
    wroc();
    petla((dt) => {
      if (stan.stoi || trzyma || !dt) return;
      const obrot = 0.32 * s.v * dt;
      droga += obrot;
      s.kat = (s.kat + obrot / RAD) % 360;
      rysuj();
    });
  },

  // Grudzień 2024, 3.2: zwrot tarcia zależy od wysokości, na której ciągnie linka. Obraz jedzie razem z walcem.
  tarcie(element, dane) {
    const [SX, SY, R, PX, SILA, WYS] = [200, 154, 100, 170, 4, 306];
    const [GY, KONIEC] = [SY + R, 150];
    const suwaki = { h: ["Linka: <i>h</i> / <i>R</i>", 0, 1, 0.05], F: ["Siła <i>F</i>", 10, 50, 1], m: ["Masa <i>m</i>", 5, 15, 0.5] };
    const nazwy = Object.keys(suwaki);
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Walec ciągnięty linką i siła tarcia">
        <rect width="640" height="${WYS}" fill="#fff"/><rect y="${GY}" width="640" height="${WYS - GY}" fill="${PODLOZE}"/>
        <path d="M0 ${GY}H640" stroke="#64748b" stroke-width="2"/><path id="kreski" stroke="#64748b" stroke-width="2"/>
        <path d="M606 ${GY - 6}l14 6l-14 6Z" fill="#64748b"/><text x="622" y="${GY - 12}" text-anchor="end" font-style="italic">x</text>
        <g transform="translate(${SX} ${SY})">${tarcza("W", R, "#dbe4f0")}<circle id="beben" fill="#b9c9de" stroke="#64748b" stroke-width="1.5"/><path id="kreska" stroke="#1d2733" stroke-width="4"/><circle r="4" fill="#1d2733"/></g>
        <text x="${SX - 20}" y="${SY + 6}" text-anchor="middle" font-style="italic">S</text>
        <text x="${SX}" y="${GY + 26}" text-anchor="middle" font-style="italic">C</text>
        <path id="linka" stroke="#64748b" stroke-width="3"/>
        ${wektor("F", KOLOR.obr, "F")}${wektor("T", KOLOR.T, "T")}<circle cx="${SX}" cy="${GY}" r="5" fill="#1d2733"/><text id="zero" x="${SX + 20}" y="${GY - 12}" style="fill:${KOLOR.T}">T = 0</text>
        ${uchwyt("uchwyt")}
      </svg></div>
      <p class="podpis">Przeciągnij linkę w dół i patrz na tarcie. W zadaniu linka biegnie po wierzchu walca (<i>h</i> = <i>R</i>). Niżej, na wysokości <i>h</i> nad osią, odwija się z lekkiego bębna i to już nasz dodatek. Zadanie jest na symbolach: przyjęliśmy <i>F</i> = ${dane.F} N i <i>m</i> = ${dane.m} kg. Rysunek jedzie razem z walcem, a ruch jest zwolniony ${ZWOLNIENIE} razy.</p>
      <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
      ${slupki([["s1", "Siła <i>F</i>"], ["s2", `Tarcie ${dol("T", "x")}`], ["s3", `Suma <i>ma</i>`]])}
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let s, t = 0;
    const a = () => fizyka.przyspieszenie(s.F, s.m, 0.5, s.h);
    function ustaw(nazwa, wartosc) {
      const przed = a();
      s[nazwa] = naZakres(suwaki[nazwa], wartosc);
      t *= Math.sqrt(przed / a());
      opisz();
      rysuj();
    }
    function wroc() {
      s = { h: dane.h, F: dane.F, m: dane.m };
      t = 0;
      opisz();
      rysuj();
    }
    function opisz() {
      for (const n of nazwy) $(n).value = s[n];
      const T = fizyka.tarcie(s.F, 0.5, s.h);
      const zero = Math.abs(T) < 1e-9;
      $("wh").textContent = liczba(s.h);
      $("wF").textContent = `${s.F} N`;
      $("wm").textContent = `${krotko(s.m, 1)} kg`;
      const y = SY - s.h * R;
      $("beben").setAttribute("r", s.h * R);
      $("beben").setAttribute("visibility", s.h < 1 ? "visible" : "hidden");
      $("linka").setAttribute("d", `M${SX} ${y}h${KONIEC}`);
      $("uchwyt").setAttribute("transform", `translate(${SX + KONIEC} ${y})`);
      rysujWektor(element, "F", SX + KONIEC + 12, y, SILA * s.F, 0);
      rysujWektor(element, "T", SX, GY, SILA * T, 0);
      $("zero").setAttribute("visibility", zero ? "visible" : "hidden");
      slupek(element, "s1", [[s.F, KOLOR.obr]], 70, `${zeZnakiem(s.F)} N`);
      slupek(element, "s2", [[T, KOLOR.T]], 70, `${zeZnakiem(T)} N`);
      slupek(element, "s3", [[s.F + T, KOLOR.W2]], 70, `${zeZnakiem(s.F + T)} N`);
      const Tx = dol("T", "x");
      const h = s.h === 1 ? "" : `${liczba(s.h)}`;
      $("li0").innerHTML = `Ruch postępowy: <i>ma</i> = <i>F</i> + ${Tx}. Ruch obrotowy: ½<i>mR</i><sup>2</sup> · <i>a</i>/<i>R</i> = <i>R</i>(${h}<i>F</i> − ${Tx})`;
      $("li1").innerHTML = `Po wyznaczeniu <i>ma</i>: ½(<i>F</i> + ${Tx}) = ${h}<i>F</i> − ${Tx}, czyli <b>${Tx} = ${s.h === 1 ? "⅓<i>F</i>" : s.h === 0 ? "−⅓<i>F</i>" : zero ? "0" : `${zeZnakiem(T / s.F, 2)}<i>F</i>`}</b>`;
      $("li2").innerHTML = zero
        ? "Linka na tej wysokości sama nadaje walcowi dokładnie taki obrót, jakiego wymaga toczenie. <b>Tarcie jest zbędne</b>"
        : T > 0
          ? `${Tx} jest dodatnie, więc tarcie działa <b>w stronę ruchu</b>. Bez tarcia linka rozkręcałaby walec za szybko i punkt <i>C</i> ślizgałby się do tyłu`
          : `${Tx} jest ujemne, więc tarcie działa <b>przeciwnie do ruchu</b>. Bez tarcia walec sunąłby za szybko w stosunku do obrotu i punkt <i>C</i> ślizgałby się do przodu`;
      $("li3").innerHTML = "Zwrot tarcia można na początku założyć dowolnie. Gdy założenie jest złe, wynik wychodzi ujemny. Stosunek tarcia do <i>F</i> nie zależy od masy ani od promienia";
    }
    function rysuj() {
      const x = Math.min(DROGA, (a() * t * t) / 2);
      const obrot = (x * PX) / R;
      ustawTarcze($, "W", R, 0, obrot - Math.PI / 2);
      $("kreska").setAttribute("d", $("Wznak").getAttribute("d")); // bęben zasłania znak na tarczy
      const krok = 0.25 * PX;
      const od = -((x * PX) % krok);
      $("kreski").setAttribute("d", [...Array(17).keys()].map((i) => `M${(od + i * krok).toFixed(1)} ${GY}l-10 12`).join(""));
    }
    chwytanie($("scena"), $("uchwyt"), (p) => ustaw("h", (SY - p.y) / R));
    const stan = sterowanie(element, nazwy, ustaw, wroc);
    wroc();
    petla((dt) => {
      if (stan.stoi || !dt) return;
      t += dt / ZWOLNIENIE;
      if (t > Math.sqrt((2 * DROGA) / a())) t = 0;
      rysuj();
    });
  },
};

const ANIMACJA = { fizyka, start: (element, dane) => WIDOKI[dane.widok](element, dane) };
