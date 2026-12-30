// Światło równoległe do osi, które przechodzi przez dwie cienkie soczewki. ``dane.widok``:
// "promien" (jeden promień i jego konstrukcja, odległości w jednostkach f) albo "wiazka" (zmiana szerokości wiązki, w cm).
const fizyka = {
  // Promień na wysokości h i o nachyleniu k: soczewka zmienia nachylenie o -h/f, także dla f < 0.
  zalamanie: (h, k, f) => k - h / f,
  // Promień równoległy na wysokości h, soczewki w odległości L: nachylenie za S1, wysokość na S2, nachylenie za S2.
  bieg(h, f1, f2, L) {
    const k1 = fizyka.zalamanie(h, 0, f1);
    const h2 = h + k1 * L;
    return { k1, h2, k2: fizyka.zalamanie(h2, k1, f2) };
  },
};

const FIOLET = "#7c3aed";
const NIEBIESKI = "#0369a1";
const indeks = (t) => `F<tspan dy="5" font-size="13">${t}</tspan>`;
const uchwyt = (id, pionowo) =>
  `<g id="${id}" class="chwyt"><circle r="26" fill="transparent"/><circle r="14" fill="#334155"/><path d="${pionowo ? "M0 -9V9M-4 -5l4 -4l4 4M-4 5l4 4l4 -4" : "M-9 0H9M-5 -4l-4 4l4 4M5 -4l4 4l-4 4"}" fill="none" stroke="#fff" stroke-width="2"/></g>`;

// Symbol soczewki jak w arkuszu: groty na zewnątrz (skupiająca) albo do środka (rozpraszająca).
function symbol(x, od, do_, f, kolor) {
  const g = f > 0 ? 14 : -14;
  const [a, b] = f > 0 ? [od, do_] : [od + 14, do_ - 14];
  return `<path d="M${x} ${od + 6}V${do_ - 6}" stroke="${kolor}" stroke-width="4"/><path d="M${x - 8} ${a + g}L${x} ${a}L${x + 8} ${a + g}ZM${x - 8} ${b - g}L${x} ${b}L${x + 8} ${b - g}Z" fill="${kolor}"/>`;
}

