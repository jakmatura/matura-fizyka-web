// Ciężarek na pionowej sprężynie i jego wykres prędkości (maj 2024, zadanie 3). Masa w g, czas w s, prędkość w m/s.
const fizyka = {
  omega: (T) => (2 * Math.PI) / T,
  predkosc: (t, v, T) => v * Math.sin((2 * Math.PI * t) / T),
  przyspieszenie: (t, v, T) => ((2 * Math.PI) / T) * v * Math.cos((2 * Math.PI * t) / T),
  // Wychylenie od położenia równowagi w metrach, dodatnie w górę; ciężarek rusza z najniższego położenia.
  wychylenie: (t, v, T) => ((-v * T) / (2 * Math.PI)) * Math.cos((2 * Math.PI * t) / T),
  wydluzenie: (T) => G * (T / (2 * Math.PI)) ** 2, // w położeniu równowagi
  // Siła sprężystości w niutonach na wysokości y nad położeniem równowagi.
  sprezystosc: (y, m, T) => (m / 1000) * (G - ((2 * Math.PI) / T) ** 2 * y),
};

function start(element, dane) {
  const { widok } = dane;
  const [zdania, sily, wynik] = ["zdania", "sily", "sila"].map((w) => w === widok);
  const [SX, YG, S, L0, B, N] = [140, 20, 1500, 0.05, 40, 40]; // oś sprężyny, sufit, piksele na metr, długość swobodna, bok ciężarka, piksele na niuton
  const [TMAX, WYS] = [0.8, 380];
  const w = wykresCzasu({ x: 290, y: 176, szer: 290, wys: 128, tmax: TMAX, max: 0.8, kt: 0.2, kw: 0.2, opis: `${ind("v", "y")}<tspan dy="-5">, m/s</tspan>` });
  const [Fs, Fg] = [dol("F", "s"), dol("F", "g")];
  const suwaki = zdania ? { t: ["Chwila", 0, TMAX, 0.01], v: ["Największa prędkość", 0.2, 0.8, 0.05] }
    : sily ? { p: ["Położenie ciężarka", -1, 1, 0.01], m: ["Masa ciężarka", 100, 180, 10] }
    : { v: ["Największa <i>v</i>", 0.2, 0.8, 0.05], T: ["Okres drgań", 0.3, 0.5, 0.01], m: ["Masa ciężarka", 50, 150, 10] };
  const nazwy = Object.keys(suwaki);
  const CHWILE = [0.1, 0.2, 0.3, 0.4, 0.5];
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Ciężarek drgający na pionowej sprężynie">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path d="M${SX - 50} ${YG}h100" stroke="#1d2733" stroke-width="5"/>
      <path d="M46 ${WYS - 8}V16" stroke="#94a3b8" stroke-width="2.5"/><path d="M40 20l6 -14l6 14Z" fill="#94a3b8"/><text x="62" y="22" font-style="italic">y</text>
      <path id="poziomy" stroke="#94a3b8" stroke-width="2.5"/><path id="rownowaga" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>
      <text id="nA" x="32" text-anchor="end" font-style="italic">A</text><text id="n0" x="32" text-anchor="end">0</text><text id="nmA" x="32" text-anchor="end">−<tspan font-style="italic">A</tspan></text>
      ${sily ? `<circle id="P" cx="46" r="5" fill="#1d2733"/><text id="nP" x="62" font-style="italic">P</text>` : ""}<path id="sprezyna" fill="none" stroke="#64748b" stroke-width="2.5"/>
      <g id="ciezarek" class="${sily ? "chwyt" : ""}"><rect x="-32" y="-12" width="64" height="${B + 24}" fill="transparent"/><rect x="${-B / 2}" width="${B}" height="${B}" rx="4" fill="#dbe3ee" stroke="#1d2733" stroke-width="2"/><circle cy="${B / 2}" r="4" fill="#1d2733"/></g>
      ${zdania ? wektor("wF", SILY.w, "F") + wektor("strzalkaV", SILY.v, "v") : `<g pointer-events="none">${wektor("wFs", SILY.s, ind("F", "s"))}${wektor("wFg", SILY.g, ind("F", "g"))}</g>`}
      ${sily ? `<text x="440" y="150" text-anchor="middle" style="font-size:48px;font-style:italic"><tspan fill="${SILY.s}">F</tspan><tspan dy="10" style="font-size:30px" fill="${SILY.s}">s</tspan><tspan id="znak" dy="-10" dx="18" style="font-style:normal"></tspan><tspan dx="18" fill="${SILY.g}">F</tspan><tspan dy="10" style="font-size:30px" fill="${SILY.g}">g</tspan></text>
      <text id="wypadkowa" x="440" y="205" text-anchor="middle"></text><text id="miejsce" x="440" y="235" text-anchor="middle"></text>`
      : `${w.osie}<path id="wykres" fill="none" stroke="${SILY.v}" stroke-width="3.5"/>
      ${zdania ? `<path id="styczna" stroke="${SILY.w}" stroke-width="4"/>` : `<path id="wymiary" fill="none" stroke="#1d2733" stroke-width="2"/><text id="nvm"></text><text id="nT" text-anchor="middle" font-style="italic">T</text>`}
      <circle id="punkt" r="8" fill="${SILY.v}" stroke="#fff" stroke-width="2"/>`}
    </svg></div>
    ${zdania ? `<button id="ruszaj">Odtwarzaj</button>` + CHWILE.map((t, i) => `<button id="c${i}">${liczba(t, 1)}\u00a0s</button>`).join("") : ""}
    ${legendaBarw(zdania ? [[SILY.v, "prędkość <i>v</i>"], [SILY.w, "siła wypadkowa i przyspieszenie"]] : [[SILY.s, `siła sprężystości ${Fs}`], [SILY.g, `siła grawitacji ${Fg}`]])}
    <p class="podpis">${zdania ? "Nachylenie zielonej stycznej do wykresu prędkości to przyspieszenie. Siła wypadkowa ma zawsze ten sam zwrot co przyspieszenie. Ruch jest zwolniony pięć razy." : sily ? "Przeciągnij ciężarek albo użyj suwaka. Długości strzałek są proporcjonalne do wartości sił. Cięższy ciężarek wisi niżej na tej samej sprężynie, więc punkt 0 się przesuwa. Ruch jest zwolniony pięć razy." : "Wykres, rozciągnięcie sprężyny i strzałki sił zmieniają się razem. Przy innym okresie albo innej masie sprężyna ma inną sztywność. Ruch jest zwolniony pięć razy."}</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${zdania ? slupki([["s1", "Prędkość"], ["s2", "Przyspieszenie"]]) : sily ? slupki([["s1", Fs], ["s2", Fg]]) : slupki([["s1", Fg], ["s2", `<i>ma</i><sub>max</sub>`], ["s3", `${Fs} na dole`]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  const vT = [`<i>v</i><sub>max</sub>`, `<i>a</i><sub>max</sub>`];
  let s, t, stan;
  // Przy zmianie masy w widoku sił sprężyna zostaje ta sama, więc okres rośnie jak pierwiastek z masy.
  const okres = () => (sily ? dane.T * Math.sqrt(s.m / dane.m) : s.T);
  const vmax = () => (sily ? (dane.v * dane.T) / okres() : s.v); // ta sama amplituda
  const amplituda = () => (vmax() * okres()) / (2 * Math.PI);
  const dno = (y) => YG + (L0 + fizyka.wydluzenie(okres()) - y) * S; // górna krawędź ciężarka
  const pauza = (stoi) => { if (stan.stoi !== stoi) $("stop").click(); };
  function odnow() {
    opisz();
    sklejJednostki(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    if (nazwa === "t") { t = s.t; pauza(true); }
    if (nazwa === "p") { t = (Math.acos(-s.p) / (2 * Math.PI)) * okres(); pauza(true); }
    if (nazwa === "m" && sily) t = (Math.acos(-s.p) / (2 * Math.PI)) * okres();
    if (nazwa === "T") t = 0;
    odnow();
  }
  function wroc() {
    s = { t: 0, v: dane.v, T: dane.T, m: dane.m, p: dane.p ?? 0 };
    t = sily ? (Math.acos(-s.p) / (2 * Math.PI)) * okres() : 0;
    pauza(sily);
    odnow();
  }
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    if ("v" in suwaki) $("wv").textContent = `${liczba(s.v)} m/s`;
    if ("T" in suwaki) $("wT").textContent = `${liczba(s.T)} s`;
    if ("m" in suwaki) $("wm").textContent = `${s.m} g`;
    const A = amplituda();
    const srodek = (y) => dno(y) + B / 2;
    $("poziomy").setAttribute("d", [A, 0, -A].map((y) => `M38 ${srodek(y)}h16`).join(""));
    $("rownowaga").setAttribute("d", `M54 ${srodek(0)}H${SX + 70}`);
    for (const [id, y] of [["nA", A], ["n0", 0], ["nmA", -A]]) {
      $(id).setAttribute("y", srodek(y) + 6);
      $(id).setAttribute("visibility", y && A * S < 24 ? "hidden" : "visible"); // przy małej amplitudzie nie ma na nie miejsca
    }
    if (sily) {
      $("P").setAttribute("cy", srodek(dane.p * A));
      $("nP").setAttribute("y", srodek(dane.p * A) + 6);
      $("li1").innerHTML = `Siła grawitacji jest stała i skierowana w dół. Siła sprężystości jest skierowana w górę i rośnie z wydłużeniem sprężyny`;
      $("li2").innerHTML = `W punkcie 0 obie siły się równoważą. Punkt <i>P</i> leży niżej, sprężyna jest tam dłuższa, więc <b>${Fs} > ${Fg}</b>`;
      $("li3").innerHTML = `Kierunek ruchu nie ma znaczenia: w punkcie <i>P</i> siły są takie same, gdy ciężarek jedzie w dół i gdy wraca w górę`;
      return;
    }
    $("wykres").setAttribute("d", w.krzywa((c) => fizyka.predkosc(c, s.v, s.T)));
    if (zdania) {
      $("li1").innerHTML = `W chwili 0,2 s prędkość jest równa zero, ale wykres jest tam najbardziej stromy. Ciężarek zawraca w najwyższym położeniu i siła wypadkowa jest największa. Zdanie 1. jest <b>fałszywe</b>`;
      $("li2").innerHTML = `W chwilach 0,1 s i 0,3 s prędkości mają przeciwne zwroty, ale równe wartości. Energia <i>mv</i><sup>2</sup>/2 jest więc taka sama. Zdanie 2. jest <b>prawdziwe</b>`;
      $("li3").innerHTML = `W chwili 0,4 s wykres jest najbardziej stromy, a w chwili 0,5 s styczna jest pozioma i przyspieszenie jest równe zero. Zdanie 3. jest <b>prawdziwe</b>`;
      return;
    }
    const [am, m] = [fizyka.omega(s.T) * s.v, s.m / 1000];
    const F = fizyka.sprezystosc(-A, s.m, s.T);
    $("wymiary").setAttribute("d", wymiar(w.X(s.T / 4), w.Y(0), w.X(s.T / 4), w.Y(s.v)) + wymiar(w.X(0), w.Y(-0.7), w.X(s.T), w.Y(-0.7)));
    $("nvm").innerHTML = `<tspan font-style="italic">v</tspan><tspan dy="5" style="font-size:72%">max</tspan>`;
    $("nvm").setAttribute("x", w.X(s.T / 4) + 9);
    $("nvm").setAttribute("y", w.Y(0) - 9);
    $("nT").setAttribute("x", w.X(s.T / 4));
    $("nT").setAttribute("y", w.Y(-0.7) - 8);
    slupek(element, "s1", [[m * G, SILY.g]], 4, `${liczba(m * G)} N`);
    slupek(element, "s2", [[m * am, SILY.w]], 4, `${liczba(m * am)} N`);
    slupek(element, "s3", [[m * G, SILY.g], [m * am, SILY.w]], 4, `${liczba(F)} N`);
    $("li1").innerHTML = `Z wykresu: ${vT[0]} = ${liczba(s.v)} m/s, <i>T</i> = ${liczba(s.T)} s. Największe przyspieszenie: ${vT[1]} = (2π/<i>T</i>)${vT[0]} = <b>${liczba(am)} m/s²</b>`;
    $("li2").innerHTML = `W najniższym położeniu przyspieszenie jest największe i zwrócone w górę, więc ${Fs} − ${Fg} = <i>m</i>${vT[1]}`;
    $("li3").innerHTML = `${Fs} = <i>m</i>(<i>g</i> + ${vT[1]}) = ${liczba(m)} · (9,81 + ${liczba(am)}) N ≈ <b>${liczba(F)} N</b>`;
  }
  function rysuj() {
    const [v, T] = [vmax(), okres()];
    const y = fizyka.wychylenie(t, v, T);
    const [gora, c] = [dno(y), dno(y) + B / 2];
    $("sprezyna").setAttribute("d", zwoje(YG, gora, SX));
    $("ciezarek").setAttribute("transform", `translate(${SX} ${gora})`);
    const [vt, at] = [fizyka.predkosc(t, v, T), fizyka.przyspieszenie(t, v, T)];
    const am = fizyka.omega(T) * v;
    if (zdania) {
      rysujWektor(element, "strzalkaV", SX + 34, c, 0, -100 * vt);
      rysujWektor(element, "wF", SX, c, 0, (-70 * s.v / 0.6) * (at / am));
      $("styczna").setAttribute("d", `M${w.X(t - 0.045)} ${w.Y(vt - 0.045 * at)}L${w.X(t + 0.045)} ${w.Y(vt + 0.045 * at)}`);
      $("t").value = t;
      $("wt").textContent = `${liczba(t)} s`;
      slupek(element, "s1", [[vt / v, SILY.v]], 1, procent(vt / v));
      slupek(element, "s2", [[at / am, SILY.w]], 1, procent(at / am));
      CHWILE.forEach((x, i) => $("c" + i).setAttribute("aria-pressed", stan.stoi && Math.abs(x - t) < 1e-6));
      $("ruszaj").setAttribute("aria-pressed", !stan.stoi);
      $("li0").innerHTML = `Chwila ${liczba(t)}\u00a0s: ${dol("v", "y")} = <b>${liczba(Math.abs(vt) < 5e-3 ? 0 : vt)}\u00a0m/s</b>, przyspieszenie ma ${procent(at / am)} największej wartości. ${Math.abs(at / am) < 0.02 ? "Siły się równoważą" : `Siła wypadkowa jest zwrócona w ${at > 0 ? "górę" : "dół"}`}`;
    } else {
      const [Fsp, Fgr] = [fizyka.sprezystosc(y, s.m, T), (s.m / 1000) * G];
      for (const [id, d] of [["wFs", -N * Fsp], ["wFg", N * Fgr]]) {
        rysujWektor(element, id, SX, c, 0, d);
        // Podpisy obok sprężyny i ciężarka, przy grotach.
        $("n" + id).setAttribute("x", SX + 36);
        $("n" + id).setAttribute("y", c + (Math.abs(d) < 26 ? 26 * Math.sign(d || -1) : d) + 6);
        $("n" + id).setAttribute("visibility", Fsp < 0 && id === "wFs" ? "hidden" : "visible");
      }
      if (sily) {
        const p = y / amplituda();
        s.p = +p.toFixed(4);
        $("p").value = p;
        $("wp").innerHTML = Math.abs(p) < 0.005 ? "0" : `${liczba(p)}\u00a0<i>A</i>`;
        slupek(element, "s1", [[Fsp, SILY.s]], 3);
        slupek(element, "s2", [[Fgr, SILY.g]], 3);
        const znak = Math.abs(p) < 0.005 ? "=" : p < 0 ? ">" : "<";
        $("znak").textContent = znak;
        $("wypadkowa").textContent = { "=": "siły się równoważą", ">": "siła wypadkowa w górę", "<": "siła wypadkowa w dół" }[znak];
        $("miejsce").textContent = { "=": "ciężarek w punkcie 0", ">": "ciężarek poniżej punktu 0", "<": "ciężarek powyżej punktu 0" }[znak];
        $("li0").innerHTML = `Teraz ${Fs} ${znak === "<" ? "&lt;" : znak} ${Fg}: sprężyna jest ${{ "=": "rozciągnięta tak samo jak w równowadze", ">": "rozciągnięta bardziej niż w równowadze", "<": "rozciągnięta mniej niż w równowadze" }[znak]}`;
      } else {
        $("li0").innerHTML = `Teraz ${dol("v", "y")} = ${liczba(Math.abs(vt) < 5e-3 ? 0 : vt)}\u00a0m/s, a sprężyna ${Fsp < 0 ? "jest ściśnięta i pcha ciężarek w dół" : "ciągnie ciężarek w górę"} siłą <b>${liczba(Math.abs(Fsp))}\u00a0N</b>`;
      }
    }
    if (!sily) {
      $("punkt").setAttribute("cx", w.X(t));
      $("punkt").setAttribute("cy", w.Y(vt));
    }
  }
  if (zdania) {
    CHWILE.forEach((x, i) => $("c" + i).addEventListener("click", () => ustaw("t", x)));
    $("ruszaj").addEventListener("click", () => pauza(false));
  }
  stan = sterowanie(element, nazwy, ustaw, wroc);
  $("stop").addEventListener("click", () => s && rysuj()); // odświeża zaznaczenie przycisków
  wroc();
  if (sily) chwytanie($("scena"), $("ciezarek"), (q) => ustaw("p", (dno(0) + B / 2 - q.y) / S / amplituda()));
  petla((dt) => {
    if (stan.stoi || !dt) return;
    t = (t + dt / 5) % caleOkresy(okres(), TMAX);
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
