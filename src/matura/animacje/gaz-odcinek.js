// Przemiana A → B będąca odcinkiem na wykresie p(V). Objętość w 10⁻³ m³, ciśnienie w 10⁴ Pa, więc pV · 10 daje dżule.
const fizyka = {
  przemiana(A, B) {
    const e = przemiana(A, B);
    return { W: 10 * e.W, dU: 10 * e.dU, Q: 10 * e.Q, iloraz: (B[0] * B[1]) / (A[0] * A[1]) };
  },
  // Jak zmienia się temperatura (iloczyn pV) od A do B; przy malejącym ciśnieniu może mieć po drodze maksimum.
  temperatura([VA, pA], [VB, pB]) {
    const [start, koniec] = [VA, VB].map((V, i) => V * (pB - pA) + [pA, pB][i] * (VB - VA));
    return start <= 0 ? "maleje" : koniec < 0 ? "najpierw rośnie, potem maleje" : "rośnie";
  },
  // Czy ciśnienie jest proporcjonalne do objętości, czyli czy prosta AB przechodzi przez początek układu.
  proporcjonalne: (A, B) => Math.abs(A[1] * B[0] - B[1] * A[0]) < 1e-9,
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const DWA = dane.widok === "kwadrat"; // obok wykres T od V²
    const [X0, Y0, WYS] = [62, 410, 446];
    const u = uklad({ x: X0, y: Y0, szer: DWA ? 284 : 499, wys: 240, xmax: 37, ymax: 6.4 });
    const uT = uklad({ x: 420, y: 410, szer: 190, wys: 330, xmax: 930, ymax: 188 });
    const cyl = cylinder("k", { x: X0, y: 12, dlugosc: u.X(35) - X0, ile: DWA ? 22 : 30 });
    const PODPISY = {
      kwadrat: "Przeciągaj punkty <i>A</i> i <i>B</i>. Z prawej ta sama przemiana: temperatura w zależności od kwadratu objętości.",
      iloraz: "Przeciągaj punkty <i>A</i> i <i>B</i>. Pole prostokąta to iloczyn <i>pV</i>, proporcjonalny do temperatury.",
      cieplo: "Przeciągaj punkty <i>A</i> i <i>B</i>. Zamalowane pole to praca wykonana przez gaz.",
    };
    const SLUPKI = {
      kwadrat: [],
      iloraz: [["s1", "<i>p</i><sub>A</sub><i>V</i><sub>A</sub>"], ["s2", "<i>p</i><sub>B</sub><i>V</i><sub>B</sub>"]],
      cieplo: [["s1", "Praca <i>W</i>"], ["s2", "Zmiana Δ<i>U</i>"], ["s3", "Ciepło <i>Q</i>"]],
    };
    const ZAKRES = { VA: [5, 30], pA: [1, 6], VB: [10, DWA ? 30 : 35], pB: [1, 6] };
    const suwaki = ["VA", "pA", "VB", "pB"];
    const osX = [5, 10, 15, 20, 25, 30, 35].map((v) => [v, DWA && v % 10 ? "" : v]);
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="gaz" viewBox="0 0 640 ${WYS}" role="img" aria-label="Cylinder z gazem nad wykresem ciśnienia od objętości">
        <rect width="640" height="${WYS}" fill="#fff"/>
        <path id="pion" stroke="#64748b" stroke-width="2" stroke-dasharray="3 5"/>${cyl.svg}
        <path id="pole2" fill="${BARWY.T}" opacity="0.22"/><path id="pole1" opacity="0.38"/>
        ${u.osie(osX, [1, 2, 3, 4, 5, 6].map((p) => [p, p]), "", `p, 10<tspan dy="-7" style="font-size:72%">4</tspan><tspan dy="7"> Pa</tspan>`)}
        <text x="636" y="398" text-anchor="end" ${DWA ? 'visibility="hidden"' : ""}>${`V, 10<tspan dy="-7" style="font-size:72%">−3</tspan><tspan dy="7"> m</tspan><tspan dy="-7" style="font-size:72%">3</tspan>`}</text>
        ${DWA ? `<text x="${X0 + 304}" y="436" text-anchor="end">V</text>${uT.osie([], [], `V<tspan dy="-7" style="font-size:72%">2</tspan>`, "T")}<path id="prostaT" stroke="${BARWY.T}" stroke-width="2.5" stroke-dasharray="9 6"/><path id="wykresT" fill="none" stroke="#334155" stroke-width="4"/><text id="nTA">A</text><text id="nTB">B</text><circle id="punktT" r="9" fill="${BARWY.T}" stroke="#fff" stroke-width="3"/>` : ""}
        <path id="promien" stroke="${BARWY.T}" stroke-width="2.5" stroke-dasharray="9 6"/>
        <path id="odcinek" stroke="#334155" stroke-width="4"/>
        <text id="nA" text-anchor="middle">A</text><text id="nB">B</text>
        <circle id="punkt" r="9" fill="${BARWY.T}" stroke="#fff" stroke-width="3"/>
        ${uchwyt("raczka")}${uchwyt("raczka2")}
      </svg></div>
      <p class="podpis">${PODPISY[dane.widok]} ${OPIS_SILY}</p>
      <div class="suwaki">${suwaki.map((n) => suwak(n, `${n[0] === "V" ? "Objętość" : "Ciśnienie"} ${dol(n[0], n[1])}`, ...ZAKRES[n], n[0] === "V" ? 1 : 0.1)).join("")}</div>
      ${slupki(SLUPKI[dane.widok])}
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li>${dane.widok === "cieplo" ? '<li id="li2"></li>' : ""}</ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let s, czas = 0.8;

    function ustaw(nazwa, wartosc) {
      const krok = nazwa[0] === "V" ? 1 : 10;
      s[nazwa] = Math.round(ogranicz(wartosc, ...ZAKRES[nazwa]) * krok) / krok;
      // Gaz rozpręża się: B zostaje na prawo od A.
      if (nazwa === "VA") s.VB = Math.max(s.VB, s.VA + 5);
      if (nazwa === "VB") s.VA = Math.min(s.VA, s.VB - 5);
      opisz();
    }
    function wroc() {
      s = { VA: dane.A[0], pA: dane.A[1], VB: dane.B[0], pB: dane.B[1] };
      opisz();
    }
    // Przeciągany punkt przyskakuje do kratek siatki.
    const doKratki = (x, krok, blisko) => (Math.abs(x - Math.round(x / krok) * krok) < blisko ? Math.round(x / krok) * krok : x);
    function opisz() {
      const { VA, pA, VB, pB } = s;
      const [A, B] = [[VA, pA], [VB, pB]];
      for (const n of suwaki) {
        $(n).value = s[n];
        $("w" + n).innerHTML = n[0] === "V" ? `${s[n]} dm³` : `${liczba(s[n], 1)} · 10<sup>4</sup> Pa`;
      }
      const [xA, yA, xB, yB] = [u.X(VA), u.Y(pA), u.X(VB), u.Y(pB)];
      $("odcinek").setAttribute("d", `M${xA} ${yA}L${xB} ${yB}`);
      $("raczka").setAttribute("transform", `translate(${xB} ${yB})`);
      $("raczka2").setAttribute("transform", `translate(${xA} ${yA})`);
      for (const [id, x, y] of [["nA", xA, yA + 30], ["nB", xB + 16, yB - 6]]) {
        $(id).setAttribute("x", x);
        $(id).setAttribute("y", y);
      }
      const e = fizyka.przemiana(A, B);
      const prosta = fizyka.proporcjonalne(A, B);
      const J = (x) => `${krotko(x, 0)} J`;
      if (DWA) {
        const k = Math.min(6.4 / pA, 37 / VA);
        $("promien").setAttribute("d", `M${u.X(0)} ${Y0}L${u.X(VA * k)} ${u.Y(pA * k)}`);
        const T = (t) => {
          const [V, p] = stanPrzemiany(A, B, t);
          return [uT.X(V * V), uT.Y(p * V)];
        };
        $("wykresT").setAttribute("d", [...Array(41).keys()].map((i) => `${i ? "L" : "M"}${T(i / 40).join(" ")}`).join(""));
        const [x, y] = T(0);
        const m = Math.min(190 / (x - uT.X(0)), 330 / (Y0 - y));
        $("prostaT").setAttribute("d", `M${uT.X(0)} ${Y0}L${uT.X(0) + (x - uT.X(0)) * m} ${Y0 - (Y0 - y) * m}`);
        [["nTA", 0], ["nTB", 1]].forEach(([id, t]) => {
          const [a, b] = T(t);
          $(id).setAttribute("x", a + (t ? -24 : 10));
          $(id).setAttribute("y", b + (t ? -8 : 18));
        });
        $("li0").innerHTML = prosta
          ? "Prosta <i>AB</i> przechodzi przez początek układu, więc <i>p</i> jest proporcjonalne do <i>V</i>, a <i>T</i> do <i>pV</i>, czyli <b>do <i>V</i><sup>2</sup></b>"
          : "Prosta <i>AB</i> nie przechodzi przez początek układu, więc <i>T</i> <b>nie jest</b> proporcjonalna do <i>V</i><sup>2</sup>";
        const zmiana = fizyka.temperatura(A, B);
        $("li1").innerHTML = `Od <i>A</i> do <i>B</i> temperatura ${zmiana}, więc średnia prędkość cząsteczek też <b>${zmiana}</b>`;
      }
      if (dane.widok === "iloraz") {
        const prostokat = (V, p) => `M${X0} ${Y0}V${u.Y(p)}H${u.X(V)}V${Y0}Z`;
        $("pole1").setAttribute("fill", BARWY.U);
        $("pole1").setAttribute("d", prostokat(VA, pA));
        $("pole2").setAttribute("d", prostokat(VB, pB));
        slupek(element, "s1", [[VA * pA, BARWY.U]], 210, J(10 * VA * pA));
        slupek(element, "s2", [[VB * pB, BARWY.T]], 210, J(10 * VB * pB));
        $("li0").innerHTML = `Z równania stanu <i>pV</i> = <i>nRT</i>, więc temperatury mają się do siebie jak iloczyny <i>pV</i>`;
        $("li1").innerHTML = `${dol("T", "B")} / ${dol("T", "A")} = (${krotko(pB)} · ${VB}) / (${krotko(pA)} · ${VA}) = ${krotko(pB * VB)} / ${krotko(pA * VA)} = <b>${krotko(e.iloraz)}</b>`;
      }
      if (dane.widok === "cieplo") {
        $("pole1").setAttribute("fill", BARWY.W);
        $("pole1").setAttribute("d", `M${xA} ${Y0}V${yA}L${xB} ${yB}V${Y0}Z`);
        slupek(element, "s1", [[e.W, BARWY.W]], 4600, J(e.W));
        slupek(element, "s2", [[e.dU, e.dU < 0 ? "#d6c8f7" : BARWY.U]], 4600, J(e.dU));
        slupek(element, "s3", e.dU < 0 ? [[e.Q, e.Q < 0 ? BARWY.odd : BARWY.Q]] : [[e.W, BARWY.W], [e.dU, BARWY.U]], 4600, J(e.Q));
        $("li0").innerHTML = `<i>W</i> to pole trapezu: ½ · (${krotko(pA)} + ${krotko(pB)}) · 10<sup>4</sup> Pa · ${VB - VA} · 10<sup>−3</sup> m³ = <b>${J(e.W)}</b>`;
        $("li1").innerHTML = `Δ<i>U</i> = 3/2 · (${dol("p", "B")}${dol("V", "B")} − ${dol("p", "A")}${dol("V", "A")}) = 3/2 · (${J(10 * pB * VB)} − ${J(10 * pA * VA)}) = <b>${J(e.dU)}</b>`;
        $("li2").innerHTML = `<i>Q</i> = Δ<i>U</i> + <i>W</i> = <b>${J(e.Q)}</b>${e.Q < 0 ? ", więc gaz ciepło oddaje" : ""}`;
      }
    }

    const chwyc = (id, litera) =>
      chwytanie($("scena"), $(id), (q) => {
        ustaw("V" + litera, doKratki(u.zX(q.x), 5, 0.9));
        ustaw("p" + litera, doKratki(u.zY(q.y), 1, 0.16));
      });
    chwyc("raczka", "B");
    chwyc("raczka2", "A");
    const stan = sterowanie(element, suwaki, ustaw, wroc);
    wroc();
    petla((dt) => {
      if (stan.stoi) dt = 0;
      czas = (czas + dt) % OBIEG;
      const t = wKolko(czas);
      const [A, B] = [[s.VA, s.pA], [s.VB, s.pB]];
      const [V, p] = stanPrzemiany(A, B, t);
      const przed = stanPrzemiany(A, B, t - 0.01);
      const Q = czas < 4 ? przemiana(przed, [V, p]).Q : 0;
      cyl.rysuj(element, { s: u.X(V) - X0, T: (p * V - 5) / 170, F: (DWA ? 7 : 10) * p, Q: Math.sign(Q), dt });
      $("punkt").setAttribute("cx", u.X(V));
      $("punkt").setAttribute("cy", u.Y(p));
      $("pion").setAttribute("d", `M${u.X(V)} 96V${u.Y(p) - 9}`);
      if (DWA) {
        $("punktT").setAttribute("cx", uT.X(V * V));
        $("punktT").setAttribute("cy", uT.Y(p * V));
      }
    });
  },
};