function promien(element, dane) {
  const [X1, OY, S, WYS] = [160, 160, 100, 320];
  const ZAKRES = { d: [1.1, 3.2], h: [0.2, 0.7] };
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="optyka" viewBox="0 0 640 ${WYS}" role="img" aria-label="Promień światła przechodzący przez dwie soczewki skupiające">
      <rect width="640" height="${WYS}" fill="#eef5fa"/>
      <path d="M0 ${OY}H640${[...Array(26).keys()].map((i) => `M${10 + i * 25} ${OY - 4}v8`).join("")}" stroke="#334155" stroke-width="1.5"/>
      ${symbol(X1, 26, WYS - 26, 1, FIOLET)}<text x="${X1}" y="20" text-anchor="middle" style="fill:${FIOLET}">S1</text>
      <g id="S2">${symbol(0, 26, WYS - 26, 1, NIEBIESKI)}<text y="20" text-anchor="middle" style="fill:${NIEBIESKI}">S2</text></g>
      <path id="plaszczyzna" stroke="#64748b" stroke-width="1.5" stroke-dasharray="3 5"/>
      <path id="pomocnicze" fill="none" stroke="#0ea5e9" stroke-width="2" stroke-dasharray="7 6"/>
      <g fill="none" stroke="#1d2733"><path id="bieg" stroke-width="3"/><path id="swiatlo" stroke-width="8" stroke-linecap="round" stroke-dasharray="0.1 44"/></g>
      <g fill="${FIOLET}"><circle cx="${X1 - S}" cy="${OY}" r="5"/><circle cx="${X1 + S}" cy="${OY}" r="5"/></g>
      <text x="${X1 - S}" y="${OY + 24}" text-anchor="middle" style="fill:${FIOLET}">${indeks("1L")}</text><text x="${X1 + S + 3}" y="${OY - 12}" style="fill:${FIOLET}">${indeks("1P")}</text>
      <g fill="${NIEBIESKI}"><circle id="F2L" cy="${OY}" r="5"/><circle id="F2P" cy="${OY}" r="5"/></g>
      <text id="opisF2L" text-anchor="end" style="fill:${NIEBIESKI}">${indeks("2L")}</text><text id="opisF2P" y="${OY - 12}" style="fill:${NIEBIESKI}">${indeks("2P")}</text>
      <circle id="punkt" r="6" fill="#fff" stroke="#1d2733" stroke-width="3"/>
      <text id="opisP" x="46">P</text>${uchwyt("raczka2", true)}${uchwyt("raczka", false)}
    </svg></div>
    <p class="podpis">Przesuwaj soczewkę S2 oraz promień P (uchwyt po lewej). Linie przerywane to promienie pomocnicze.</p>
    <button id="r1">Rysunek 1</button><button id="r2">Rysunek 2</button><button id="sposob"></button>
    <div class="suwaki">${suwak("d", "Odległość soczewek", ...ZAKRES.d, 0.05)}${suwak("h", "Wysokość promienia P", ...ZAKRES.h, 0.01)}</div>
    <ul class="wartosci"><li>Za S1 promień przechodzi przez ognisko ${"<i>F</i><sub>1P</sub>"}, bo przed nią był równoległy do osi</li><li id="kierunek"></li><li id="konstrukcja"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let d, h, sposob = 1, cel = null, droga = 0;

  function ustaw(nazwa, wartosc) {
    const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
    if (nazwa === "d") [d, cel] = [Math.round(w * 20) / 20, null];
    if (nazwa === "h") h = w;
    opisz();
  }
  function wroc() {
    ({ d, h } = dane);
    [sposob, cel] = [1, null];
    opisz();
  }
  function opisz() {
    [$("d").value, $("h").value] = [d, h];
    $("wd").innerHTML = `${liczba(d)} <i>f</i>\u2009`;
    $("wh").innerHTML = `${liczba(h)} <i>f</i>\u2009`;
    $("sposob").textContent = `Pokaż sposób ${3 - sposob}`;
    const { k1, h2, k2 } = fizyka.bieg(h, 1, 1, d);
    const X2 = X1 + d * S;
    const oy = (w) => OY - w * S;
    const daleko = (640 - X2) / S;
    const [f1, f2] = ["<i>F</i><sub>1P</sub>", "<i>F</i><sub>2L</sub>"];
    $("kierunek").innerHTML =
      Math.abs(k2) < 1e-6
        ? `${f1} i ${f2} są w tym samym punkcie, więc za S2 promień biegnie <b>równolegle</b> do osi`
        : `${f1} jest ${d < 2 ? "bliżej" : "dalej od"} soczewki S2 niż ${f2}, więc za S2 promień <b>${d < 2 ? "oddala się od osi" : "zbliża się do osi"}</b>`;

    const sciezka = `M0 ${oy(h)}H${X1}L${X2} ${oy(h2)}L640 ${oy(h2 + k2 * daleko)}`;
    $("bieg").setAttribute("d", sciezka);
    $("swiatlo").setAttribute("d", sciezka);
    let punkt;
    if (sposob === 1) {
      // Promienie z tego samego punktu na S1 schodzą się za S2 w jego obrazie.
      const y = d / (d - 1);
      const w = -h / (d - 1);
      punkt = [y, w];
      const start = `M${X1} ${oy(h)}`;
      $("pomocnicze").setAttribute("d", `${start}L640 ${oy(h - (h / d) * (d + daleko))}${start}H${X2}L640 ${oy(h - h * daleko)}${start}L${X2} ${oy(w)}H640`);
      $("plaszczyzna").setAttribute("d", "");
      $("konstrukcja").innerHTML = "Sposób 1: promienie z tego samego punktu na S1, których bieg przez S2 znamy, schodzą się w jednym punkcie. Promień P też musi przez niego przejść";
    } else {
      // Promienie równoległe do siebie schodzą się w płaszczyźnie ogniska.
      punkt = [1, k1];
      $("pomocnicze").setAttribute("d", `M${X1} ${oy(-k1 * d)}L640 ${oy(k1 * daleko)}`);
      $("plaszczyzna").setAttribute("d", `M${X2 + S} 30V${WYS - 30}`);
      $("konstrukcja").innerHTML = "Sposób 2: promień pomocniczy biegnie przez środek S2 równolegle do promienia P. Oba schodzą się w płaszczyźnie ogniska <i>F</i><sub>2P</sub>";
    }
    $("punkt").setAttribute("cx", X2 + punkt[0] * S);
    $("punkt").setAttribute("cy", oy(punkt[1]));
    $("S2").setAttribute("transform", `translate(${X2} 0)`);
    $("F2L").setAttribute("cx", X2 - S);
    $("F2P").setAttribute("cx", X2 + S);
    $("opisF2L").setAttribute("x", X2 - S - 3);
    $("opisF2L").setAttribute("y", OY + 24 + Math.max(0, d - 2) * 50);
    $("opisF2P").setAttribute("x", X2 + S + 3);
    $("raczka").setAttribute("transform", `translate(${X2} ${WYS - 24})`);
    $("raczka2").setAttribute("transform", `translate(24 ${oy(h)})`);
    $("opisP").setAttribute("y", oy(h) - 9);
  }

  chwytanie($("scena"), $("raczka"), (q) => ustaw("d", (q.x - X1) / S));
  chwytanie($("scena"), $("raczka2"), (q) => ustaw("h", (OY - q.y) / S));
  const stan = sterowanie(element, ["d", "h"], ustaw, wroc);
  $("r1").addEventListener("click", () => (cel = dane.d));
  $("r2").addEventListener("click", () => (cel = dane.d2));
  $("sposob").addEventListener("click", () => {
    sposob = 3 - sposob;
    opisz();
  });
  wroc();
  petla((dt) => {
    if (!stan.stoi) droga += 90 * dt;
    $("swiatlo").setAttribute("stroke-dashoffset", -droga);
    if (cel === null) return;
    const krok = stan.stoi ? Infinity : 0.9 * dt;
    d = Math.abs(cel - d) <= krok ? cel : d + Math.sign(cel - d) * krok;
    if (d === cel) cel = null;
    opisz();
  });
}

