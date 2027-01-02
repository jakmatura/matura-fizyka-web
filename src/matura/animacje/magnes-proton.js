// Proton na torze z pięciu półokręgów (maj 2023, zadanie 7). Promienie w częściach |AD|/4, prędkość w m/s, B w T.
const PROMIENIE = [3, 2.5, 2, 1.5, 1];
const fizyka = {
  predkosc: (B, r) => (LADUNEK * B * r) / M_PROTON,
  indukcja: (i, BAF) => (BAF * PROMIENIE[0]) / PROMIENIE[i], // ta sama prędkość, więc B·r jest stałe
  // Tor: kolejne półokręgi od punktu A (x = −3) dla prędkości k razy większej; strona = −1 to pole za płaszczyznę.
  tor(k, strona) {
    let x = -3;
    return PROMIENIE.map((R, i) => {
      const [r, s] = [k * R, strona * (i % 2 ? -1 : 1)];
      const luk = { r, s, x0: x, sx: x + s * r, gora: i % 2 ? -1 : 1 };
      x += 2 * s * r;
      return luk;
    });
  },
  // Punkt na półokręgu, kierunek prędkości i kierunek do środka dla kąta fi od początku półokręgu.
  punkt({ r, s, sx, gora }, fi) {
    const [c, z] = [Math.cos(fi), Math.sin(fi)];
    return { x: sx - s * r * c, y: gora * r * z, v: [s * z, gora * c], n: [s * c, -gora * z] };
  },
  // Ruch pod działaniem siły o stałej wartości, skierowanej pod kątem ``kat`` do prędkości: [x, y, kierunek, v] po czasie t.
  // Jednostki: promień okręgu i prędkość początkowa równe 1, więc przyspieszenie też jest równe 1.
  pchanie(kat, t, n = 200) {
    let [x, y, q, v] = [0, 0, Math.PI / 2, 1];
    const [st, no, dt] = [Math.cos(kat), Math.sin(kat), t / n];
    for (let i = 0; i < n; i++) {
      const vs = v + (st * dt) / 2;
      const qs = q - ((no / vs) * dt) / 2;
      x += vs * Math.cos(qs) * dt;
      y += vs * Math.sin(qs) * dt;
      v += st * dt;
      q -= (no / vs) * dt;
    }
    return [x, y, q, v];
  },
};

