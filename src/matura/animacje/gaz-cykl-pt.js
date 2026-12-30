// Cykl A → B → C → A z wykresu p(T): B → C w stałej temperaturze, C → A pod stałym ciśnieniem.
// Jednostki: T₁, p₁, V₁, a ciepła i prace w nRT₁.
const fizyka = {
  objetosc: (T, p) => T / p, // z równania stanu, w stanie A wszystko jest równe 1
  // Gdy A → B leży na prostej przechodzącej przez początek układu: TB = pB = k.
  etapy: (k) => [przemiana([1, 1], [1, k]), przemiana([1, k], [k, 1], true), przemiana([k, 1], [1, 1])],
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const OBA = dane.widok === "objetosci"; // drugi wykres, p(V), jest odpowiedzią do 6.2
    const NRT = "<i>nRT</i><sub>1</sub>";
    const ETAPY = ["AB", "BC", "CA"];
    const strzalkaHtml = (i) => `<i>${ETAPY[i][0]}</i> → <i>${ETAPY[i][1]}</i>`;
    const kolejne = (a) => (a === 1 ? "" : a);
    const pod = (litera, ile, co = 1) => Array.from({ length: ile }, (_, i) => [(i + 1) * co, ind(kolejne((i + 1) * co) + litera, 1)]);
    const [X0, Y0, WYS] = OBA ? [62, 350, 390] : [78, 410, 446];
    const u = OBA
      ? uklad({ x: X0, y: Y0, szer: 224, wys: 312, xmax: 3.8, ymax: 4.3 })
      : uklad({ x: X0, y: Y0, szer: 483, wys: 246, xmax: 4.2, ymax: 4.2 });
    const uV = uklad({ x: 372, y: 350, szer: 224, wys: 312, xmax: 3.8, ymax: 4.3 });
    const cyl = cylinder("k", { x: X0, y: 12, dlugosc: 460 });
    const WIDOKI = {
      ocena: {
        podpis: "Przeciągaj punkt <i>B</i>: zmieniasz, do jakiej temperatury i ciśnienia dochodzi gaz.",
        slupki: [
          ["s1", `Δ${"<i>U</i><sub>AB</sub>"}`, (e) => [[e[0].dU, BARWY.U]]],
          ["s2", "<i>W</i><sub>BC</sub>", (e) => [[e[1].W, BARWY.W]]],
          ["s3", "Pobrane <i>Q</i><sub>BC</sub>", (e) => [[e[1].Q, BARWY.Q]]],
          ["s4", "Oddane <i>Q</i><sub>CA</sub>", (e) => [[e[2].Q, BARWY.odd]]],
        ],
        wartosci: () => [
          `${strzalkaHtml(0)}: temperatura rośnie, więc <b>energia wewnętrzna rośnie</b>`,
          `${strzalkaHtml(2)}: temperatura maleje, a tłok ściska gaz, więc <b>gaz oddaje ciepło</b>`,
          `${strzalkaHtml(1)}: temperatura jest stała, energia wewnętrzna też, więc praca jest <b>równa pobranemu ciepłu</b>`,
        ],
      },
      oddane: {
        podpis: "Przeciągaj punkt <i>B</i>: zmieniasz temperaturę, od której gaz stygnie w przemianie <i>C</i> → <i>A</i>.",
        slupki: [
          ["s1", "|Δ<i>U</i><sub>CA</sub>|", (e) => [[e[2].dU, BARWY.U]], (e) => `${krotko(-e[2].dU)} ${NRT}`],
          ["s2", "|<i>W</i><sub>CA</sub>|", (e) => [[e[2].W, BARWY.W]], (e) => `${krotko(-e[2].W)} ${NRT}`],
          ["s3", "|<i>Q</i><sub>odd</sub>|", (e) => [[e[2].dU, BARWY.U], [e[2].W, BARWY.W]], (e) => `${krotko(-e[2].Q)} ${NRT}`],
        ],
        wartosci: (e, k) => [
          `Gaz oddaje ciepło tylko w przemianie ${strzalkaHtml(2)}; w pozostałych je pobiera`,
          `Pod stałym ciśnieniem stygnie z ${krotko(k)} <i>T</i><sub>1</sub> do <i>T</i><sub>1</sub>: maleje energia wewnętrzna, a tłok dodatkowo wykonuje nad gazem pracę`,
          `|<i>Q</i><sub>odd</sub>| = 5/2 · <i>nR</i> · (${krotko(k)} <i>T</i><sub>1</sub> − <i>T</i><sub>1</sub>) = <b>${krotko(-e[2].Q)} ${NRT}</b>`,
        ],
      },
      objetosci: {
        podpis: "Przeciągaj punkty <i>B</i> i <i>X</i> na wykresie <i>p</i>(<i>T</i>) i patrz, co dzieje się na wykresie <i>p</i>(<i>V</i>). Punkty na tej samej wysokości mają to samo ciśnienie.",
        slupki: [],
      },
    };
    const w = WIDOKI[dane.widok];
    const ZAKRES = { TB: [1.5, 3.6], pB: [1.5, 4], pX: [1.2, 3.8], k: [1.5, 4] };
    const suwaki = OBA ? ["TB", "pB", "pX"] : ["k"];
    const OPISY = { TB: "Temperatura <i>T</i><sub>B</sub>", pB: "Ciśnienie <i>p</i><sub>B</sub>", pX: "Ciśnienie <i>p</i><sub>X</sub>", k: "Temperatura <i>T</i><sub>B</sub>" };
    const obieg = (id) => `<path id="${id}" fill="none" stroke="#334155" stroke-width="4" stroke-linejoin="round"/>`;
    const punkty = (id, lista) => lista.map((n) => `<circle id="${id}${n}" r="5" fill="#334155"/><text id="n${id}${n}">${n}</text>`).join("");
    const STANY = OBA ? ["A", "B", "C", "X"] : ["A", "B", "C"];
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="gaz" viewBox="0 0 640 ${WYS}" role="img" aria-label="${OBA ? "Wykres ciśnienia od temperatury i obok ciśnienia od objętości" : "Cylinder z gazem i wykres ciśnienia od temperatury"}">
        <rect width="640" height="${WYS}" fill="#fff"/>
        ${OBA ? "" : cyl.svg}
        ${u.osie(OBA ? pod("T", 3) : pod("T", 4), pod("p", 4), "T", "p")}
        ${OBA ? uV.osie(pod("V", 3), pod("p", 4), "V", "p") : ""}
        <path id="promien" stroke="${BARWY.T}" stroke-width="2.5" stroke-dasharray="9 6"/>
        ${obieg("obieg")}${OBA ? obieg("obiegV") : ""}<g id="groty" fill="#334155"></g>
        <path id="lacznik" stroke="#64748b" stroke-width="2" stroke-dasharray="3 5"/>
        ${punkty("t", STANY)}${OBA ? punkty("v", STANY) : ""}
        <circle id="punkt" r="9" fill="${BARWY.T}" stroke="#fff" stroke-width="3"/>${OBA ? `<circle id="punktV" r="9" fill="${BARWY.T}" stroke="#fff" stroke-width="3"/>` : ""}
        ${OBA ? uchwyt("raczka2", "#7c3aed") : ""}${uchwyt("raczka")}
      </svg></div>
      <p class="podpis">${w.podpis}${OBA ? "" : ` ${OPIS_SILY}`}</p>
      <div class="suwaki">${suwaki.map((n) => suwak(n, OPISY[n], ...ZAKRES[n], 0.1)).join("")}</div>
      ${slupki(w.slupki)}
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li>${OBA ? '<li id="li3"></li>' : ""}</ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let TB, pB, pX, etapy, droga = 0.3;

    // Stan [T, p] w części t etapu i.
    const naOdcinku = (i, t) => {
      const P = [[1, 1], [TB, pB], [TB, 1], [1, 1]];
      return [0, 1].map((j) => P[i][j] + (P[i + 1][j] - P[i][j]) * t);
    };
    const naPV = ([T, p]) => [uV.X(fizyka.objetosc(T, p)), uV.Y(p)];

    function ustaw(nazwa, wartosc) {
      const x = Math.round(ogranicz(wartosc, ...ZAKRES[nazwa]) * 10) / 10;
      if (nazwa === "k") TB = pB = x;
      if (nazwa === "TB") TB = x;
      if (nazwa === "pB") pB = x;
      if (nazwa === "pX") pX = x;
      pX = ogranicz(pX, 1.2, +(pB - 0.2).toFixed(1));
      opisz();
    }
    function wroc() {
      [TB, pB, pX] = [dane.k, dane.k, dane.pX || 2];
      opisz();
    }
    function opisz() {
      const wartosci = { TB, pB, pX, k: TB };
      const JEDN = { TB: "T", k: "T", pB: "p", pX: "p" };
      for (const n of suwaki) {
        $(n).value = wartosci[n];
        $("w" + n).innerHTML = `${liczba(wartosci[n], 1)} <i>${JEDN[n]}</i><sub>1</sub>`;
      }
      const stany = { A: [1, 1], B: [TB, pB], C: [TB, 1], X: [TB, pX] };
      const PRZES = OBA
        ? { t: { A: [-8, 24, "end"], B: [-16, -4, "end"], C: [10, 26, "start"], X: [18, 7, "start"] }, v: { A: [-10, 22, "end"], B: [-10, -4, "end"], C: [10, 24, "start"], X: [12, -4, "start"] } }
        : { t: { A: [-10, 24, "end"], B: [16, -8, "start"], C: [12, 24, "start"] } };
      for (const uklad_ in PRZES)
        for (const n of STANY) {
          const [x, y] = uklad_ === "t" ? [u.X(stany[n][0]), u.Y(stany[n][1])] : naPV(stany[n]);
          const [dx, dy, kotwica] = PRZES[uklad_][n];
          $(uklad_ + n).setAttribute("cx", x);
          $(uklad_ + n).setAttribute("cy", y);
          $("n" + uklad_ + n).setAttribute("x", x + dx);
          $("n" + uklad_ + n).setAttribute("y", y + dy);
          $("n" + uklad_ + n).setAttribute("text-anchor", kotwica);
        }
      $("obieg").setAttribute("d", `M${u.X(1)} ${u.Y(1)}L${u.X(TB)} ${u.Y(pB)}V${u.Y(1)}Z`);
      const doGranicy = OBA ? 3.8 : 4.2;
      $("promien").setAttribute("d", `M${u.X(0)} ${u.Y(0)}L${u.X(doGranicy)} ${u.Y(doGranicy)}`);
      const P = [stany.A, stany.B, stany.C].map(([T, p]) => [u.X(T), u.Y(p)]);
      $("groty").innerHTML = P.map((q, i) => grot(...q, ...P[(i + 1) % 3])).join("");
      $("raczka").setAttribute("transform", `translate(${u.X(TB)} ${u.Y(pB)})`);
      etapy = fizyka.etapy(TB);
      for (const [id, , czesci, opis] of w.slupki) slupek(element, id, czesci(etapy), 10.4, opis ? opis(etapy) : "");
      if (OBA) {
        const krzywa = [0, 1, 2].flatMap((i) => [...Array(31).keys()].map((k) => naPV(naOdcinku(i, k / 30))));
        $("obiegV").setAttribute("d", krzywa.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(""));
        $("raczka2").setAttribute("transform", `translate(${u.X(TB)} ${u.Y(pX)})`);
        const V = (T, p) => `${krotko(T)}/${krotko(p)} · <i>V</i><sub>1</sub> = <b>${krotko(fizyka.objetosc(T, p))} <i>V</i><sub>1</sub></b>`;
        $("li0").innerHTML = `Z równania stanu <i>V</i> jest proporcjonalna do <i>T</i>/<i>p</i>: <i>V</i><sub>B</sub> = ${V(TB, pB)}`;
        $("li1").innerHTML = `<i>V</i><sub>C</sub> = ${V(TB, 1)}`;
        $("li2").innerHTML = `<i>V</i><sub>X</sub> = ${V(TB, pX)}, a <i>B</i> → <i>C</i> to łuk izotermy, nie prosta`;
        $("li3").innerHTML =
          Math.abs(TB - pB) < 1e-9
            ? "<i>A</i> i <i>B</i> leżą na prostej przechodzącej przez początek układu, więc <b>objętość się nie zmienia</b>"
            : `Punkt <i>B</i> leży ${pB > TB ? "nad" : "pod"} prostą przechodzącą przez początek układu, więc <b>objętość ${pB > TB ? "maleje" : "rośnie"}</b>`;
      } else w.wartosci(etapy, TB).forEach((tekst, i) => ($("li" + i).innerHTML = tekst));
    }

    chwytanie($("scena"), $("raczka"), (q) => {
      if (OBA) {
        ustaw("TB", u.zX(q.x));
        ustaw("pB", u.zY(q.y));
        // Blisko prostej przechodzącej przez początek układu punkt B wskakuje na nią.
        if (Math.abs(TB - pB) < 0.15) ustaw("pB", TB);
      } else ustaw("k", (u.zX(q.x) + u.zY(q.y)) / 2);
    });
    if (OBA) chwytanie($("scena"), $("raczka2"), (q) => ustaw("pX", u.zY(q.y)));
    const stan = sterowanie(element, suwaki, ustaw, wroc);
    wroc();
    petla((dt) => {
      if (stan.stoi) dt = 0;
      droga = (droga + dt / 2.8) % 3;
      const i = Math.floor(droga);
      const [T, p] = naOdcinku(i, droga - i);
      $("punkt").setAttribute("cx", u.X(T));
      $("punkt").setAttribute("cy", u.Y(p));
      if (OBA) {
        const [x, y] = naPV([T, p]);
        $("punktV").setAttribute("cx", x);
        $("punktV").setAttribute("cy", y);
        $("lacznik").setAttribute("d", `M${u.X(T) + 9} ${y}H${x - 9}`);
      } else {
        const V = fizyka.objetosc(T, p);
        cyl.rysuj(element, { s: 105 * V, T: (T - 0.8) / 3.4, F: 18 * p, Q: Math.sign(etapy[i].Q), dt });
      }
    });
  },
};
