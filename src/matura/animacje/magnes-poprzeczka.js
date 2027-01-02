// Poprzeczka przesuwana po dwóch prętach w polu magnetycznym (czerwiec 2023, zadanie 5). Jednostki SI.
const fizyka = {
  napiecie: (B, d, v) => B * d * v,
  prad: (U, R) => U / R,
  opor: (R1, R2) => (R1 * R2) / (R1 + R2),
  moc: (B, d, v, R1, R2) => (B * d * v) ** 2 * (1 / R1 + 1 / R2),
  sila: (B, d, v, R) => (B * d) ** 2 * (v / R), // siła elektrodynamiczna działająca na poprzeczkę
  predkoscKoncowa: (F, B, d, R) => (F * R) / (B * d) ** 2,
  // Rozpędzanie stałą siłą: prędkość i droga po czasie t; ``tau`` to m·R/(B·d)².
  ruch: (t, vk, tau) => [vk * (1 - Math.exp(-t / tau)), vk * (t - tau * (1 - Math.exp(-t / tau)))],
};

function start(element, dane) {
  const { widok, d } = dane;
  const [rozped, zdania, kierunki, moc] = ["rozped", "zdania", "kierunki", "moc"].map((w) => w === widok);
  const [XL, XP, YG, YD] = [56, 584, 72, 232]; // oporniki i pręty
  const [OD, DO, KONIEC, MASA] = [130, 520, 8, 0.005];
  const R0 = fizyka.opor(dane.R1, dane.R2);
  const F0 = fizyka.sila(dane.B, d, dane.v, R0);
  const WYS = rozped ? 520 : 304;
  const suwaki = rozped ? { F: ["Siła <i>F</i>", 50, 150, 10], B: ["Indukcja pola", 0.15, 0.3, 0.01] }
    : { v: [moc ? "Prędkość <i>v</i>" : "Prędkość poprzeczki", kierunki ? -2 : zdania ? 0 : 0.5, 2, 0.1], B: ["Indukcja pola", zdania ? 0 : 0.1, 0.3, 0.01], ...(moc ? { R1: [`Opór ${dol("R", "1")}`, 2, 10, 1], R2: [`Opór ${dol("R", "2")}`, 2, 10, 1] } : {}) };
  const nazwy = Object.keys(suwaki);
  const w = rozped ? uklad({ x: 70, y: 480, szer: 530, wys: 130, xmax: KONIEC, ymax: 4 }) : null;
  const [R1, R2, I1, I2, P1, P2] = [dol("R", "1"), dol("R", "2"), dol("I", "1"), dol("I", "2"), dol("P", "1"), dol("P", "2")];
  const opornik = (x, n, xt) => `<rect x="${x - 13}" y="${(YG + YD) / 2 - 42}" width="26" height="84" fill="#f1f4f8" stroke="#1d2733" stroke-width="2"/><text x="${xt}" y="${YD - 22}" text-anchor="middle" font-style="italic">${ind("R", n)}</text>`;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Poprzeczka przesuwana po prętach w polu magnetycznym">
      <rect width="640" height="${WYS}" fill="#fff"/>
      ${pole([20, 140, 260, 380, 500, 620], [26, 112, 192, 278])}
      <path d="M${XL} ${YG}V${YD}M${XP} ${YG}V${YD}M${XL} ${YG}h40M${XL} ${YD}h40M${XP} ${YG}h-40M${XP} ${YD}h-40" stroke="#1d2733" stroke-width="2.5" fill="none"/>
      <path d="M90 ${YG}H550M90 ${YD}H550" stroke="#b9c3cf" stroke-width="9"/>
      ${opornik(XL, "1", XL + 36)}${opornik(XP, "2", XP - 36)}
      <g id="poprzeczka"><rect x="-6" y="${YG - 26}" width="12" height="${YD - YG + 52}" fill="#c98b5e" stroke="#1d2733" stroke-width="2"/>
        ${zdania ? `<circle id="gora" cy="${YG - 20}" fill="#d64f42" fill-opacity="0.75"/><circle id="dol" cy="${YD + 20}" fill="#2f6fd0" fill-opacity="0.75"/>` : ""}</g>
      <g id="ladunki" fill="${PRAD}" stroke="#fff" stroke-width="1"></g>
      ${kierunki ? wektor("i1", PRAD) + wektor("i2", PRAD) + wektor("i0", PRAD, "I") : ""}
      ${wektor("rv", SILY.v, "v")}${rozped ? wektor("rF", SILY.s, "F") + wektor("rE", SILY.w, ind("F", "e")) : ""}
      ${rozped ? `${w.osie([2, 4, 6].map((c) => [c, c]), [1, 2, 3].map((c) => [c, c]), `<tspan font-style="italic">t</tspan>, s`, `<tspan font-style="italic">v</tspan>, m/s`)}
      <path id="granica" stroke="#475569" stroke-width="2" stroke-dasharray="7 5"/><path id="krzywa" fill="none" stroke="${SILY.v}" stroke-width="3.5"/><circle id="punkt" r="8" fill="${SILY.v}" stroke="#fff" stroke-width="2"/>` : ""}
    </svg></div>
    ${kierunki ? '<button id="za">Pole za płaszczyznę</button><button id="przed">Pole przed płaszczyznę</button>' : ""}
    ${legendaBarw(rozped ? [[SILY.s, "siła <i>F</i>"], [SILY.w, `siła elektrodynamiczna ${dol("F", "e")}`], [SILY.v, "prędkość <i>v</i>"]] : zdania ? [["#d64f42", "ładunki jednego znaku"], ["#2f6fd0", "ładunki przeciwnego znaku"]] : [[PRAD, "prąd <i>I</i>"], [SILY.v, "prędkość <i>v</i>"]])}
    <p class="podpis">${rozped ? "Masę poprzeczki (5 g) przyjęliśmy sami. Od niej zależy tylko, jak długo trwa rozpędzanie. Siła 100% to siła z zadania. Przesunięcie na rysunku jest pomniejszone."
      : zdania ? "Wielkość kropek na końcach poprzeczki pokazuje ilość zgromadzonego ładunku. Nie piszemy, gdzie jest plus, bo zwrot prądu to następne polecenie. Wartości 100% odpowiadają danym z zadania."
      : kierunki ? "Pomarańczowe kropki płyną w umownym kierunku prądu, czyli tak jak ładunki dodatnie. Elektrony poruszają się w przeciwną stronę. Ruch jest zwolniony."
      : "Pomarańczowe kropki pokazują prąd. Im większe natężenie, tym szybciej płyną. Ruch jest zwolniony."}</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${rozped ? slupki([["s1", "Siła <i>F</i>"], ["s2", `Siła ${dol("F", "e")}`]]) : zdania ? slupki([["s1", "Ładunek"], ["s2", `Prąd ${I1}`], ["s3", `Prąd ${I2}`]]) : moc ? slupki([["s1", `Moc ${P1}`], ["s2", `Moc ${P2}`], ["s3", "Razem"]]) : ""}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, t, x, faza, zwrot;
  const [vk, tau] = [() => fizyka.predkoscKoncowa((F0 * s.F) / 100, s.B, d, R0), () => (MASA * R0) / (s.B * d) ** 2];
  const U = () => zwrot * fizyka.napiecie(s.B, d, s.v); // dodatnie: prąd płynie w poprzeczce w górę rysunku
  function odnow() {
    opisz();
    sklejMagnes(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    if (rozped) t = 0;
    odnow();
  }
  function wroc() {
    s = { F: 100, B: dane.B, v: dane.v, R1: dane.R1, R2: dane.R2 };
    [t, x, faza, zwrot] = [0, 270, [0, 0], 1];
    odnow();
  }
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    $("wB").textContent = `${liczba(s.B)} T`;
    ustawPole(element, zwrot < 0);
    if (rozped) {
      $("wF").textContent = `${s.F}%`;
      $("granica").setAttribute("d", `M${w.X(0)} ${w.Y(vk())}H${w.X(KONIEC)}`);
      $("krzywa").setAttribute("d", "M" + Array.from({ length: 121 }, (_, i) => (i / 120) * KONIEC).map((c) => `${w.X(c).toFixed(1)} ${w.Y(fizyka.ruch(c, vk(), tau())[0]).toFixed(1)}`).join("L"));
      $("li1").innerHTML = `Poprzeczka porusza się w polu magnetycznym, więc powstaje w niej napięcie i płynie prąd. Na poprzeczkę z prądem działa <b>siła elektrodynamiczna</b> zwrócona przeciwnie do siły <i>F</i>`;
      $("li2").innerHTML = `Im szybciej jedzie poprzeczka, tym większy prąd i większa siła ${dol("F", "e")}. W końcu <b>obie siły się równoważą</b>. Siła wypadkowa jest równa zero, więc prędkość jest stała`;
      $("li3").innerHTML = `Prędkość końcowa: <b>${liczba(vk(), 1)} m/s</b>. Większa siła <i>F</i> ją zwiększa, a silniejsze pole zmniejsza`;
      return;
    }
    const u = Math.abs(U());
    $("wv").textContent = `${liczba(s.v, 1)} m/s`;
    if (zdania) {
      const wzgl = u / fizyka.napiecie(dane.B, d, dane.v);
      const [i1, i2] = [(wzgl * R0) / dane.R1, (wzgl * R0) / dane.R2];
      for (const id of ["gora", "dol"]) $(id).setAttribute("r", 15 * Math.sqrt(wzgl / 2));
      slupek(element, "s1", [[wzgl, "#8b5cf6"]], 2, `${Math.round(100 * wzgl)}%`);
      slupek(element, "s2", [[i1, PRAD]], 1.4, `${Math.round(100 * wzgl)}%`);
      slupek(element, "s3", [[i2, PRAD]], 1.4, `${Math.round(100 * wzgl)}%`);
      $("li0").innerHTML = u === 0 ? `Bez ruchu albo bez pola nie ma napięcia: <b>prąd nie płynie</b> i ładunki się nie rozdzielają` : `Ładunek na końcach i oba prądy mają <b>${Math.round(100 * wzgl)}%</b> wartości z zadania`;
      $("li1").innerHTML = `Na ładunki poruszające się razem z poprzeczką działa siła Lorentza skierowana wzdłuż poprzeczki. Elektrony gromadzą się na jednym końcu, a na drugim ich brakuje. Zdanie 1. jest <b>prawdziwe</b>`;
      $("li2").innerHTML = `Napięcie <i>U</i> = <i>Bdv</i>, a natężenia to ${I1} = <i>U</i>/${R1} i ${I2} = <i>U</i>/${R2}. Oba zależą od indukcji <i>B</i>. Zdanie 2. jest <b>prawdziwe</b>`;
      $("li3").innerHTML = `Oba zależą też od prędkości <i>v</i>. Zdanie 3. jest <b>prawdziwe</b>`;
    } else if (kierunki) {
      $("za").setAttribute("aria-pressed", zwrot > 0);
      $("przed").setAttribute("aria-pressed", zwrot < 0);
      const gora = U() > 0;
      $("li0").innerHTML = u === 0 ? "Poprzeczka stoi, więc prąd nie płynie" : `Przez poprzeczkę prąd płynie <b>${gora ? "w górę" : "w dół"}</b> rysunku, a przez oba oporniki <b>${gora ? "w dół" : "w górę"}</b>`;
      $("li1").innerHTML = `Siła Lorentza działa na ładunek dodatni w poprzeczce. Jej zwrot wynika z reguły lewej dłoni: pole wchodzi w dłoń, palce pokazują prędkość <i>v</i>, a kciuk pokazuje siłę`;
      $("li2").innerHTML = `Poprzeczka jest źródłem napięcia dla dwóch oporników połączonych równolegle. Prąd rozdziela się na jej końcu, płynie przez oba oporniki i wraca drugim prętem`;
      $("li3").innerHTML = `Odwrócenie prędkości albo pola odwraca wszystkie prądy. Odwrócenie obu naraz niczego nie zmienia`;
    } else {
      $("wR1").textContent = `${s.R1} Ω`;
      $("wR2").textContent = `${s.R2} Ω`;
      const [p1, p2] = [(1000 * u * u) / s.R1, (1000 * u * u) / s.R2];
      const I = u / fizyka.opor(s.R1, s.R2);
      slupek(element, "s1", [[p1, PRAD]], 58, `${liczba(p1, 1)} mW`);
      slupek(element, "s2", [[p2, "#8b5cf6"]], 58, `${liczba(p2, 1)} mW`);
      slupek(element, "s3", [[p1, PRAD], [p2, "#8b5cf6"]], 58, `${liczba(p1 + p2, 1)} mW`);
      $("li0").innerHTML = `Napięcie między prętami: <i>U</i> = <i>Bdv</i> = ${liczba(s.B)} T · ${liczba(d, 1)} m · ${liczba(s.v, 1)} m/s = <b>${krotko(u, 4)} V</b>. Jest takie samo na obu opornikach`;
      $("li1").innerHTML = `${P1} = <i>U</i><sup>2</sup>/${R1} = ${liczba(p1, 1)} mW, ${P2} = <i>U</i><sup>2</sup>/${R2} = ${liczba(p2, 1)} mW`;
      $("li2").innerHTML = `Moc w całym obwodzie: <i>P</i> = ${P1} + ${P2} = <b>${liczba(p1 + p2, 1)} mW</b> = ${liczba((p1 + p2) / 1000, 4)} W`;
      $("li3").innerHTML = `Sprawdzenie: siła <i>F</i> = <i>BId</i> ma wartość ${liczba(1000 * s.B * I * d, 1)} mN, a jej moc <i>Fv</i> = ${liczba(1000 * s.B * I * d * s.v, 1)} mW. Cała praca siły zamienia się w ciepło`;
    }
  }
  // Punkt obwodu w odległości c od góry opornika: w dół opornikiem, dolnym prętem, poprzeczką w górę i górnym prętem.
  function naObwodzie(c, xr, strona) {
    const [h, b] = [YD - YG, Math.abs(x - xr)];
    const k = Math.sign(x - xr);
    if (c < h) return [xr, YG + c];
    if (c < h + b) return [xr + k * (c - h), YD];
    if (c < 2 * h + b) return [x + strona * 3, YD - (c - h - b)];
    return [x - k * (c - 2 * h - b), YG];
  }
  function rysuj() {
    const SR = (YG + YD) / 2;
    if (rozped) {
      const c = Math.min(t, KONIEC);
      const [v, droga] = fizyka.ruch(c, vk(), tau());
      x = OD + 18 * droga;
      const e = v / vk();
      rysujWektor(element, "rv", x + 8, SR - 44, 24 * v, 0);
      rysujWektor(element, "rF", x + 6, SR + 8, 0.7 * s.F, 0);
      rysujWektor(element, "rE", x - 6, SR + 8, -0.7 * s.F * e, 0);
      $("punkt").setAttribute("cx", w.X(c));
      $("punkt").setAttribute("cy", w.Y(v));
      slupek(element, "s1", [[s.F, SILY.s]], 150, `${s.F}%`);
      slupek(element, "s2", [[s.F * e, SILY.w]], 150, `${Math.round(s.F * e)}%`);
      $("li0").innerHTML = `Po ${liczba(c, 1)}\u00a0s prędkość jest równa <b>${liczba(v)}\u00a0m/s</b>, a siła elektrodynamiczna ma ${Math.round(100 * e)}% wartości siły <i>F</i>`;
    } else {
      rysujWektor(element, "rv", x + (s.v < 0 ? -8 : 8), SR - 50, 30 * s.v, 0);
      if (!zdania) {
        $("ladunki").innerHTML = [[XL, 0, -1], [XP, 1, 1]].map(([xr, i, strona]) => {
          const L = 2 * (YD - YG + Math.abs(x - xr));
          const n = Math.floor(L / 44);
          return Array.from({ length: n }, (_, j) => naObwodzie((((faza[i] + (j * L) / n) % L) + L) % L, xr, strona)).map(([a, b]) => `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="5"/>`).join("");
        }).join("");
      }
      if (kierunki) {
        const k = Math.sign(U());
        const dl = (i) => (k ? k * (26 + 300 * i) : 0);
        const [a, b] = [Math.abs(U()) / s.R1, Math.abs(U()) / s.R2];
        rysujWektor(element, "i1", XL - 26, SR - dl(a) / 2, 0, dl(a));
        rysujWektor(element, "i2", XP + 26, SR - dl(b) / 2, 0, dl(b));
        rysujWektor(element, "i0", x - 24, SR + dl(a + b) / 2, 0, -dl(a + b));
        $("ni0").setAttribute("x", x - 42);
        $("ni0").setAttribute("y", SR + 6);
      }
    }
    $("poprzeczka").setAttribute("transform", `translate(${x} 0)`);
  }
  if (kierunki) for (const [id, z] of [["za", 1], ["przed", -1]]) $(id).addEventListener("click", () => { zwrot = z; odnow(); });
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    if (rozped) t = t > KONIEC + 1.5 ? 0 : t + dt;
    else {
      x += 45 * s.v * dt;
      if (x > DO) x = OD;
      if (x < OD) x = DO;
      faza = faza.map((f, i) => f + (1600 * U() * dt) / (i ? s.R2 : s.R1));
    }
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
