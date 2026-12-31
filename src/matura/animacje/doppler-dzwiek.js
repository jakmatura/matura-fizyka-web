// Źródło dźwięku między nieruchomymi obserwatorami (maj 2024, zadanie 4 i czerwiec 2024, zadanie 5). Prędkości w m/s.
const fizyka = {
  // Długość fali i częstotliwość względem źródła w spoczynku; v > 0, gdy źródło zbliża się do obserwatora.
  dlugosc: (v, vd) => 1 - v / vd,
  czestotliwosc: (v, vd) => vd / (vd - v),
  // Prędkość źródła z ilorazu długości fal za nim i przed nim.
  predkosc: (iloraz, vd) => (vd * (iloraz - 1)) / (iloraz + 1),
  // Ruch: do chwili 0 prędkość v0, przez czas T jednostajna zmiana do v1, potem v1. Droga w m/s · s.
  ruch(v0, v1, T) {
    const v = (t) => v0 + (v1 - v0) * ogranicz(t / T, 0, 1);
    const droga = (t) => (t <= 0 ? v0 * t : t < T ? (t * (v0 + v(t))) / 2 : (T * (v0 + v1)) / 2 + v1 * (t - T));
    return { v, droga };
  },
};

function start(element, dane) {
  const { widok, vd } = dane;
  const [zdania, glosnik, oblicz] = ["zdania", "glosnik", "predkosc"].map((w) => w === widok);
  const [XB, XA, X0, Y, YL] = [36, 604, 150, 92, 196];
  const [T, KONIEC] = [10, 14]; // czas zmiany prędkości i całego przejazdu na rysunku, w sekundach
  const okres = FALA.L0 / FALA.C;
  const [WX, WY, WW, WH, W0, W1] = [70, 404, 540, 140, 0.8, 1.25]; // wykres: lewy dolny róg, rozmiar, zakres
  const WYS = oblicz ? 240 : 440;
  const [BA, BB, BL] = [KOLOR.obr, KOLOR.post, KOLOR.T];
  const zr = glosnik ? "Z" : "0";
  const [f0, fA, fB, lA, lB, l0, vD] = [dol("f", zr), dol("f", "A"), dol("f", "B"), dol("λ", "A"), dol("λ", "B"), dol("λ", "0"), dol("v", "d")];
  const suwaki = oblicz
    ? { v0: ["Prędkość ambulansu", 0, 60, 0.1], vd: ["Prędkość dźwięku", 300, 360, 5] }
    : { v0: ["Prędkość na początku", 0, 60, 5], v1: ["Prędkość na końcu", 0, 60, 5] };
  const nazwy = Object.keys(suwaki);
  const TRYBY = { stala: ["Stała prędkość", 40, 40], hamuje: [glosnik ? "Zwalnia" : "Hamuje", 60, 10], przyspiesza: ["Przyspiesza", 10, 60] };
  // Krzywe na wykresie: [id, wartość dla prędkości v w chwili wysłania, obserwator, barwa].
  const krzywe = oblicz ? []
    : glosnik ? [["kf", (v) => fizyka.czestotliwosc(v, vd), XA, BA], ["kl", (v) => fizyka.dlugosc(v, vd), XA, BL]]
    : [["kA", (v) => fizyka.czestotliwosc(v, vd), XA, BA], ["kB", (v) => fizyka.czestotliwosc(-v, vd), XB, BB]];
  const wx = (t) => WX + (t / KONIEC) * WW;
  const wy = (w) => WY - ((w - W0) / (W1 - W0)) * WH;
  const obserwator = (id, x, barwa) => `<circle id="${id}" cx="${x}" cy="${Y}" fill="${barwa}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${Y - 24}" text-anchor="middle" font-style="italic">${id}</text>`;
  const pojazd = glosnik
    ? '<rect x="-22" y="-11" width="16" height="22" fill="#475569" stroke="#1d2733" stroke-width="1.5"/><path d="M-6 -11L10 -22V22L-6 11Z" fill="#94a3b8" stroke="#1d2733" stroke-width="1.5"/><text x="-12" y="-28" text-anchor="middle" font-style="italic">Z</text>'
    : '<rect x="-30" y="-13" width="56" height="26" rx="6" fill="#fff" stroke="#1d2733" stroke-width="2"/><path d="M10 -10v20" stroke="#1d2733" stroke-width="5"/><path d="M-19 0h16M-11 -8v16" stroke="#d64f42" stroke-width="5"/><circle r="4" cx="2" fill="#2f6fd0"/>';
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Fale dźwiękowe wysyłane przez ${glosnik ? "głośnik" : "ambulans"} w ruchu">
      <defs><clipPath id="kadr"><rect width="640" height="176"/></clipPath></defs>
      <rect width="640" height="${WYS}" fill="#fff"/>
      <rect x="${glosnik ? 0 : XB}" y="${Y - 22}" width="${glosnik ? XA : XA - XB}" height="44" fill="#eceff3"/>
      <g clip-path="url(#kadr)"><path id="fale" fill="none" stroke="${FALA.barwa}" stroke-width="2.5" stroke-opacity="0.65"/></g>
      ${linijka("LA", ind("λ", "A"), BA)}${glosnik ? "" : linijka("LB", ind("λ", "B"), BB)}
      ${glosnik ? "" : obserwator("B", XB, BB)}${obserwator("A", XA, BA)}
      <g id="zrodlo">${pojazd}</g>${wektor("strzalka", "#1d2733", "v")}
      ${oblicz ? "" : `<path d="${[0.9, 1.1, 1.2].map((w) => `M${WX} ${wy(w)}h${WW}`).join("")}" stroke="#d5dbe2"/>
      <path d="M${WX} ${wy(1)}h${WW}" stroke="#475569" stroke-width="2" stroke-dasharray="7 5"/>
      <path d="M${WX} ${WY - WH - 6}V${WY}H${WX + WW}" fill="none" stroke="#1d2733" stroke-width="2.5"/>
      ${[0.9, 1, 1.1, 1.2].map((w) => `<text x="${WX - 10}" y="${wy(w) + 6}" text-anchor="end">${liczba(w, 1)}</text>`).join("")}
      <text x="${WX}" y="${WY - WH - 14}">${glosnik ? `${ind("f", "A")}<tspan dy="-5"> / </tspan>${ind("f", "Z")}<tspan dy="-5"> oraz </tspan>${ind("λ", "A")}<tspan dy="-5"> / </tspan>${ind("λ", "0")}` : `częstotliwość / ${ind("f", "0")}`}</text>
      <text x="${WX + WW}" y="${WY + 24}" text-anchor="end">czas</text>
      <path id="teraz" stroke="#94a3b8" stroke-width="2"/>
      ${krzywe.map(([id, , , b]) => `<path id="${id}" fill="none" stroke="${b}" stroke-width="4"/><circle id="p${id}" r="7" fill="${b}" stroke="#fff" stroke-width="2"/>`).join("")}`}
    </svg></div>
    <p class="podpis">Okręgi to kolejne grzbiety fali. Odstęp między nimi przy obserwatorze to długość fali, a liczba grzbietów docierających w ciągu sekundy to częstotliwość. ${oblicz ? "" : `Wykres porównuje odbierany dźwięk z dźwiękiem ${glosnik ? "głośnika" : "syreny"} w spoczynku. Zmiana prędkości dociera do obserwatora z opóźnieniem, razem z falą. Prędkości przyjęliśmy sami, a prędkość dźwięku to ${vd}\u00a0m/s. `}Stosunek prędkości ${glosnik ? "głośnika" : "ambulansu"} i dźwięku jest na rysunku prawdziwy. Ruch jest zwolniony, a fale powiększone.</p>
    ${oblicz ? "" : Object.entries(TRYBY).map(([id, [opis]]) => `<button id="${id}">${opis}</button>`).join("")}
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${oblicz ? legendaBarw([[BA, `${lA}, przed ambulansem`], ["#94a3b8", `${l0}, gdy ambulans stoi`], [BB, `${lB}, za ambulansem`], ["#e0912f", "<i>vT</i>, droga ambulansu"]]) + slupki([["s1", `Przed: ${lA}`], ["s2", `Postój: ${l0}`], ["s3", `Za: ${lB}`]])
      : legendaBarw(glosnik ? [[BA, `częstotliwość ${fA}`], [BL, `długość fali ${lA}`]] : [[BA, `słyszy obserwator <i>A</i>`], [BB, `słyszy obserwator <i>B</i>`]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, ruch, t;
  const predkoscDzwieku = () => (oblicz ? s.vd : vd);
  const polozenie = (czas) => X0 + (ruch.droga(czas) * FALA.C) / predkoscDzwieku();
  function odnow() {
    ruch = fizyka.ruch(s.v0, oblicz ? s.v0 : s.v1, T);
    opisz();
    sklejJednostki(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    odnow();
  }
  function wroc() {
    s = { v0: dane.v0, v1: dane.v1, vd };
    t = 0.4;
    odnow();
  }
  function opisz() {
    for (const n of nazwy) {
      $(n).value = s[n];
      $("w" + n).textContent = `${n === "v0" && oblicz ? liczba(s[n], 1) : s[n]} m/s`;
    }
    if (oblicz) {
      const b = s.v0 / s.vd;
      const [a, c] = [fizyka.dlugosc(s.v0, s.vd), fizyka.dlugosc(-s.v0, s.vd)];
      slupek(element, "s1", [[a, BA], [b, "#f6dcb8"]], 1.25, `${liczba(a)} ${l0}`);
      slupek(element, "s2", [[1, "#94a3b8"]], 1.25, l0);
      slupek(element, "s3", [[1, BB], [b, "#e0912f"]], 1.25, `${liczba(c)} ${l0}`);
      $("li0").innerHTML = `W czasie jednego okresu <i>T</i> dźwięk przebywa ${l0} = ${vD}<i>T</i>, a ambulans <i>vT</i>. Ambulans goni fale wysłane do <i>A</i>, więc ${lA} = ${vD}<i>T</i> − <i>vT</i>. Od fal wysłanych do <i>B</i> ucieka, więc ${lB} = ${vD}<i>T</i> + <i>vT</i>`;
      $("li1").innerHTML = `Okres <i>T</i> się upraszcza: ${lB}/${lA} = (${vD} + <i>v</i>)/(${vD} − <i>v</i>) = ${liczba(s.vd + s.v0, 1)}/${liczba(s.vd - s.v0, 1)} = <b>${liczba(c / a)}</b>`;
      $("li2").innerHTML = `W zadaniu iloraz jest równy 1,2, więc 1,2${vD} − 1,2<i>v</i> = ${vD} + <i>v</i>, czyli 0,2${vD} = 2,2<i>v</i>`;
      $("li3").innerHTML = `Stąd <i>v</i> = ${vD}/11 = ${s.vd}/11 m/s ≈ <b>${liczba(fizyka.predkosc(1.2, s.vd), 1)} m/s</b>${s.vd === dane.vd ? " ≈ <b>31 m/s</b>" : ". Zmieniona prędkość dźwięku daje inny wynik niż w zadaniu"}`;
      return;
    }
    const jaki = s.v1 === s.v0 ? "stala" : s.v1 < s.v0 ? "hamuje" : "przyspiesza";
    for (const id of Object.keys(TRYBY)) $(id).setAttribute("aria-pressed", id === jaki);
    if (glosnik) {
      $("li1").innerHTML = `Głośnik goni wysłane fale, więc grzbiety przed nim są gęściej i częściej docierają do <i>A</i>: ${fA} = ${f0} · ${vD}/(${vD} − <i>v</i>) > ${f0}. Zdanie 1. jest <b>fałszywe</b>`;
      $("li2").innerHTML = `Im mniejsza prędkość <i>v</i>, tym mniej ${fA} różni się od ${f0}. Gdy głośnik zwalnia, ${fA} maleje. Zdanie 2. jest <b>prawdziwe</b>`;
      $("li3").innerHTML = `Prędkość dźwięku jest stała, więc ${lA} = ${vD}/${fA}. Gdy ${fA} maleje, ${lA} rośnie. Zdanie 3. jest <b>fałszywe</b>`;
    } else {
      $("li1").innerHTML = `Ambulans ucieka od fal wysłanych do <i>B</i>, więc grzbiety są tam rzadziej: ${fB} = ${f0} · ${vD}/(${vD} + <i>v</i>) < ${f0}. Zdanie 1. jest <b>prawdziwe</b>`;
      $("li2").innerHTML = `Gdy ambulans hamuje, <i>v</i> maleje, więc ${fB} rośnie i zbliża się do ${f0}. Zdanie 2. jest <b>prawdziwe</b>`;
      $("li3").innerHTML = `Gdy ambulans przyspiesza, <i>v</i> rośnie, więc ${fB} maleje. Zdanie 3. jest <b>prawdziwe</b>`;
    }
    for (const [id, f, X] of krzywe) {
      const punkty = [];
      for (let i = 0; i <= 140; i++) {
        const czas = (i / 140) * KONIEC;
        punkty.push(`${wx(czas).toFixed(1)} ${wy(f(ruch.v(chwilaWyslania(czas, X, polozenie)))).toFixed(1)}`);
      }
      $(id).setAttribute("d", "M" + punkty.join("L"));
    }
  }
  function rysuj() {
    const x = polozenie(t);
    const c = predkoscDzwieku();
    const widac = przejscie(t, KONIEC);
    $("fale").setAttribute("d", rysujOkregi(grzbiety(t, okres, polozenie), Y));
    $("fale").setAttribute("opacity", widac);
    $("zrodlo").setAttribute("transform", `translate(${x} ${Y})`);
    $("zrodlo").setAttribute("opacity", widac);
    rysujWektor(element, "strzalka", x + (glosnik ? 14 : 30), Y, 1.1 * ruch.v(t), 0);
    const [eA, eB] = [XA, XB].map((X) => chwilaWyslania(t, X, polozenie));
    ustawLinijke(element, "LA", XA - FALA.L0 * fizyka.dlugosc(ruch.v(eA), c), XA, YL);
    $("A").setAttribute("r", blysk(eA / okres));
    if (!glosnik) {
      ustawLinijke(element, "LB", XB, XB + FALA.L0 * fizyka.dlugosc(-ruch.v(eB), c), YL);
      $("B").setAttribute("r", blysk(eB / okres));
    }
    if (oblicz) return;
    $("teraz").setAttribute("d", `M${wx(t)} ${WY}V${WY - WH}`);
    const w = krzywe.map(([id, f, X]) => {
      const wartosc = f(ruch.v(X === XA ? eA : eB));
      $("p" + id).setAttribute("cx", wx(t));
      $("p" + id).setAttribute("cy", wy(wartosc));
      return liczba(wartosc);
    });
    $("li0").innerHTML = `Teraz <i>v</i> = ${liczba(ruch.v(t), 0)}\u00a0m/s. ${glosnik ? `Do <i>A</i> dociera dźwięk, dla którego <b>${fA} = ${w[0]} ${f0}</b> i <b>${lA} = ${w[1]} ${l0}</b>, gdzie ${l0} to długość fali głośnika w spoczynku` : `<i>B</i> słyszy <b>${fB} = ${w[1]} ${f0}</b>, a <i>A</i> słyszy <b>${fA} = ${w[0]} ${f0}</b>`}`;
  }
  if (!oblicz) {
    for (const [id, [, v0, v1]] of Object.entries(TRYBY)) $(id).addEventListener("click", () => { Object.assign(s, { v0, v1 }); t = 0.4; odnow(); });
  }
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    t = (t + dt) % KONIEC;
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
