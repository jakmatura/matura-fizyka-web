// Ciało drgające wzdłuż osi x i wykres jego przyspieszenia (czerwiec 2024, zadanie 3). Masa w kg, czas w s, a w m/s².
const fizyka = {
  przyspieszenie: (t, a, T) => a * Math.cos((2 * Math.PI * t) / T),
  predkosc: (t, a, T) => ((a * T) / (2 * Math.PI)) * Math.sin((2 * Math.PI * t) / T),
  wychylenie: (t, a, T) => -a * (T / (2 * Math.PI)) ** 2 * Math.cos((2 * Math.PI * t) / T),
  silaMax: (m, a) => m * a,
  czestotliwosc: (T) => 1 / T,
  predkoscMax: (a, T) => (a * T) / (2 * Math.PI),
};

function start(element, dane) {
  const { widok } = dane;
  const [zdania, liczby, szybkosc] = ["zdania", "liczby", "predkosc"].map((w) => w === widok);
  const [X0, Y, B, TMAX] = [320, 70, 44, 6.6]; // położenie równowagi, wysokość toru, bok ciała, koniec osi czasu
  const [OD, DO] = [2.4, 3.2]; // przedział z zadania 3.1
  const WYS = szybkosc ? 590 : 410;
  const os = { x: 74, szer: 490, tmax: TMAX, kt: 1, mt: 0 };
  const wa = wykresCzasu({ ...os, y: 272, wys: 96, max: 0.3, kw: 0.1, opis: `${ind("a", "x")}<tspan dy="-5">, m/s²</tspan>` });
  const wv = szybkosc ? wykresCzasu({ ...os, y: 492, wys: 62, max: 0.2, kw: 0.1, opis: `${ind("v", "x")}<tspan dy="-5">, m/s</tspan>` }) : null;
  const suwaki = {
    ...(zdania || szybkosc ? { t: ["Chwila", 0, TMAX, 0.01] } : { m: ["Masa ciała", 0.05, 0.2, 0.01] }),
    a: [zdania ? "Największe przyspieszenie" : "Największe <i>a</i>", 0.1, 0.3, 0.01],
    ...(zdania ? {} : { T: ["Okres drgań", 2, 4, 0.1] }),
  };
  const nazwy = Object.keys(suwaki);
  const max = (l) => `<i>${l}</i><sub>max</sub>`;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Ciało drgające wzdłuż osi x i wykres przyspieszenia">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path d="M20 ${Y - 34}V${Y + B / 2}H612" fill="none" stroke="#1d2733" stroke-width="4"/><path d="M608 ${Y + B / 2 - 7}l16 7l-16 7Z" fill="#1d2733"/><text x="620" y="${Y + B / 2 - 14}" text-anchor="middle" font-style="italic">x</text>
      <path d="M${X0} 14V${Y + B / 2 + 8}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/><text x="${X0}" y="${Y + B / 2 + 28}" text-anchor="middle">położenie równowagi</text>
      <path id="sprezyna" fill="none" stroke="#64748b" stroke-width="2.5"/>
      <g id="cialo"><rect x="${-B / 2}" y="${-B / 2}" width="${B}" height="${B - 2}" rx="5" fill="#dbe3ee" stroke="#1d2733" stroke-width="2"/></g>
      ${wektor("wF", SILY.s, "F")}${liczby ? "" : wektor("strzalkaV", SILY.v, "v")}
      ${zdania ? `<rect x="${wa.X(OD)}" y="${wa.Y(0.3)}" width="${wa.X(DO) - wa.X(OD)}" height="192" fill="#fde68a" fill-opacity="0.6"/>` : ""}
      ${szybkosc ? `<path id="pole" fill="${SILY.s}" fill-opacity="0.18"/>` : ""}
      ${wa.osie}<path id="ka" fill="none" stroke="${SILY.s}" stroke-width="3.5"/>
      ${szybkosc ? `${wv.osie}<path id="kv" fill="none" stroke="${SILY.v}" stroke-width="3.5"/><path id="cwierc" stroke="#1d2733" stroke-width="2" stroke-dasharray="6 5"/>` : ""}
      ${liczby ? `<path id="wymiary" fill="none" stroke="#1d2733" stroke-width="2.5"/><text id="nT" text-anchor="middle" font-style="italic">T</text><text id="na">${ind("a", "max")}</text>` : ""}
      <circle id="pa" r="8" fill="${SILY.s}" stroke="#fff" stroke-width="2"/>${szybkosc ? `<circle id="pv" r="8" fill="${SILY.v}" stroke="#fff" stroke-width="2"/>` : ""}
    </svg></div>
    ${zdania ? '<button id="calosc">Cały wykres</button><button id="przedzial">Tylko od 2,4 s do 3,2 s</button>' : szybkosc ? '<button id="ruszaj">Odtwarzaj</button><button id="chwila">Chwila 0,8 s</button>' : ""}
    ${legendaBarw([[SILY.s, "siła wypadkowa <i>F</i> i przyspieszenie"], ...(liczby ? [] : [[SILY.v, "prędkość <i>v</i>"]])])}
    <p class="podpis">Arkusz nie mówi, co wywołuje drgania. Narysowaliśmy sprężynę, bo daje taki sam ruch. Wychylenie na rysunku jest powiększone, a czas biegnie prawdziwie.</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${zdania ? slupki([["s1", "Prędkość"], ["s2", "Odległość"], ["s3", "Siła"]]) : ""}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, t, stan, petelka;
  const pauza = (stoi) => { if (stan.stoi !== stoi) $("stop").click(); };
  // Wychylenie na rysunku: największe możliwe (a = 0,3 i T = 4) zajmuje 200 pikseli, mniejsze rosną jak pierwiastek.
  const SKALA = 200 / Math.sqrt(0.3 * 16);
  const naRysunku = () => SKALA * Math.sqrt(s.a * s.T * s.T);
  function odnow() {
    opisz();
    sklejJednostki(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    if (nazwa === "t") { t = s.t; petelka = false; pauza(true); }
    if (nazwa === "T" && liczby) t = 0;
    odnow();
  }
  function wroc() {
    s = { m: dane.m, a: dane.a, T: dane.T };
    petelka = false;
    t = szybkosc ? 0.8 : 0;
    pauza(szybkosc);
    odnow();
  }
  function opisz() {
    for (const n of nazwy) if (n !== "t") $(n).value = s[n];
    $("wa").textContent = `${liczba(s.a)} m/s²`;
    if ("m" in suwaki) $("wm").textContent = `${liczba(s.m)} kg`;
    if ("T" in suwaki) $("wT").textContent = `${liczba(s.T, 1)} s`;
    $("ka").setAttribute("d", wa.krzywa((c) => fizyka.przyspieszenie(c, s.a, s.T)));
    if (zdania) {
      $("li1").innerHTML = `W chwili 2,4 s przyspieszenie jest równe zero: ciało mija położenie równowagi z największą prędkością. W chwili 3,2 s zawraca. Wartość prędkości maleje, więc zdanie 1. jest <b>fałszywe</b>`;
      $("li2").innerHTML = `Ciało oddala się od położenia równowagi aż do największego wychylenia. Zdanie 2. jest <b>fałszywe</b>`;
      $("li3").innerHTML = `Siła wypadkowa to <i>F</i> = <i>ma</i>, więc rośnie razem z wartością przyspieszenia na wykresie. Zdanie 3. jest <b>prawdziwe</b>`;
      return;
    }
    if (liczby) {
      $("wymiary").setAttribute("d", wymiar(wa.X(0), wa.Y(-0.27), wa.X(s.T), wa.Y(-0.27)) + wymiar(wa.X(s.T), wa.Y(0), wa.X(s.T), wa.Y(s.a)));
      $("nT").setAttribute("x", wa.X(s.T / 4));
      $("nT").setAttribute("y", wa.Y(-0.27) - 8);
      $("na").setAttribute("x", wa.X(s.T) + 10);
      $("na").setAttribute("y", wa.Y(0) - 12);
      $("li1").innerHTML = `Z wykresu: ${max("a")} = ${liczba(s.a)} m/s² i <i>T</i> = ${liczba(s.T, 1)} s`;
      $("li2").innerHTML = `Zdanie 1. ${max("F")} = <i>m</i>${max("a")} = ${liczba(s.m)} kg · ${liczba(s.a)} m/s² = <b>${krotko(fizyka.silaMax(s.m, s.a), 4)} N</b>`;
      $("li3").innerHTML = `Zdanie 2. <i>f</i> = 1/<i>T</i> = 1/${liczba(s.T, 1)} s ${Math.abs(1e4 / s.T - Math.round(1e4 / s.T)) < 1e-6 ? "=" : "≈"} <b>${krotko(fizyka.czestotliwosc(s.T), 4)} Hz</b>. Masa i największe przyspieszenie nie zmieniają częstotliwości`;
      return;
    }
    const vm = fizyka.predkoscMax(s.a, s.T);
    $("kv").setAttribute("d", wv.krzywa((c) => fizyka.predkosc(c, s.a, s.T)));
    const c = s.T / 4;
    $("cwierc").setAttribute("d", `M${wa.X(c)} ${wa.Y(0)}V${wv.Y(vm)}`);
    $("pole").setAttribute("d", `M${wa.X(0)} ${wa.Y(0)}L${Array.from({ length: 31 }, (_, i) => `${wa.X((i / 30) * c).toFixed(1)} ${wa.Y(fizyka.przyspieszenie((i / 30) * c, s.a, s.T)).toFixed(1)}`).join("L")}Z`);
    const zadanie = s.T === dane.T;
    $("li1").innerHTML = `W chwili <i>T</i>/4 = ${liczba(c, zadanie ? 1 : 2)} s przyspieszenie jest równe zero. Ciało mija położenie równowagi, więc jego prędkość jest największa`;
    $("li2").innerHTML = `${max("v")} = <i>ωA</i>, a ${max("a")} = <i>ω</i><sup>2</sup><i>A</i>, więc ${max("v")} = ${max("a")}/<i>ω</i>, gdzie <i>ω</i> = 2π/<i>T</i>`;
    $("li3").innerHTML = `${max("v")} = ${liczba(s.a)} · ${liczba(s.T, 1)}/(2 · 3,142) m/s ≈ <b>${liczba(vm)} m/s</b>. Tyle samo daje zacieniowane pole pod wykresem przyspieszenia`;
  }
  function rysuj() {
    const [a, v] = [fizyka.przyspieszenie(t, s.a, s.T), fizyka.predkosc(t, s.a, s.T)];
    const vm = fizyka.predkoscMax(s.a, s.T);
    const x = X0 - naRysunku() * (a / s.a);
    $("sprezyna").setAttribute("d", zwoje(20, x - B / 2, Y, false, 12));
    $("cialo").setAttribute("transform", `translate(${x} ${Y})`);
    const F = liczby ? (90 * s.m * a) / 0.03 : (80 * a) / 0.3;
    rysujWektor(element, "wF", x, Y + 8, liczby ? ogranicz(F, -150, 150) : F, 0);
    if (!liczby) rysujWektor(element, "strzalkaV", x, Y - 32, (80 * v) / (zdania ? vm : 0.2), 0);
    $("pa").setAttribute("cx", wa.X(t));
    $("pa").setAttribute("cy", wa.Y(a));
    if ("t" in suwaki) {
      $("t").value = t;
      $("wt").textContent = `${liczba(t)} s`;
    }
    if (zdania) {
      const u = v / vm;
      slupek(element, "s1", [[u, SILY.v]], 1, procent(u));
      slupek(element, "s2", [[a / s.a, "#94a3b8"]], 1, procent(a / s.a));
      slupek(element, "s3", [[a / s.a, SILY.s]], 1, procent(a / s.a));
      $("przedzial").setAttribute("aria-pressed", petelka);
      $("calosc").setAttribute("aria-pressed", !petelka && !stan.stoi);
      const wsrodku = t >= OD - 1e-9 && t <= DO + 1e-9;
      $("li0").innerHTML = `Chwila ${liczba(t)}\u00a0s${wsrodku ? ", żółty przedział z zadania" : ""}. Słupki pokazują, jaką część największej wartości mają teraz prędkość, odległość od położenia równowagi i siła`;
    } else if (liczby) {
      $("li0").innerHTML = `Teraz ${dol("a", "x")} = ${liczba(Math.abs(a) < 5e-3 ? 0 : a)}\u00a0m/s², a siła ma wartość <b>${liczba(Math.abs(s.m * a), 3)}\u00a0N</b>`;
    } else {
      $("pv").setAttribute("cx", wv.X(t));
      $("pv").setAttribute("cy", wv.Y(v));
      $("chwila").setAttribute("aria-pressed", stan.stoi && Math.abs(t - 0.8) < 1e-6);
      $("ruszaj").setAttribute("aria-pressed", !stan.stoi);
      $("li0").innerHTML = `Chwila ${liczba(t)}\u00a0s: ${dol("a", "x")} = ${liczba(Math.abs(a) < 5e-3 ? 0 : a)}\u00a0m/s², ${dol("v", "x")} = <b>${liczba(Math.abs(v) < 5e-3 ? 0 : v)}\u00a0m/s</b>`;
    }
  }
  if (zdania) {
    $("calosc").addEventListener("click", () => { petelka = false; pauza(false); rysuj(); });
    $("przedzial").addEventListener("click", () => { petelka = true; t = OD; pauza(false); rysuj(); });
  }
  if (szybkosc) {
    $("chwila").addEventListener("click", () => ustaw("t", 0.8));
    $("ruszaj").addEventListener("click", () => { pauza(false); rysuj(); });
  }
  stan = sterowanie(element, nazwy, ustaw, wroc);
  $("stop").addEventListener("click", () => s && rysuj());
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    if (petelka) {
      // W przedziale trzy razy wolniej, bo trwa tylko 0,8 s.
      t += dt / 3;
      if (t > DO) t = OD;
    } else t = (t + dt) % caleOkresy(s.T, TMAX);
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