function start(element, dane) {
  const { widok } = dane;
  const [zdania, praca] = [widok === "zdania", widok === "praca"];
  const [J, SX, Y, NAZWY] = [45, 420, 156, ["AF", "FB", "BE", "EC", "CD"]];
  const [RP, XA, YA, TK] = [110, 50, 262, Math.PI / 2]; // widok pracy: promień, punkt początkowy, czas ruchu
  const WYS = 300;
  const suwaki = zdania ? { k: ["Prędkość protonu", 50, 100, 5] } : praca ? { kat: ["Kąt między siłą i prędkością", 60, 120, 5] } : { B: [`Indukcja ${dol("B", "AF")}`, 0.1, 0.4, 0.02], AD: ["Odległość |<i>AD</i>|", 0.4, 1.6, 0.1] };
  const nazwy = Object.keys(suwaki);
  const w = praca ? uklad({ x: 400, y: 240, szer: 200, wys: 170, xmax: TK, ymax: 2 }) : null;
  const px = (x) => SX + J * x;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Proton poruszający się w polu magnetycznym">
      <rect width="640" height="${WYS}" fill="#fff"/>
      ${pole(praca ? [30, 110, 190, 270] : [30, 110, 190, 270, 350, 430, 510, 590], [30, 110, 190, 270])}
      ${praca ? `<path id="okrag" d="M${XA} ${YA}A${RP} ${RP} 0 0 1 ${XA + RP} ${YA - RP}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>
      ${w.osie([], [[1, ind("v", "0")]], "czas", "prędkość")}<path id="krzywa" fill="none" stroke="${SILY.v}" stroke-width="3.5"/><circle id="punkt" r="7" fill="${SILY.v}" stroke="#fff" stroke-width="2"/>`
      : `<path d="M20 ${Y}H618" stroke="#1d2733" stroke-width="2.5"/><path d="M614 ${Y - 6}l14 6l-14 6Z" fill="#1d2733"/><text x="626" y="${Y + 26}" text-anchor="end" font-style="italic">x</text>`}
      <path id="tor" fill="none" stroke="#475569" stroke-width="2.5"/>
      ${praca ? "" : [["A", -3], ["B", -2], ["C", -1], ["S", 0], ["D", 1], ["E", 2], ["F", 3]].map(([n, x]) => `<circle cx="${px(x)}" cy="${Y}" r="3" fill="#1d2733"/><text x="${px(x) - 11}" y="${Y + 21}" text-anchor="middle" font-style="italic">${n}</text>`).join("") + `<path d="M${px(1)} ${Y - 14}v28" stroke="#1d2733" stroke-width="7"/>`}
      ${wektor("rF", SILY.s, praca ? "F" : "")}${wektor("rv", SILY.v, praca ? "v" : "")}
      <circle id="proton" r="9" fill="#d64f42" stroke="#fff" stroke-width="2"/>
    </svg></div>
    ${zdania ? '<button id="przed">Pole przed płaszczyznę</button><button id="za">Pole za płaszczyznę</button>' : ""}
    ${legendaBarw([[SILY.v, "prędkość <i>v</i>"], [SILY.s, praca ? "siła działająca na proton" : "siła Lorentza <i>F</i>"]])}
    <p class="podpis">${zdania ? "Prędkość 100% to prędkość z zadania. Pole zmienia wartość za każdym razem, gdy proton przechodzi przez oś <i>x</i>. Ruch jest bardzo zwolniony, ale czasy półokręgów zachowują proporcje."
      : praca ? "Siła Lorentza zawsze tworzy z prędkością kąt 90°. Inne kąty na suwaku pokazują, co zrobiłaby siła innego rodzaju. Szara linia to ruch po okręgu."
      : "Proton ma na całym torze tę samą prędkość. Masę i ładunek protonu wzięliśmy z tablic. Ruch jest bardzo zwolniony."}</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${zdania ? slupki([["s1", "Siła teraz"], ...NAZWY.map((n, i) => [`c${i}`, `Czas <i>${n}</i>`])]) : praca ? slupki([["s1", "Prędkość"], ["s2", "Energia kin."]]) : slupki(NAZWY.map((n, i) => [`c${i}`, dol("B", n)]))}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, t, strona, tor;
  const k = () => (zdania ? s.k / 100 : 1);
  const DL = PROMIENIE.reduce((a, b) => a + b) * Math.PI; // długość toru z zadania
  function odnow() {
    opisz();
    sklejMagnes(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    if (zdania || praca) t = 0;
    odnow();
  }
  function wroc() {
    s = { k: 100, kat: 90, B: dane.B, AD: dane.AD };
    [t, strona] = [0, 1];
    odnow();
  }
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    ustawPole(element, strona > 0);
    if (praca) {
      const kat = s.kat * RAD;
      const slad = Array.from({ length: 61 }, (_, i) => fizyka.pchanie(kat, (i / 60) * TK));
      $("wkat").textContent = `${s.kat}°`;
      $("tor").setAttribute("d", "M" + slad.map(([x, y]) => `${(XA + RP * x).toFixed(1)} ${(YA - RP * y).toFixed(1)}`).join("L"));
      $("krzywa").setAttribute("d", `M${w.X(0)} ${w.Y(1)}L${w.X(TK)} ${w.Y(slad[60][3])}`);
      $("li1").innerHTML = `Siła Lorentza jest w każdej chwili <b>prostopadła do prędkości</b>, więc nie ma składowej wzdłuż toru`;
      $("li2").innerHTML = `Z II zasady dynamiki: siła prostopadła do prędkości zmienia tylko jej kierunek, a nie wartość`;
      $("li3").innerHTML = `Albo z energii: praca siły prostopadłej do prędkości jest równa zero, więc energia kinetyczna się nie zmienia i <b>wartość prędkości jest stała</b>`;
      return;
    }
    tor = fizyka.tor(k(), strona);
    $("tor").setAttribute("d", tor.map(({ r, x0, s: z }) => `M${px(x0)} ${Y}A${J * r} ${J * r} 0 0 ${strona > 0 ? 1 : 0} ${px(x0 + 2 * z * r)} ${Y}`).join(""));
    if (zdania) {
      $("wk").textContent = `${s.k}%`;
      $("przed").setAttribute("aria-pressed", strona > 0);
      $("za").setAttribute("aria-pressed", strona < 0);
      PROMIENIE.forEach((R, i) => slupek(element, "c" + i, [[R, "#94a3b8"]], 3));
      $("li1").innerHTML = `Proton w punkcie <i>A</i> jedzie w górę i skręca w prawo, a na każdym półokręgu skręca w tę samą stronę. Z reguły lewej dłoni pole jest zwrócone przed płaszczyznę rysunku. Zdanie 1. jest <b>prawdziwe</b>`;
      $("li2").innerHTML = `Siła Lorentza <i>F</i> = <i>qvB</i>. Ładunek i prędkość są stałe, ale indukcja <i>B</i> jest na każdym półokręgu inna. Zdanie 2. jest <b>fałszywe</b>`;
      $("li3").innerHTML = `Prędkość jest stała, a półokręgi mają różne długości, więc krótszy półokrąg trwa krócej. Zdanie 3. jest <b>fałszywe</b>`;
      return;
    }
    const r = (i) => (PROMIENIE[i] * s.AD) / 4;
    const BCD = fizyka.indukcja(4, s.B);
    $("wB").textContent = `${liczba(s.B)} T`;
    $("wAD").textContent = `${liczba(s.AD, 1)} m`;
    PROMIENIE.forEach((_, i) => slupek(element, "c" + i, [[fizyka.indukcja(i, s.B), i === 4 ? SILY.s : "#94a3b8"]], 1.2, `${liczba(fizyka.indukcja(i, s.B))} T`));
    $("li1").innerHTML = `Siła Lorentza jest siłą dośrodkową: <i>mv</i><sup>2</sup>/<i>r</i> = <i>qvB</i>, więc <i>v</i> = <i>qBr</i>/<i>m</i>. Tutaj <i>v</i> = ${naukowa(fizyka.predkosc(s.B, r(0)), 2)} m/s`;
    $("li2").innerHTML = `Prędkość jest stała, więc ${dol("B", "AF")}${dol("r", "AF")} = ${dol("B", "CD")}${dol("r", "CD")}. Z rysunku ${dol("r", "AF")} = ¾|<i>AD</i>| = ${krotko(r(0), 3)} m, a ${dol("r", "CD")} = ¼|<i>AD</i>| = ${krotko(r(4), 3)} m`;
    $("li3").innerHTML = `${dol("B", "CD")} = ${liczba(s.B)} T · ${krotko(r(0), 3)}/${krotko(r(4), 3)} = 3 · ${liczba(s.B)} T = <b>${liczba(BCD, 2)} T</b>. Odległość |<i>AD</i>| się upraszcza`;
  }
  function rysuj() {
    if (praca) {
      const c = Math.min(t, TK);
      const kat = s.kat * RAD;
      const [x, y, q, v] = fizyka.pchanie(kat, c);
      const [X, Yp] = [XA + RP * x, YA - RP * y];
      $("proton").setAttribute("cx", X);
      $("proton").setAttribute("cy", Yp);
      rysujWektor(element, "rv", X, Yp, 55 * v * Math.cos(q), -55 * v * Math.sin(q));
      rysujWektor(element, "rF", X, Yp, 60 * Math.cos(q - kat), -60 * Math.sin(q - kat));
      $("punkt").setAttribute("cx", w.X(c));
      $("punkt").setAttribute("cy", w.Y(v));
      slupek(element, "s1", [[v, SILY.v]], 1.8, `${Math.round(100 * v)}%`);
      slupek(element, "s2", [[v * v, "#8b5cf6"]], 3.3, `${Math.round(100 * v * v)}%`);
      $("li0").innerHTML = s.kat === 90 ? "Kąt 90°: siła nie popycha protonu ani do przodu, ani do tyłu. Prędkość ma <b>100%</b> wartości początkowej" : `Kąt ${s.kat}°: taka siła ma składową ${s.kat < 90 ? "do przodu i <b>rozpędza" : "do tyłu i <b>hamuje"}</b> proton. To nie jest siła Lorentza`;
      return;
    }
    // Prędkość na rysunku jest stała; po dotarciu do końca toru proton czeka chwilę w tarczy.
    let droga = Math.min(t * k(), DL * k());
    let i = 0;
    while (i < 4 && droga > Math.PI * tor[i].r) droga -= Math.PI * tor[i++].r;
    const p = fizyka.punkt(tor[i], Math.min(droga / tor[i].r, Math.PI));
    const [X, Yp] = [px(p.x), Y - J * p.y];
    $("proton").setAttribute("cx", X);
    $("proton").setAttribute("cy", Yp);
    const sila = (k() * PROMIENIE[0]) / PROMIENIE[i];
    rysujWektor(element, "rv", X, Yp, 55 * k() * p.v[0], -55 * k() * p.v[1]);
    rysujWektor(element, "rF", X, Yp, 26 * sila * p.n[0], -26 * sila * p.n[1]);
    if (zdania) {
      slupek(element, "s1", [[sila, SILY.s]], 3);
      const doTarczy = strona > 0 && s.k === 100;
      $("li0").innerHTML = `${doTarczy ? `Półokrąg <b><i>${NAZWY[i]}</i></b>` : `<b>${i + 1}. półokrąg</b>`}. ${strona < 0 ? "Przy takim polu proton skręca w lewo i nie trafia w tarczę" : s.k < 100 ? "Wolniejszy proton zatacza mniejsze półokręgi i nie trafia w tarczę" : "Im mniejszy półokrąg, tym większa siła i krótszy czas"}`;
    } else $("li0").innerHTML = `Teraz półokrąg <b><i>${NAZWY[i]}</i></b>: promień ${krotko((PROMIENIE[i] * s.AD) / 4, 4)}\u00a0m, indukcja <b>${liczba(fizyka.indukcja(i, s.B))}\u00a0T</b>. Im mniejszy promień, tym silniejsze pole`;
  }
  if (zdania) for (const [id, z] of [["przed", 1], ["za", -1]]) $(id).addEventListener("click", () => { strona = z; t = 0; odnow(); });
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    t += dt * (praca ? 0.5 : 3);
    if (t > (praca ? TK + 0.7 : DL + 4)) t = 0;
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
