// Prostokątny cykl na wykresie p(V): dwie izochory i dwie izobary. Jednostki: p₁, V₁, a ciepła i prace w p₁V₁.
const fizyka = {
  // pn, pw: ciśnienie dolne i górne, V2: większa objętość; stany po kolei od lewego dolnego rogu.
  cykl(pn, pw, V2, cv = 1.5) {
    const stany = [[1, pn], [1, pw], [V2, pw], [V2, pn]];
    const etapy = stany.map((s, i) => przemiana(s, stany[(i + 1) % 4], false, cv));
    const suma = (lista) => lista.reduce((a, b) => a + b, 0);
    const Q = etapy.map((e) => e.Q);
    const wynik = {
      stany,
      T: stany.map(([V, p]) => p * V), // w jednostkach p₁V₁/(nR)
      W: etapy.map((e) => e.W),
      dU: etapy.map((e) => e.dU),
      Q,
      praca: suma(etapy.map((e) => e.W)),
      pobrane: suma(Q.filter((q) => q > 0)),
      oddane: -suma(Q.filter((q) => q < 0)),
    };
    return { ...wynik, sprawnosc: wynik.praca / wynik.pobrane };
  },
  // Wzór z czerwca 2024 (V2 = 2V₁), x = pₓ/p₁.
  sprawnoscZeWzoru: (x) => (2 * x - 2) / (8 * x - 3),
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const PV = "<i>p</i><sub>1</sub><i>V</i><sub>1</sub>";
    const l = krotko;
    // Indeksy stanów w zapisie zadania: A, B, C, D albo 1, 2, 3, 4.
    const N = dane.stany;
    const D = "Δ";
    const para = (symbol, i, j) => `<i>${symbol}</i><sub>${N[i]}${N[j]}</sub>`;
    const bezwzgl = (tekst) => `|${tekst}|`;
    const znak = (a, b) => (Math.abs(a - b) < 1e-9 ? "=" : a > b ? "&gt;" : "&lt;");

    // Widok: zamalowane pola, izotermy przez stany, słupki [id, opis, części, podpis], najdłuższy słupek i wnioski.
    const WIDOKI = {
      relacje: {
        podpis: `Przeciągaj punkt <i>C</i>: w pionie zmieniasz ${dol("p", "x")}, w poziomie objętość w stanach <i>C</i> i <i>D</i>.`,
        pola: ["gora", "dol"],
        max: 6.8,
        slupki: [
          ["s1", D + para("T", 0, 1), (c) => [[c.T[1] - c.T[0], BARWY.T]]],
          ["s2", D + para("T", 1, 2), (c) => [[c.T[2] - c.T[1], BARWY.T]]],
          ["s3", bezwzgl(para("W", 1, 2)), (c) => [[c.W[1], BARWY.W]]],
          ["s4", bezwzgl(para("W", 3, 0)), (c) => [[c.W[3], BARWY.W]]],
          ["s5", bezwzgl(D + para("U", 0, 1)), (c) => [[c.dU[0], BARWY.U]]],
          ["s6", bezwzgl(D + para("U", 2, 3)), (c) => [[c.dU[2], BARWY.U]]],
        ],
        wartosci: (c) => [
          `<b>${D + para("T", 0, 1)} ${znak(c.T[1] - c.T[0], c.T[2] - c.T[1])} ${D + para("T", 1, 2)}</b>, bo <i>T</i> jest proporcjonalna do iloczynu <i>pV</i>`,
          `<b>${bezwzgl(para("W", 1, 2))} ${znak(c.W[1], -c.W[3])} ${bezwzgl(para("W", 3, 0))}</b>, bo praca to pole pod odcinkiem`,
          `<b>${bezwzgl(D + para("U", 0, 1))} ${znak(c.dU[0], -c.dU[2])} ${bezwzgl(D + para("U", 2, 3))}</b>, bo ta sama zmiana ciśnienia zachodzi w innej objętości`,
        ],
      },
      udzial: {
        podpis: `Przeciągaj punkt <i>C</i> w pionie: zmieniasz iloraz ${dol("p", "x")}/${dol("p", "1")}.`,
        pola: ["wnetrze"],
        max: 1,
        wykres: true,
        slupki: [
          ["s1", "Ciepło", () => [[1, BARWY.Q]], () => "100%"],
          ["s2", "Praca", (c) => [[c.sprawnosc, BARWY.W]], (c) => liczba(100 * c.sprawnosc, 1) + "%"],
        ],
        wartosci: (c, { pw }) => [
          `Praca stanowi <b>${liczba(100 * c.sprawnosc, 1)}%</b> pobranego ciepła, czyli ${liczba(c.sprawnosc, 3)}`,
          `Ze wzoru: (2 · ${l(pw)} − 2) / (8 · ${l(pw)} − 3) = ${l(2 * pw - 2)} / ${l(8 * pw - 3)} = <b>${liczba(fizyka.sprawnoscZeWzoru(pw), 3)}</b>`,
        ],
      },
      sprawnosc: {
        podpis: dane.px
          ? `Przeciągaj punkt <i>C</i> w pionie. Obie strony wzoru zmieniają się razem.`
          : `Przeciągaj punkty G<sub>3</sub> i G<sub>4</sub>: zmieniasz ciśnienia i większą objętość.`,
        pola: ["wnetrze"],
        max: 24,
        slupki: [
          ["s1", `Pobrane ${para("Q", 0, 1)}`, (c) => [[c.Q[0], BARWY.Q]], (c) => `${liczba(c.Q[0])} ${PV}`],
          ["s2", `Pobrane ${para("Q", 1, 2)}`, (c) => [[c.Q[1], BARWY.Q]], (c) => `${liczba(c.Q[1])} ${PV}`],
          ["s3", "Praca <i>W</i>", (c) => [[c.praca, BARWY.W]], (c) => `${liczba(c.praca)} ${PV}`],
        ],
        wartosci: (c, { pn, pw, V2 }) =>
          dane.px
            ? [
                `<i>W</i> = (${dol("p", "x")} − ${dol("p", "1")}) · <i>V</i><sub>1</sub> = <b>${liczba(c.praca)} ${PV}</b>, czyli pole wewnątrz cyklu`,
                `${para("Q", 0, 1)} = 3/2 · (${dol("p", "x")} − ${dol("p", "1")}) · <i>V</i><sub>1</sub>, a ${para("Q", 1, 2)} = 5/2 · ${dol("p", "x")} · <i>V</i><sub>1</sub>. Razem <b>${liczba(c.pobrane)} ${PV}</b>`,
                `<i>W</i> / <i>Q</i> = <b>${liczba(c.sprawnosc, 3)}</b>, a z wyprowadzonego wzoru <b>${liczba(fizyka.sprawnoscZeWzoru(pw), 3)}</b>`,
              ]
            : [
                `<i>W</i> = (${l(pw)} − ${l(pn)}) · (${l(V2)} − 1) ${PV} = <b>${liczba(c.praca)} ${PV}</b>, czyli pole wewnątrz cyklu`,
                `${para("Q", 0, 1)} = 3/2 · (${l(pw)} − ${l(pn)}) · 1 ${PV}, a ${para("Q", 1, 2)} = 5/2 · ${l(pw)} · (${l(V2)} − 1) ${PV}. Razem <b>${liczba(c.pobrane)} ${PV}</b>`,
                `Sprawność: ${liczba(c.praca)} / ${liczba(c.pobrane)} = <b>${liczba(c.sprawnosc)}</b>`,
              ],
      },
      ilorazy: {
        podpis: "Przeciągaj punkty G<sub>3</sub> i G<sub>4</sub>: zmieniasz ciśnienia i większą objętość.",
        pola: ["gora", "dol"],
        max: 14,
        slupki: [
          ["s1", bezwzgl(para("W", 1, 2)), (c) => [[c.W[1], BARWY.W]]],
          ["s2", bezwzgl(para("W", 3, 0)), (c) => [[c.W[3], BARWY.W]]],
          ["s3", bezwzgl(para("Q", 2, 3)), (c) => [[c.Q[2], BARWY.odd]]],
          ["s4", bezwzgl(para("Q", 0, 1)), (c) => [[c.Q[0], BARWY.Q]]],
        ],
        wartosci: (c, { pn, pw, V2 }) => [
          `Prace to pola prostokątów o tej samej szerokości, więc ich iloraz to iloraz ciśnień: ${l(pw)}&nbsp;/&nbsp;${l(pn)} = <b>${liczba(-c.W[1] / c.W[3])}</b>`,
          `Na obu izochorach ciśnienie zmienia się o tyle samo, więc iloraz ciepeł to iloraz objętości: ${l(V2)}&nbsp;/&nbsp;1 = <b>${liczba(-c.Q[2] / c.Q[0])}</b>`,
        ],
      },
      temperatury: {
        podpis: "Przeciągaj punkty G<sub>3</sub> i G<sub>4</sub>. Linie przerywane to izotermy: na każdej temperatura jest stała.",
        pola: [],
        izotermy: [1, 3],
        max: 11.6,
        slupki: [
          ["s1", dol("T", 2), (c) => [[c.T[1], BARWY.T]], (c) => liczba(c.T[1])],
          ["s2", dol("T", 4), (c) => [[c.T[3], BARWY.T]], (c) => liczba(c.T[3])],
          ["s3", "<i>T</i> teraz", null],
        ],
        wartosci: (c, { pn, pw, V2 }) => [
          `<i>T</i> jest proporcjonalna do <i>pV</i>: w G<sub>2</sub> ${l(pw)} · 1 = ${l(c.T[1])}, a w G<sub>4</sub> ${l(pn)} · ${l(V2)} = ${l(c.T[3])}`,
          `${dol("T", 2)} / ${dol("T", 4)} = ${l(c.T[1])} / ${l(c.T[3])} = <b>${liczba(c.T[1] / c.T[3])}</b>`,
        ],
      },
      bilans: {
        podpis: "Przeciągaj punkt G<sub>3</sub>: zmieniasz górne ciśnienie i większą objętość.",
        pola: ["wnetrze"],
        max: 24,
        slupki: [
          ["s1", "Oddane", (c) => [[c.oddane, BARWY.odd]], (c) => `${liczba(c.oddane, 1)} ${PV}`],
          ["s2", "Praca <i>W</i>", (c) => [[c.praca, BARWY.W]], (c) => `${liczba(c.praca, 1)} ${PV}`],
          ["s3", "Pobrane", (c) => [[c.oddane, BARWY.odd], [c.praca, BARWY.W]], (c) => `${liczba(c.pobrane, 1)} ${PV}`],
        ],
        wartosci: (c, { pn, pw, V2 }) => [
          `Praca w cyklu to pole prostokąta: (${l(pw)} − 1) · (${l(V2)} − 1) ${PV} = <b>${liczba(c.praca, 1)} ${PV}</b>`,
          `Po całym cyklu energia wewnętrzna wraca do początku, więc pobrane = oddane + praca = ${liczba(c.oddane, 1)} + ${liczba(c.praca, 1)} = <b>${liczba(c.pobrane, 1)} ${PV}</b>`,
        ],
      },
      energia: {
        podpis: "Przeciągaj punkt G<sub>3</sub>: zmieniasz górne ciśnienie i większą objętość.",
        pola: ["dol"],
        max: 17.4,
        slupki: [
          ["s1", dol("U", 4), (c) => [[c.T[3] * 1.5, BARWY.U]], (c) => `${liczba(1.5 * c.T[3])} ${PV}`],
          ["s2", dol("U", 1), (c) => [[c.T[0] * 1.5, BARWY.U]], (c) => `${liczba(1.5 * c.T[0])} ${PV}`],
          ["s3", "<i>U</i> teraz", null],
        ],
        wartosci: (c, { V2 }) => [
          `<i>U</i> = 3/2 · <i>nRT</i> = 3/2 · <i>pV</i>, więc wystarczy znać ciśnienie i objętość`,
          `|Δ${para("U", 3, 0)}| = 3/2 · ${dol("p", 1)} · (${l(V2)} <i>V</i><sub>1</sub> − <i>V</i><sub>1</sub>) = <b>${liczba(1.5 * (V2 - 1))} ${PV}</b>`,
        ],
      },
    };
    const w = WIDOKI[dane.widok];
    const pmax = dane.pmax || 3.7;
    const ZAKRES = { pw: [dane.pn === 2 ? 1.4 : 1.2, pmax - 0.4], V2: [1.4, 3.3], pn: [1, 3] };
    const tylkoPx = dane.widok === "udzial" || (dane.px && dane.widok === "sprawnosc");
    const suwaki = ["pw", ...(tylkoPx ? [] : ["V2"]), ...(dane.pn === 2 ? ["pn"] : [])];
    const OPISY = {
      pw: dane.px ? `Ciśnienie ${dol("p", "x")}` : "Górne ciśnienie",
      V2: "Większa objętość",
      pn: "Dolne ciśnienie",
    };
    const JEDN = { pw: "<i>p</i><sub>1</sub>", pn: "<i>p</i><sub>1</sub>", V2: "<i>V</i><sub>1</sub>" };
    const [X0, Y0, WYS] = [78, 410, 446];
    const u = uklad({ x: X0, y: Y0, szer: 483, wys: 246, xmax: 3.45, ymax: pmax });
    const cyl = cylinder("k", { x: X0, y: 12, dlugosc: u.X(3.3) - X0 });
    const kolejne = (a) => (a === 1 ? "" : a);
    const podzialkiP = dane.px ? [[1, ind("p", 1)]] : [1, 2, 3].map((p) => [p, ind(kolejne(p) + "p", 1)]);
    const nazwaStanu = (i) => (N[i] === String(i + 1) ? ind("G", i + 1) : N[i]);
    const NAROZE = [[-14, 24, "end"], [-14, -8, "end"], [16, -12, "start"], [14, 26, "start"]];
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="gaz" viewBox="0 0 640 ${WYS}" role="img" aria-label="Cylinder z gazem nad wykresem ciśnienia od objętości">
        <rect width="640" height="${WYS}" fill="#fff"/>
        <path id="pion" stroke="#64748b" stroke-width="2" stroke-dasharray="3 5"/>${cyl.svg}
        <path id="gora" fill="${BARWY.W}" opacity="0.18"/><path id="dol" fill="${BARWY.W}" opacity="0.28"/><path id="wnetrze" fill="${BARWY.W}" opacity="0.28"/>
        ${u.osie([1, 2, 3].map((v) => [v, ind(kolejne(v) + "V", 1)]), podzialkiP, "V", "p")}
        ${dane.px ? `<g id="px"><path d="M${X0} 0H${X0 + 483}" stroke="#c3ccd6" stroke-dasharray="6 5"/></g><text id="npx" x="${X0 - 12}" text-anchor="end">${ind("p", "x")}</text>` : ""}
        <g fill="none" stroke="${BARWY.T}" stroke-width="2.5" stroke-dasharray="9 6"><path id="izo0"/><path id="izo1"/></g>
        <path id="obieg" fill="none" stroke="#334155" stroke-width="4" stroke-linejoin="round"/><g id="groty" fill="#334155"></g>
        ${N.map((_, i) => `<circle id="p${i}" r="5" fill="#334155"/><text id="n${i}" text-anchor="${NAROZE[i][2]}">${nazwaStanu(i)}</text>`).join("")}
        <circle id="punkt" r="9" fill="${BARWY.T}" stroke="#fff" stroke-width="3"/>
        ${dane.pn === 2 ? uchwyt("raczka2") : ""}${uchwyt("raczka")}
      </svg></div>
      <p class="podpis">${w.podpis} ${OPIS_SILY}</p>
      <div class="suwaki">${suwaki.map((n) => suwak(n, OPISY[n], ...ZAKRES[n], n === "pw" && dane.px ? 0.05 : 0.1)).join("")}</div>
      ${slupki(w.slupki)}
      ${w.wykres ? `<svg class="gaz" id="wykres" viewBox="0 0 640 250" role="img" aria-label="Sprawność w zależności od ilorazu ciśnień"></svg>` : ""}
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li>${dane.widok === "relacje" || dane.widok === "sprawnosc" ? '<li id="li2"></li>' : ""}</ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let stanCyklu = {}, c, droga = 0.35;

    const uw = uklad({ x: 78, y: 210, szer: 500, wys: 160, xmax: 6.2, ymax: 0.3 });
    if (w.wykres) {
      const krzywa = [...Array(101).keys()].map((i) => 1 + (i * 5.2) / 100).map((x, i) => `${i ? "L" : "M"}${uw.X(x)} ${uw.Y(fizyka.sprawnoscZeWzoru(x))}`).join("");
      $("wykres").innerHTML = `${uw.osie([1, 2, 3, 4, 5].map((x) => [x, x]), [[0.1, "10%"], [0.2, "20%"], [0.25, "25%"]], `${ind("p", "x")}<tspan dy="-5">/p</tspan><tspan dy="5" style="font-size:72%">1</tspan>`, "sprawność")}
        <path d="${krzywa}" fill="none" stroke="${BARWY.W}" stroke-width="4"/><circle id="ps" r="9" fill="${BARWY.W}" stroke="#fff" stroke-width="3"/>`;
    }

    function ustaw(nazwa, wartosc) {
      const krok = nazwa === "pw" && dane.px ? 20 : 10;
      stanCyklu[nazwa] = Math.round(ogranicz(wartosc, ...ZAKRES[nazwa]) * krok) / krok;
      // Górne ciśnienie zostaje większe od dolnego.
      if (nazwa === "pn") stanCyklu.pw = Math.max(stanCyklu.pw, stanCyklu.pn + 0.3);
      if (nazwa === "pw") stanCyklu.pn = Math.min(stanCyklu.pn, stanCyklu.pw - 0.2);
      opisz();
    }
    function wroc() {
      stanCyklu = { pn: dane.pn, pw: dane.pw, V2: dane.V2 };
      opisz();
    }
    function opisz() {
      const { pn, pw, V2 } = stanCyklu;
      c = fizyka.cykl(pn, pw, V2);
      for (const n of suwaki) {
        $(n).value = stanCyklu[n];
        $("w" + n).innerHTML = `${liczba(stanCyklu[n], n === "pw" && dane.px ? 2 : 1)} ${JEDN[n]}`;
      }
      const P = c.stany.map(([V, p]) => [u.X(V), u.Y(p)]);
      const [x1, x2, yn, yw] = [P[0][0], P[2][0], P[0][1], P[1][1]];
      const pola = { gora: `M${x1} ${Y0}V${yw}H${x2}V${Y0}Z`, dol: `M${x1} ${Y0}V${yn}H${x2}V${Y0}Z`, wnetrze: `M${x1} ${yn}V${yw}H${x2}V${yn}Z` };
      for (const nazwa in pola) $(nazwa).setAttribute("d", w.pola.includes(nazwa) ? pola[nazwa] : "");
      $("obieg").setAttribute("d", `M${x1} ${yn}V${yw}H${x2}V${yn}Z`);
      $("groty").innerHTML = P.map((q, i) => grot(...q, ...P[(i + 1) % 4])).join("");
      P.forEach(([x, y], i) => {
        $("p" + i).setAttribute("cx", x);
        $("p" + i).setAttribute("cy", y);
        $("n" + i).setAttribute("x", x + NAROZE[i][0]);
        $("n" + i).setAttribute("y", y + NAROZE[i][1]);
      });
      (w.izotermy || []).forEach((i, k) => {
        const T = c.T[i];
        const od = Math.max(T / (pmax - 0.05), 0.4);
        $("izo" + k).setAttribute("d", sciezka(u, [od, T / od], [3.4, T / 3.4], true));
      });
      if (dane.px) {
        $("px").setAttribute("transform", `translate(0 ${yw})`);
        $("npx").setAttribute("y", Math.min(yw + 6, yn - 18)); // nad podpisem p₁
      }
      $("raczka").setAttribute("transform", `translate(${P[2].join(" ")})`);
      if (dane.pn === 2) $("raczka2").setAttribute("transform", `translate(${P[3].join(" ")})`);
      if (w.wykres) {
        $("ps").setAttribute("cx", uw.X(pw));
        $("ps").setAttribute("cy", uw.Y(c.sprawnosc));
      }
      for (const [id, , czesci, opis] of w.slupki) if (czesci) slupek(element, id, czesci(c), w.max, opis ? opis(c) : "");
      w.wartosci(c, stanCyklu).forEach((tekst, i) => ($("li" + i).innerHTML = tekst));
    }

    chwytanie($("scena"), $("raczka"), (q) => {
      if (!tylkoPx) ustaw("V2", u.zX(q.x));
      ustaw("pw", u.zY(q.y));
    });
    if (dane.pn === 2)
      chwytanie($("scena"), $("raczka2"), (q) => {
        ustaw("V2", u.zX(q.x));
        ustaw("pn", u.zY(q.y));
      });
    const stan = sterowanie(element, suwaki, ustaw, wroc);
    wroc();
    petla((dt) => {
      if (stan.stoi) dt = 0;
      droga = (droga + dt / 2.6) % 4;
      const i = Math.floor(droga);
      const [V, p] = stanPrzemiany(c.stany[i], c.stany[(i + 1) % 4], droga - i);
      const [x, y] = [u.X(V), u.Y(p)];
      cyl.rysuj(element, { s: x - X0, T: (p * V - 0.8) / (pmax * 3.3 - 2.5), F: (70 * p) / pmax, Q: Math.sign(c.Q[i]), dt });
      $("punkt").setAttribute("cx", x);
      $("punkt").setAttribute("cy", y);
      $("pion").setAttribute("d", `M${x} 96V${y - 9}`);
      if (dane.widok === "temperatury") slupek(element, "s3", [[p * V, barwaGazu(1)]], w.max, liczba(p * V));
      if (dane.widok === "energia") slupek(element, "s3", [[1.5 * p * V, "#c4b0f5"]], w.max, `${liczba(1.5 * p * V)} ${PV}`);
    });
  },
};
