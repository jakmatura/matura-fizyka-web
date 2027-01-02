// Wyznaczanie g z drgań ciężarka na sprężynie (czerwiec 2023, zadanie 4). Wydłużenie w cm, czas w s, masa w g, k w N/m.
const fizyka = {
  okres: (m, k) => 2 * Math.PI * Math.sqrt(m / 1000 / k),
  wydluzenie: (m, k, g) => (100 * (m / 1000) * g) / k,
  przyspieszenie: (x, T) => ((2 * Math.PI) / T) ** 2 * (x / 100),
  liczbaDrgan: (t, T) => t / T,
  pelne: (t, T) => Math.floor(t / T + 1e-6),
};

function start(element, dane) {
  const liczenie = dane.widok === "liczba";
  const [YG, S, L0, B] = [liczenie ? 20 : 44, 9, 8, 34]; // sufit, piksele na cm, długość swobodna sprężyny w cm, bok ciężarka
  const MIEJSCA = { ziemia: ["Ziemia", 9.82], mars: ["Mars", 3.7], ksiezyc: ["Księżyc", 1.6] };
  const WYS = liczenie ? 400 : 345;
  const suwaki = liczenie ? { tn: ["Zmierzony czas", 1, 16, 0.1], T: ["Okres drgań", 0.4, 0.7, 0.02] } : { m: ["Masa ciężarka", 50, 150, 10], k: ["Współczynnik sprężystości", 10, 20, 0.2] };
  const nazwy = Object.keys(suwaki);
  const [PX, PS, PY, PH] = [40, 35, 326, 30]; // pasek czasu: początek, piksele na sekundę, środek, amplituda
  const [D1, D2, D3, TX, TS] = [84, 240, 410, 446, 115]; // trzy sprężyny, początek śladu i piksele na sekundę
  const klocek = (id) => `<g id="${id}"><rect x="${-B / 2}" width="${B}" height="${B}" rx="4" fill="#dbe3ee" stroke="#1d2733" stroke-width="2"/></g>`;
  const tn = dol("t", "n");
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="${liczenie ? "Ciężarek drgający na sprężynie, stoper i licznik drgań" : "Sprężyna swobodna, z wiszącym i z drgającym ciężarkiem"}">
      <rect width="640" height="${WYS}" fill="#fff"/>
      ${liczenie ? `<path d="M90 ${YG}h120" stroke="#1d2733" stroke-width="5"/><path id="spr" fill="none" stroke="#64748b" stroke-width="2.5"/>${klocek("kl")}
      <rect x="406" y="18" width="28" height="16" rx="3" fill="#475569"/><circle cx="420" cy="112" r="78" fill="#f8fafc" stroke="#475569" stroke-width="7"/>
      <text id="stoper" x="420" y="110" text-anchor="middle" style="font-size:34px"></text><text x="420" y="138" text-anchor="middle">sekundy</text>
      <text x="420" y="232" text-anchor="middle">pełne drgania: <tspan id="licznik" style="font-size:34px;font-weight:700"></tspan></text>
      <path d="M${PX} ${PY + PH + 12}h${16 * PS + 8}" stroke="#1d2733" stroke-width="2.5"/><path id="kreski" stroke="#1d2733" stroke-width="2"/>
      ${[0, 4, 8, 12, 16].map((c) => `<text x="${PX + c * PS}" y="${PY + PH + 38}" text-anchor="middle">${c}${c === 16 ? " s" : ""}</text>`).join("")}
      <path id="slad0" fill="none" stroke="#cbd5e1" stroke-width="2.5"/><path id="slad" fill="none" stroke="${SILY.v}" stroke-width="3"/><path id="koniec" stroke="${SILY.s}" stroke-width="3" stroke-dasharray="6 4"/>`
      : `${[[D1, "swobodna"], [D2, "ciężarek wisi"], [D3, "ciężarek drga"]].map(([x, o]) => `<path d="M${x - 45} ${YG}h90" stroke="#1d2733" stroke-width="5"/><text x="${x}" y="28" text-anchor="middle">${o}</text>`).join("")}
      <path d="${zwoje(YG, YG + L0 * S, D1)}" fill="none" stroke="#64748b" stroke-width="2.5"/>
      <path d="M${D1 - 20} ${YG + L0 * S}H${D2 - 20}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>
      <path id="miarka" stroke="#1d2733" stroke-width="2.5"/><text id="nx" x="${D1 - 4}" y="${YG + L0 * S + 32}" text-anchor="middle"></text>
      <path id="spr2" fill="none" stroke="#64748b" stroke-width="2.5"/>${klocek("kl2")}<path id="spr" fill="none" stroke="#64748b" stroke-width="2.5"/>${klocek("kl")}
      ${wektor("wFs", SILY.s, ind("F", "s"))}${wektor("wFg", SILY.g, ind("F", "g"))}
      <path id="slad" fill="none" stroke="${SILY.v}" stroke-width="3"/><path id="okres" stroke="#1d2733" stroke-width="2.5"/><text id="nT" text-anchor="middle"></text>`}
    </svg></div>
    ${liczenie ? "" : Object.entries(MIEJSCA).map(([id, [o]]) => `<button id="${id}">${o}</button>`).join("")}
    <p class="podpis">${liczenie ? "Ruch i stoper biegną w prawdziwym tempie. Każda kreska na osi kończy jedno pełne drganie. Inny okres oznacza inny ciężarek albo inną sprężynę. Amplitudę drgań przyjęliśmy sami." : "Niebieska linia to ślad drgań, a odległość między jej sąsiednimi dolnymi punktami to okres. Masę 100 g i współczynnik 12,6 N/m dobraliśmy sami tak, żeby wyszły wyniki z zadania. Liczby są zaokrąglone."}</p>
    ${liczenie ? "" : legendaBarw([[SILY.s, `siła sprężystości ${dol("F", "s")} = <i>kx</i>`], [SILY.g, `siła grawitacji ${dol("F", "g")} = <i>mg</i>`]])}
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, t, T, x, A;
  // Ciężarek rusza z najniższego położenia; wynik to położenie końca sprężyny.
  const dol_ = (czas) => YG + (L0 + x + A * Math.cos((2 * Math.PI * czas) / T)) * S;
  function odnow() {
    T = liczenie ? s.T : fizyka.okres(s.m, s.k);
    x = liczenie ? 981 * (T / (2 * Math.PI)) ** 2 : fizyka.wydluzenie(s.m, s.k, s.g);
    A = Math.min(liczenie ? 3 : 2.5, x);
    opisz();
    sklejJednostki(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    if (liczenie) t = 0;
    odnow();
  }
  function wroc() {
    s = { tn: dane.tn, T: dane.T, m: dane.m, k: dane.k, g: MIEJSCA.ziemia[1] };
    t = 0;
    odnow();
  }
  const slad = (do_) => "M" + Array.from({ length: Math.ceil(do_ * 40) + 1 }, (_, i) => Math.min(i / 40, do_)).map((c) => `${(PX + c * PS).toFixed(1)} ${(PY + PH * Math.cos((2 * Math.PI * c) / T)).toFixed(1)}`).join("L");
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    if (liczenie) {
      $("wtn").textContent = `${liczba(s.tn, 1)} s`;
      $("wT").textContent = `${liczba(s.T)} s`;
      const [n, pelne] = [fizyka.liczbaDrgan(s.tn, s.T), fizyka.pelne(s.tn, s.T)];
      const caly = Math.abs(n - Math.round(n)) < 1e-6;
      $("slad0").setAttribute("d", slad(s.tn));
      $("koniec").setAttribute("d", `M${PX + s.tn * PS} ${PY - PH - 8}V${PY + PH + 12}`);
      $("kreski").setAttribute("d", Array.from({ length: pelne + 1 }, (_, i) => `M${(PX + i * T * PS).toFixed(1)} ${PY + PH + 6}v12`).join(""));
      $("li1").innerHTML = `Okres to czas jednego pełnego drgania: <i>T</i> = ${tn}/<i>n</i>, więc <i>n</i> = ${tn}/<i>T</i>`;
      $("li2").innerHTML = `<i>n</i> = ${liczba(s.tn, 1)} s / ${liczba(s.T)} s = <b>${caly ? Math.round(n) : liczba(n, 1)}</b>${caly ? "" : `. To nie jest liczba całkowita: ostatnie drganie nie zdążyło się skończyć, pełnych drgań jest ${pelne}`}`;
      $("li3").innerHTML = pelne ? `Po co mierzyć wiele drgań? Jeśli uczeń spóźni się ze stoperem na przykład o 0,2 s, to błąd okresu będzie ${pelne > 1 ? `${pelne} razy mniejszy: ${liczba(0.2 / pelne, 3)} s` : "tak samo duży, bo zmierzył jedno drganie"}` : "";
      return;
    }
    $("wm").textContent = `${s.m} g`;
    $("wk").textContent = `${liczba(s.k, 1)} N/m`;
    for (const [id, [, g]] of Object.entries(MIEJSCA)) $(id).setAttribute("aria-pressed", g === s.g);
    const [y0, y1] = [YG + L0 * S, YG + (L0 + x) * S];
    $("miarka").setAttribute("d", wymiar(158, y0, 158, y1));
    $("nx").innerHTML = `<tspan font-style="italic">x</tspan> = ${liczba(x, 1)} cm`;
    $("spr2").setAttribute("d", zwoje(YG, y1, D2));
    $("kl2").setAttribute("transform", `translate(${D2} ${y1})`);
    const F = ((30 * s.m) / 1000) * s.g;
    rysujWektor(element, "wFs", D2, y1 + B / 2, 0, -Math.max(F, 4));
    rysujWektor(element, "wFg", D2, y1 + B / 2, 0, Math.max(F, 4));
    // Przy krótkich strzałkach podpisy stoją obok ciężarka, żeby na siebie nie wchodziły.
    for (const [id, dy] of [["nwFs", -Math.max(F, 26)], ["nwFg", Math.max(F, 26)]]) { $(id).setAttribute("x", D2 + 34); $(id).setAttribute("y", y1 + B / 2 + dy + 6); $(id).setAttribute("visibility", "visible"); }
    const g = fizyka.przyspieszenie(x, T);
    const ziemia = s.g === MIEJSCA.ziemia[1];
    $("li0").innerHTML = ziemia ? `Zmień masę albo sprężynę: wydłużenie i okres zmieniają się razem, a wynik <i>g</i> zostaje ten sam` : `Okres jest taki sam jak na Ziemi, bo nie zależy od <i>g</i>. Zmieniło się tylko wydłużenie, dlatego z pomiaru wychodzi inne <i>g</i>`;
    $("li1").innerHTML = `Ciężarek wisi nieruchomo, gdy <i>mg</i> = <i>kx</i>, więc <i>k</i>/<i>m</i> = <i>g</i>/<i>x</i>`;
    $("li2").innerHTML = `Dla drgań (2π/<i>T</i>)<sup>2</sup> = <i>k</i>/<i>m</i>, więc (2π/<i>T</i>)<sup>2</sup> = <i>g</i>/<i>x</i>. Masa i współczynnik <i>k</i> się upraszczają`;
    $("li3").innerHTML = `<i>g</i> = (2π/<i>T</i>)<sup>2</sup><i>x</i> = (2 · 3,142/${liczba(T)} s)<sup>2</sup> · ${liczba(x / 100, 3)} m ≈ <b>${liczba(g, 1)} m/s²</b>`;
  }
  function rysuj() {
    const c = liczenie ? Math.min(t, s.tn) : t;
    const y = dol_(c);
    const os = liczenie ? 150 : D3;
    $("spr").setAttribute("d", zwoje(YG, y, os));
    $("kl").setAttribute("transform", `translate(${os} ${y})`);
    if (liczenie) {
      $("stoper").textContent = liczba(c);
      $("licznik").textContent = fizyka.pelne(c, T);
      $("slad").setAttribute("d", slad(c));
      $("li0").innerHTML = t < s.tn ? `Stoper pokazuje ${liczba(c)}\u00a0s, pełnych drgań: <b>${fizyka.pelne(c, T)}</b>` : `Koniec pomiaru: w czasie ${liczba(s.tn, 1)}\u00a0s ciężarek wykonał pełnych drgań: <b>${fizyka.pelne(c, T)}</b>`;
      return;
    }
    const srodek = (czas) => dol_(czas) + B / 2;
    $("slad").setAttribute("d", "M" + Array.from({ length: 90 }, (_, i) => `${TX + 2 * i} ${srodek(t - (2 * i) / TS).toFixed(1)}`).join("L"));
    const pierwszy = TX + (t % T) * TS; // ostatnie przejście przez najniższe położenie
    const yT = YG + (L0 + x + A) * S + B / 2 + 16;
    $("okres").setAttribute("d", wymiar(pierwszy, yT, pierwszy + T * TS, yT));
    $("nT").innerHTML = `<tspan font-style="italic">T</tspan> = ${liczba(T)} s`;
    ustawTekst($("nT"), pierwszy + (T * TS) / 2, yT + 26);
  }
  if (!liczenie) for (const [id, [, g]] of Object.entries(MIEJSCA)) $(id).addEventListener("click", () => { s.g = g; odnow(); });
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    t += dt;
    if (liczenie && t > s.tn + 2.5) t = 0;
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