function wiazka(element, dane) {
  const rozprasza = dane.f1 < 0;
  const [X1, OY, S, WYS] = [rozprasza ? 220 : 110, 134, 6, 330];
  const [OD, DO] = [24, 2 * OY - 24];
  const [N1, N2] = rozprasza ? ["R", "S"] : ["S1", "S2"]; // nazwy soczewek i indeksy ognisk
  const [I1, I2] = rozprasza ? ["R", "S"] : ["1", "2"];
  const ZAKRES = { L: rozprasza ? [5, 60] : [20, 80], f1: [10, 30], f2: [20, 60], d1: [1, 4] };
  const PX = rozprasza ? 30 : 11; // połowa szerokości wiązki: piksele na jednostkę (w 9.2 szerokość nie jest podana)
  const f1Html = `<i>f</i><sub>${I1}</sub>`;
  const f2Html = `<i>f</i><sub>${I2}</sub>`;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="optyka" viewBox="0 0 640 ${WYS}" role="img" aria-label="Wiązka światła przechodząca przez dwie soczewki">
      <rect width="640" height="${WYS}" fill="#eef5fa"/><path id="wiazka" fill="#c4b5fd" opacity="0.45"/>
      <path d="M0 ${OY}H640${[...Array(24).keys()].map((i) => `M${(X1 % 30) + i * 30} ${OY - 4}v8`).join("")}" stroke="#334155" stroke-width="1.5"/>
      ${symbol(X1, OD, DO, dane.f1, FIOLET)}<text x="${X1}" y="18" text-anchor="middle" style="fill:${FIOLET}">${N1}</text>
      <g id="S2">${symbol(0, OD, DO, 1, NIEBIESKI)}<text y="18" text-anchor="middle" style="fill:${NIEBIESKI}">${N2}</text></g>
      <g fill="none" stroke="${FIOLET}"><path id="przedluzenia" stroke-width="2" stroke-dasharray="7 6"/><path id="brzegi" stroke-width="2.5"/><path id="swiatlo" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 44"/></g>
      <circle id="F1" cy="${OY}" r="6" fill="${FIOLET}"/><circle id="F2" cy="${OY}" r="6" fill="${NIEBIESKI}"/>
      <text id="opisF1" y="${OY + 26}" text-anchor="middle"></text><text id="opisF2" y="${OY - 14}" text-anchor="middle" style="fill:${NIEBIESKI}"></text>
      <g fill="none" stroke-width="2"><path id="miara1" stroke="${FIOLET}"/><path id="miara2" stroke="${NIEBIESKI}"/><path id="miaraD" stroke="#1d2733"/></g>
      <text id="opisM1" y="${WYS - 38}" text-anchor="middle" style="fill:${FIOLET}"></text><text id="opisM2" y="${WYS - 10}" text-anchor="middle" style="fill:${NIEBIESKI}"></text>
      <text x="22" y="${OY - 8}">d₁</text><text id="opisD2" x="618" y="${OY - 8}" text-anchor="end">d₂</text>
      ${uchwyt("raczka", false)}
    </svg></div>
    <p class="podpis">Przesuwaj soczewkę ${N2} i patrz na ogniska. Podziałka na osi: co 5 cm.</p>
    <button id="naloz">Nałóż ogniska na siebie</button>
    <div class="suwaki">${suwak("L", `Odległość ${N1}–${N2}`, ...ZAKRES.L, 0.5)}${suwak("f1", `Ogniskowa ${f1Html}`, ...ZAKRES.f1, 1)}${suwak("f2", `Ogniskowa ${f2Html}`, ...ZAKRES.f2, 1)}${rozprasza ? "" : suwak("d1", "Szerokość <i>d</i><sub>1</sub>", ...ZAKRES.d1, 0.05)}</div>
    <ul class="wartosci"><li id="ogniska"></li><li id="odleglosc"></li><li id="szerokosc"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let L, f1, f2, d1, cel = null, droga = 0; // f1 bez znaku, znak wynika z rodzaju soczewki

  const zgodne = () => (rozprasza ? f2 - f1 : f1 + f2);
  function ustaw(nazwa, wartosc) {
    const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
    if (nazwa === "L") L = Math.round(w * 2) / 2;
    if (nazwa === "f1") f1 = w;
    if (nazwa === "f2") f2 = w;
    if (nazwa === "d1") d1 = w;
    cel = null;
    opisz();
  }
  function wroc() {
    ({ L, f2, d1 } = dane);
    [f1, cel] = [Math.abs(dane.f1), null];
    opisz();
  }
  const pionowa = (x, w) => `M${x} ${OY - w}V${OY + w}M${x - 4} ${OY - w + 7}L${x} ${OY - w}L${x + 4} ${OY - w + 7}M${x - 4} ${OY + w - 7}L${x} ${OY + w}L${x + 4} ${OY + w - 7}`;
  const pozioma = (a, b, y) => `M${a} ${y - 5}v10M${b} ${y - 5}v10M${a} ${y}H${b}`;

  function opisz() {
    $("L").value = L;
    $("wL").textContent = liczba(L, 1) + " cm";
    [$("f1").value, $("f2").value] = [f1, f2];
    $("wf1").textContent = `${rozprasza ? "−" : ""}${liczba(f1, 0)} cm`;
    $("wf2").textContent = `${liczba(f2, 0)} cm`;
    if (!rozprasza) {
      $("d1").value = d1;
      $("wd1").textContent = liczba(d1) + " mm";
    }
    const pol = PX * (rozprasza ? 1 : d1);
    const { k1, h2, k2 } = fizyka.bieg(pol, rozprasza ? -f1 : f1, f2, L);
    const razem = Math.abs(L - zgodne()) < 0.01;
    const iloraz = Math.abs(h2 / pol);
    const X2 = X1 + L * S;
    const konce = h2 + (k2 * (640 - X2)) / S;

    $("ogniska").innerHTML = razem
      ? `Ogniska obu soczewek są w jednym punkcie <i>F</i>, więc wiązka za ${N2} jest <b>równoległa</b> do osi`
      : `Ogniska <i>F</i><sub>${I1}</sub> i <i>F</i><sub>${I2}</sub> się nie pokrywają, więc wiązka za ${N2} jest <b>${Math.abs(h2) < 1e-6 || h2 * k2 > 0 ? "rozbieżna" : "zbieżna"}</b>`;
    $("odleglosc").innerHTML = `Ogniska się pokryją, gdy odległość soczewek wyniesie ${rozprasza ? `${f2Html} − |${f1Html}| = ${liczba(f2, 0)} − ${liczba(f1, 0)}` : `${f1Html} + ${f2Html} = ${liczba(f1, 0)} + ${liczba(f2, 0)}`} = <b>${liczba(zgodne(), 0)} cm</b>`;
    $("szerokosc").innerHTML = razem
      ? rozprasza
        ? `Trójkąty o wierzchołku <i>F</i> są podobne, więc <i>d</i><sub>2</sub>/<i>d</i><sub>1</sub> = ${f2Html}/|${f1Html}| = <b>${liczba(iloraz)}</b>`
        : `Trójkąty po obu stronach <i>F</i> są podobne, więc <i>d</i><sub>2</sub> = <i>d</i><sub>1</sub>·${f2Html}/${f1Html} = ${liczba(d1)}·${liczba(f2, 0)}/${liczba(f1, 0)} = <b>${liczba(d1 * iloraz)} mm</b>`
      : `Na soczewce ${N2} wiązka ma szerokość <b>${rozprasza ? `${liczba(iloraz)}·<i>d</i><sub>1</sub>` : `${liczba(d1 * iloraz)} mm`}</b>, ale dalej się ona zmienia`;

    const brzeg = (z) => [`M0 ${OY - z * pol}H${X1}L${X2} ${OY - z * h2}L640 ${OY - z * konce}`, `M640 ${OY - z * konce}L${X2} ${OY - z * h2}L${X1} ${OY - z * pol}H0`];
    const [gorny, dolny] = [brzeg(1), brzeg(-1)];
    $("brzegi").setAttribute("d", gorny[0] + dolny[0]);
    $("swiatlo").setAttribute("d", gorny[0] + dolny[0]);
    $("wiazka").setAttribute("d", `${gorny[0]}L${dolny[1].slice(1)}Z`);
    const [xf1, xf2] = [X1 + (rozprasza ? -f1 : f1) * S, X2 - f2 * S];
    $("przedluzenia").setAttribute("d", rozprasza ? `M${X1} ${OY - pol}L${xf1} ${OY}L${X1} ${OY + pol}` : "");
    $("F1").setAttribute("cx", xf1);
    $("F2").setAttribute("cx", xf2);
    $("opisF1").innerHTML = razem ? "F" : indeks(I1);
    $("opisF1").setAttribute("style", `fill:${razem ? "#1d2733" : FIOLET}`);
    $("opisF1").setAttribute("x", xf1);
    $("opisF2").innerHTML = razem ? "" : indeks(I2);
    $("opisF2").setAttribute("x", xf2);
    $("S2").setAttribute("transform", `translate(${X2} 0)`);
    $("raczka").setAttribute("transform", `translate(${X2} ${DO + 2})`);
    $("miara1").setAttribute("d", pozioma(X1, xf1, WYS - 32));
    $("miara2").setAttribute("d", pozioma(xf2, X2, WYS - 4));
    $("opisM1").setAttribute("x", (X1 + xf1) / 2);
    $("opisM1").textContent = `${liczba(f1, 0)} cm`;
    $("opisM2").setAttribute("x", (X2 + xf2) / 2);
    $("opisM2").textContent = `${liczba(f2, 0)} cm`;
    const widacD2 = razem && X2 < 590;
    $("miaraD").setAttribute("d", pionowa(12, pol) + (widacD2 ? pionowa(628, Math.min(Math.abs(h2), OY - 4)) : ""));
    $("opisD2").textContent = widacD2 ? "d₂" : "";
  }

  chwytanie($("scena"), $("raczka"), (q) => ustaw("L", (q.x - X1) / S));
  const stan = sterowanie(element, ["L", "f1", "f2", ...(rozprasza ? [] : ["d1"])], ustaw, wroc);
  $("naloz").addEventListener("click", () => (cel = ogranicz(zgodne(), ...ZAKRES.L)));
  wroc();
  petla((dt) => {
    if (!stan.stoi) droga += 90 * dt;
    $("swiatlo").setAttribute("stroke-dashoffset", -droga);
    if (cel === null) return;
    const krok = stan.stoi ? Infinity : 14 * dt;
    L = Math.abs(cel - L) <= krok ? cel : L + Math.sign(cel - L) * krok;
    if (L === cel) cel = null;
    opisz();
  });
}

const ANIMACJA = { fizyka, start: (element, dane) => (dane.widok === "promien" ? promien : wiazka)(element, dane) };
