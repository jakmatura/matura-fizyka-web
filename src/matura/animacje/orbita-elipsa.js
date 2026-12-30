// Ruch po elipsie: prawa Keplera, zachowanie momentu pędu i energii.
const GM_Z = 62.6; // GM_Z/R_Z w MJ/kg
const fizyka = {
  okres: (rP, rA) => orbita(rP, rA).T,
  masa: (rP, rA, T) => ((rP + rA) / 2) ** 3 / T ** 2,
  // Prędkość planetoidy w km/s w odległości r od Słońca oraz prędkość w A z zachowania momentu pędu.
  predkosc: (rP, rA, r) => V_ZIEMI * Math.sqrt(2 / r - 2 / (rP + rA)),
  predkoscA: (vP, rP, rA) => (vP * rP) / rA,
  ilorazPredkosci: (rP, rA) => rA / rP,
  ilorazPrzyspieszen: (rP, rA) => (rA / rP) ** 2,
  wspolnyPunkt: (rP, rA, rZ = 1) => rP <= rZ && rZ <= rA,
  // Satelita Ziemi: odległości w promieniach Ziemi, energie na kilogram w MJ, przyspieszenie w m/s².
  satelita(rP, rA, r) {
    const [E, Ep] = [-GM_Z / (rP + rA), -GM_Z / r];
    return { E, Ep, Ek: E - Ep, a: G / r ** 2 };
  },
};

// ``skala`` to piksele na jednostkę odległości, ``sek`` sekundy animacji na jednostkę czasu,
// ``zwrot`` −1 oznacza punkt P po prawej, jak na rysunku w arkuszu.
const CIALA = {
  S2: { nazwa: "S2", w: 12, rodzaj: "gwiazda", barwa: "#e08a1e", centrum: "Sgr A*", do_: "Sgr A*", r0: 9, barwa0: "#1d2733", jedn: "au", miejsca: 0, x0: 100, y0: 200, wys: 372, skala: 0.25, sek: 0.65, faza: 0.044, zakres: { rP: [60, 200, 10], rA: [800, 2000, 20], T: [6, 40, 1] } },
  E: { nazwa: "E", w: 7, rodzaj: "satelita", barwa: "#e08a1e", centrum: "Z", do_: "Ziemi", r0: 17, barwa0: "#9db7d6", jedn: "<i>R</i><sub>Z</sub>", miejsca: 1, x0: 240, y0: 178, wys: 404, skala: 17, sek: 0.6, faza: 0.84, zwrot: -1, zakres: { rP: [2, 6, 0.1], rA: [7, 12, 0.1] } },
  Chiron: { nazwa: "Chiron", w: 30, rodzaj: "planetoida", barwa: "#7a6a58", centrum: "Słońce", do_: "Słońca", r0: 5, barwa0: BARWY.Slonce, jedn: "au", miejsca: 1, x0: 262, y0: 232, wys: 464, skala: 14, sek: 0.4, faza: 0.064, ziemia: true, zakres: { rP: [0.5, 10, 0.1], rA: [12, 20, 0.1] } },
  R: { nazwa: "<tspan font-style='italic'>R</tspan>", w: 7, rodzaj: "planetoida", barwa: "#7a6a58", centrum: "S", do_: "Słońca", r0: 10, barwa0: BARWY.Slonce, jedn: "au", miejsca: 2, x0: 150, y0: 215, wys: 430, skala: 74, sek: 2, faza: 0.09, ziemia: true, zakres: { rP: [0.4, 1.4, 0.01], PA: [3.6, 6.2, 0.02] } },
};

const OPISY = { rP: `Odległość ${dol("r", "P")}`, rA: `Odległość ${dol("r", "A")}`, PA: "Oś wielka |<i>PA</i>|", T: "Okres obiegu <i>T</i>" };

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const widok = dane.widok;
    const c = { zwrot: 1, ...CIALA[dane.cialo] };
    // W widoku okresu mieści się też okrąg o promieniu równym półosi wielkiej.
    if (widok === "okres" && dane.cialo === "R") Object.assign(c, { x0: 226, y0: 228, skala: 65, wys: 448 });
    const { x0, y0, skala, zwrot } = c;
    const M0 = dane.T ? fizyka.masa(dane.rP, dane.rA, dane.T) : 1;
    const litera = widok === "wektor" ? dane.litera : "a";
    const POLOS = widok === "okres" || widok === "masa";
    const RUCHOME_V = widok === "wektor" || widok === "predkosci";
    const suwaki = ["rP", "PA" in dane ? "PA" : "rA", ...(widok === "masa" ? ["T"] : [])];
    const PODPISY = {
      wektor: `Przeciągaj ciało po orbicie albo punkty <i>P</i> i <i>A</i>. Długości strzałek są umowne.`,
      predkosci: `Przeciągaj ciało albo punkty <i>P</i> i <i>A</i>. Oba żółte pola ciało zakreśla w tym samym czasie i są one równe. Słupki pokazują bieżącą chwilę${dane.cialo === "R" ? "." : ", w procentach największej wartości."}`,
      masa: "Zmieniaj orbitę i okres. Wielkość czarnego koła pokazuje umownie, jak zmienia się masa.",
      porownanie: "Przeciągaj Chirona albo punkty <i>P</i> i <i>A</i>. Orbity są w jednej skali, długość strzałki jest umowna.",
      okres: `Przeciągaj punkty <i>P</i> i <i>A</i>. Szare ciało na przerywanym okręgu o promieniu <i>a</i> jest dodane do pomocy, w zadaniu go nie ma.`,
      przyspieszenia: "Przeciągaj planetoidę albo punkty <i>P</i> i <i>A</i>. Strzałki są w jednej skali, najkrótsze ledwo widać. Słupki to przyspieszenie w mm/s².",
      energia: `Przeciągaj satelitę albo punkty <i>P</i> i <i>A</i>. Z prawej energia na kilogram satelity podczas jednego okrążenia. Odległości ${dol("r", "P")} = 4 ${c.jedn} i ${dol("r", "A")} = 10 ${c.jedn} są odczytane z rysunku.`,
    };
    const PROCENTY = dane.cialo === "Chiron" ? [["s1", "Pęd"], ["s2", "Moment pędu"], ["s3", "Energia kin."]] : [["s1", "Prędkość"], ["s3", "Odległość"], ["s2", "Moment pędu"]];
    const SLUPKI = { predkosci: PROCENTY, przyspieszenia: [["s1", `W punkcie <i>P</i>`], ["s2", `W punkcie <i>A</i>`], ["s3", "Teraz"]] };
    const wyk = { x: 388, szer: 230, Y: (v) => 186 - 4.5 * v };
    const wykres = `
      <path d="M${wyk.x} ${wyk.Y(20)}h${wyk.szer}M${wyk.x} ${wyk.Y(-20)}h${wyk.szer}M${wyk.x + wyk.szer / 2} 44V346" stroke="#c3ccd6" stroke-dasharray="6 5"/>
      <path d="M${wyk.x} ${wyk.Y(0)}h${wyk.szer}M${wyk.x} 44V346" stroke="#1d2733" stroke-width="2.5"/>
      ${[20, 0, -20].map((v) => `<text x="${wyk.x - 8}" y="${wyk.Y(v) + 6}" text-anchor="end">${liczba(v, 0)}</text>`).join("")}
      <text x="${wyk.x - 6}" y="30">energia, MJ/kg</text>
      ${["A", "P", "A"].map((n, i) => `<text x="${wyk.x + (i * wyk.szer) / 2}" y="368" text-anchor="middle">${n}</text>`).join("")}
      <path id="kEk" fill="none" stroke="${BARWY.a}" stroke-width="4"/><path id="kEp" fill="none" stroke="${BARWY.U}" stroke-width="4"/><path id="kE" stroke="#1d2733" stroke-width="3" stroke-dasharray="7 5"/>
      <circle id="ptEk" r="8" fill="${BARWY.a}" stroke="#fff" stroke-width="3"/><circle id="ptEp" r="8" fill="${BARWY.U}" stroke="#fff" stroke-width="3"/>
      ${[[70, BARWY.a, "kinetyczna", ""], [226, BARWY.U, "potencjalna", ""], [392, "#1d2733", "mechaniczna", "7 5"]].map(([x, b, o, d]) => `<path d="M${x} 390h26" stroke="${b}" stroke-width="4" stroke-dasharray="${d}"/><text x="${x + 34}" y="396">${o}</text>`).join("")}`;
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${c.wys}" role="img" aria-label="Ciało na orbicie eliptycznej">
        <rect width="640" height="${c.wys}" fill="#fff"/>
        ${widok === "predkosci" ? `<path id="polP" fill="${BARWY.pole}" opacity="0.6"/><path id="polA" fill="${BARWY.pole}" opacity="0.6"/>` : ""}
        ${widok === "okres" ? '<circle id="okrag" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="7 6"/>' : ""}
        ${c.ziemia ? `<circle cx="${x0}" cy="${y0}" r="${skala}" fill="none" stroke="${BARWY.Ziemia}" stroke-width="2"/>` : ""}
        <ellipse id="elipsa" fill="none" stroke="#64748b" stroke-width="2.5"/>
        <path id="os" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>
        ${POLOS ? `<path id="polos" stroke="${BARWY.a}" stroke-width="5"/><text id="nPolos" text-anchor="middle" style="fill:${BARWY.a};font-style:italic">a</text>` : ""}
        <path id="promien" stroke="${widok === "wektor" ? BARWY.F : "#94a3b8"}" stroke-width="2" stroke-dasharray="3 5"/>
        ${POLOS || widok === "wektor" ? '<circle id="srodek" r="4" fill="#1d2733"/>' : ""}${widok === "wektor" ? '<text id="nO" text-anchor="middle" font-style="italic">O</text>' : ""}
        <circle id="centrum" cx="${x0}" cy="${y0}" r="${c.r0}" fill="${c.barwa0}"/>
        ${dane.cialo === "E" ? `<text x="${x0}" y="${y0 + 7}" text-anchor="middle">Z</text>` : `<text x="${x0}" y="${y0 + c.r0 + (dane.cialo === "Chiron" ? 30 : 22)}" text-anchor="middle">${c.centrum}</text>`}
        ${c.ziemia ? `<circle id="ziemia" r="${dane.cialo === "R" ? 7 : 4}" fill="${BARWY.Ziemia}"/><text ${dane.cialo === "R" ? `x="${x0}" y="${y0 + skala - 9}" text-anchor="middle"` : `x="${x0 + 17}" y="${y0 - 14}"`} style="fill:${BARWY.Ziemia}">Ziemia</text>` : ""}
        ${widok === "masa" ? `<circle cx="22" cy="${c.wys - 20}" r="1.5" fill="${BARWY.Ziemia}"/><text x="34" y="${c.wys - 14}">w tej skali orbita Ziemi mieści się w tej kropce</text>` : ""}
        ${POLOS ? '<text id="zegar" x="16" y="30"></text>' : ""}
        ${widok === "predkosci" ? wektor("vP", "#8fb2e6") + wektor("vA", "#8fb2e6") : ""}
        ${widok === "przyspieszenia" ? wektor("aP", "#eba49c") + wektor("aA", "#eba49c") : ""}
        <text id="nP" text-anchor="middle" font-style="italic">P</text><text id="nA" text-anchor="middle" font-style="italic">A</text>
        ${widok === "okres" ? '<circle id="pomocnicze" r="8" fill="#94a3b8" stroke="#fff" stroke-width="2"/>' : ""}
        ${RUCHOME_V ? wektor("v", BARWY.v, "v") : ""}${POLOS || widok === "predkosci" ? "" : wektor("F", BARWY.F, litera)}
        <g id="cialo" class="chwyt"><circle r="28" fill="transparent"/><circle r="9" fill="${c.barwa}" stroke="#fff" stroke-width="2"/></g>
        <text id="nCialo" text-anchor="middle">${c.nazwa}</text>
        ${raczka("raczka")}${raczka("raczka2")}
        ${widok === "energia" ? wykres : ""}
      </svg></div>
      <p class="podpis">${PODPISY[widok]}</p>
      <div class="suwaki">${suwaki.map((n) => suwak(n, OPISY[n], ...c.zakres[n])).join("")}</div>
      ${SLUPKI[widok] ? slupki(SLUPKI[widok]) : ""}
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li>${["masa", "okres", "energia", "porownanie"].includes(widok) ? '<li id="li2"></li>' : ""}</ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    const X = (x) => x0 + zwrot * x * skala;
    const Y = (y) => y0 - zwrot * y * skala;
    const jedn = (x) => `${liczba(x, c.miejsca)} ${c.jedn}`;
    const l = (x) => liczba(x, c.miejsca);
    let s, o, rP, rA, masa, faza, lataZiemi = 0.35, trzyma = false;

    function ustaw(nazwa, wartosc) {
      const [od, do_, krok] = c.zakres[nazwa];
      s[nazwa] = +ogranicz(Math.round(wartosc / krok) * krok, od, do_).toFixed(4);
      opisz();
    }
    function wroc() {
      s = Object.fromEntries(suwaki.map((n) => [n, dane[n]]));
      faza = widok === "okres" || widok === "masa" ? 0 : c.faza;
      opisz();
    }
    // Sektor zakreślony między fazami f1 i f2.
    const sektor = (f1, f2) => `M${x0} ${y0}${[...Array(31).keys()].map((i) => o.stan(f1 + ((f2 - f1) * i) / 30)).map((p) => `L${X(p.x)} ${Y(p.y)}`).join("")}Z`;

    function opisz() {
      rP = s.rP;
      rA = "PA" in s ? s.PA - s.rP : s.rA;
      masa = widok === "masa" ? fizyka.masa(rP, rA, s.T) : M0;
      o = orbita(rP, rA, masa);
      for (const n of suwaki) {
        $(n).value = s[n];
        $("w" + n).innerHTML = n === "T" ? lata(s.T).replace(",0 roku", " lat") : jedn(s[n]);
      }
      const [xP, xA, xO] = [X(-rP), X(rA), X(rA - o.a)];
      for (const [n, w] of [["cx", xO], ["cy", y0], ["rx", o.a * skala], ["ry", o.b * skala]]) $("elipsa").setAttribute(n, w);
      $("os").setAttribute("d", `M${xP} ${y0}H${xA}`);
      $("raczka").setAttribute("transform", `translate(${xA} ${y0})`);
      $("raczka2").setAttribute("transform", `translate(${xP} ${y0})`);
      ustawTekst($("nP"), xP, y0 - 20);
      ustawTekst($("nA"), xA, y0 - 20);
      if ($("srodek")) $("srodek").setAttribute("transform", `translate(${xO} ${y0})`);
      if ($("nO")) ustawTekst($("nO"), xO, y0 - 14);
      if (POLOS) {
        $("polos").setAttribute("d", `M${xO} ${y0}H${xA}`);
        ustawTekst($("nPolos"), (xO + xA) / 2, y0 - 12);
      }
      const suma = `(${l(rP)} + ${l(rA)}) / 2`;
      if (widok === "wektor")
        $("li0").innerHTML = `Wektor <i>${litera}</i> zaczyna się w ${dane.cialo === "R" ? "planetoidzie" : "gwieździe S2"}, leży na odcinku łączącym ją ${dane.cialo === "R" ? "ze Słońcem" : "z Sgr A*"} i jest zwrócony <b>do ${c.do_}</b>, a nie do środka elipsy <i>O</i>`;
      if (widok === "predkosci") {
        $("polP").setAttribute("d", sektor(-1 / 24, 1 / 24));
        $("polA").setAttribute("d", sektor(0.5 - 1 / 24, 0.5 + 1 / 24));
        const v = (100 * rP) / rA;
        rysujWektor(element, "vP", xP, y0 - 12 * zwrot, 0, -100 * zwrot);
        rysujWektor(element, "vA", xA, y0 + 12 * zwrot, 0, Math.max(3, v) * zwrot);
        const [LP, LA] = ["P", "A"].map((n) => `<i>m</i>${dol("v", n)}${dol("r", n)}`);
        if (dane.cialo === "R") {
          const vP = fizyka.predkosc(rP, rA, rP);
          $("li0").innerHTML = `${dol("r", "A")} = |<i>PA</i>| − ${dol("r", "P")} = ${l(s.PA)} au − ${l(rP)} au = <b>${jedn(rA)}</b>`;
          $("li1").innerHTML = `Moment pędu się nie zmienia: ${LA} = ${LP}, więc ${dol("v", "A")} = ${dol("v", "P")}${dol("r", "P")} / ${dol("r", "A")} = ${liczba(vP)} km/s · ${l(rP)} / ${l(rA)} = <b>${liczba(fizyka.predkoscA(vP, rP, rA), 1)} km/s</b>`;
        } else {
          $("li0").innerHTML = `Moment pędu się nie zmienia, a w <i>P</i> i <i>A</i> prędkość jest prostopadła do promienia: <b>${LP} = ${LA}</b>`;
          $("li1").innerHTML =
            dane.cialo === "S2"
              ? `${dol("v", "P")} / ${dol("v", "A")} = ${dol("r", "A")} / ${dol("r", "P")} = ${l(rA)} / ${l(rP)} = <b>${liczba(rA / rP, 1)}</b>`
              : `${dol("v", "P")} = (${dol("r", "A")} / ${dol("r", "P")}) · ${dol("v", "A")} = <b>(${l(rA)} / ${l(rP)}) · ${dol("v", "A")}</b>. Pęd i energia kinetyczna się zmieniają`;
        }
      }
      if (widok === "masa") {
        $("centrum").setAttribute("r", ogranicz(c.r0 * Math.cbrt(masa / M0), 4, 20));
        $("li0").innerHTML = `Półoś wielka: <i>a</i> = ${suma} = <b>${jedn(o.a)}</b>`;
        $("li1").innerHTML = `${dol("M", "SA")} / ${dol("M", "S")} = (<i>a</i> / ${dol("a", "Z")})<sup>3</sup> · (${dol("T", "Z")} / <i>T</i>)<sup>2</sup> = ${l(o.a)}<sup>3</sup> / ${s.T}<sup>2</sup> = <b>${naukowa(masa)}</b>`;
        $("li2").innerHTML = "Im większa masa centrum, tym krótszy okres na tej samej orbicie";
      }
      if (widok === "okres") {
        $("okrag").setAttribute("cx", x0);
        $("okrag").setAttribute("cy", y0);
        $("okrag").setAttribute("r", o.a * skala);
        const [Ti, ai] = dane.cialo === "R" ? ["R", "R"] : ["C", "C"];
        $("li0").innerHTML = "PA" in s ? `Półoś wielka: ${dol("a", ai)} = |<i>PA</i>| / 2 = ${l(s.PA)} au / 2 = <b>${jedn(o.a)}</b>` : `Półoś wielka: ${dol("a", ai)} = ${suma} = <b>${jedn(o.a)}</b>`;
        $("li1").innerHTML = `Z III prawa Keplera ${dol("T", Ti)} = √[(${dol("a", ai)} / ${dol("a", "Z")})<sup>3</sup>] · ${dol("T", "Z")} = √(${l(o.a)}<sup>3</sup>) · 1 rok = <b>${lata(o.T)}</b>`;
        $("li2").innerHTML = "Oba ciała wracają na oś w tej samej chwili: okres zależy <b>tylko od półosi</b>, a nie od kształtu orbity";
      }
      if (widok === "porownanie") {
        const wspolny = fizyka.wspolnyPunkt(rP, rA);
        $("li0").innerHTML = "W każdym położeniu przyspieszenie Chirona jest zwrócone <b>do środka Słońca</b>";
        $("li1").innerHTML = `Najmniejsza odległość Chirona od Słońca to ${jedn(rP)}, a Ziemi 1,0 au, więc orbity <b>${wspolny ? "mają punkt wspólny" : "nie mają punktu wspólnego"}</b>`;
        $("li2").innerHTML = `Półoś orbity Chirona jest większa niż 1 au, więc jego okres jest <b>dłuższy</b> niż okres Ziemi`;
      }
      if (widok === "przyspieszenia") {
        rysujWektor(element, "aP", xP + 12, y0, 170, 0);
        rysujWektor(element, "aA", xA - 12, y0, -Math.max(3, 170 / fizyka.ilorazPrzyspieszen(rP, rA)), 0);
        $("li0").innerHTML = `Z prawa grawitacji <i>a</i> = <i>GM</i> / <i>r</i><sup>2</sup>: dwa razy dalej znaczy cztery razy mniej`;
        $("li1").innerHTML = `${dol("a", "P")} / ${dol("a", "A")} = <b>(|<i>SA</i>| / |<i>SP</i>|)<sup>2</sup></b> = (${l(rA)} / ${l(rP)})<sup>2</sup> = <b>${liczba(fizyka.ilorazPrzyspieszen(rP, rA), 0)}</b>`;
      }
      if (widok === "energia") {
        const [wP, wA] = [rP, rA].map((r) => fizyka.satelita(rP, rA, r));
        const fazy = [...Array(97).keys()].map((i) => i / 96);
        for (const [id, n] of [["kEk", "Ek"], ["kEp", "Ep"]])
          $(id).setAttribute("d", fazy.map((f, i) => `${i ? "L" : "M"}${wyk.x + f * wyk.szer} ${wyk.Y(fizyka.satelita(rP, rA, o.stan(f + 0.5).r)[n])}`).join(""));
        $("kE").setAttribute("d", `M${wyk.x} ${wyk.Y(wP.E)}h${wyk.szer}`);
        $("li0").innerHTML = `W <i>P</i>, najbliżej Ziemi, energia potencjalna jest <b>najmniejsza</b>: ${liczba(wP.Ep, 1)}&nbsp;MJ/kg`;
        $("li1").innerHTML = `Suma energii się nie zmienia, więc w <i>A</i> energia kinetyczna jest <b>najmniejsza</b>: ${liczba(wA.Ek, 1)}&nbsp;MJ/kg`;
        $("li2").innerHTML = `Przyspieszenie jest <b>największe</b> w <i>P</i>: ${liczba(wP.a)}&nbsp;m/s², a w <i>A</i> tylko ${liczba(wA.a)}&nbsp;m/s²`;
      }
    }

    function rysuj() {
      const p = o.stan(faza);
      const [x, y] = [X(p.x), Y(p.y)];
      $("cialo").setAttribute("transform", `translate(${x} ${y})`);
      const [nx, ny] = [x - X(rA - o.a), y - y0];
      const n = Math.hypot(nx, ny);
      ustawTekst($("nCialo"), ...[1, -1].flatMap((k) => [x + (k * nx * (18 + c.w)) / n, y + (k * ny * 24) / n + 6]));
      $("promien").setAttribute("d", `M${x} ${y}L${x0} ${y0}`);
      const doCentrum = (d) => [((x0 - x) / (p.r * skala)) * d, ((y0 - y) / (p.r * skala)) * d];
      const poV = (d) => [(zwrot * p.vx * d) / p.v, (-zwrot * p.vy * d) / p.v];
      // Strzałka zaczyna się na brzegu ciała, żeby było widać także krótkie.
      const odBrzegu = (id, d, kierunek, obok) => {
        const [a, b] = kierunek(10);
        rysujWektor(element, id, x + a, y + b, ...kierunek(Math.max(3, d)), obok);
      };
      const vP = o.stan(0).v;
      if (widok === "wektor") {
        rysujWektor(element, "F", x, y, ...doCentrum(100 * Math.sqrt(rP / p.r) + 12), true);
        rysujWektor(element, "v", x, y, ...poV(100 * Math.sqrt(p.v / vP)));
        const kat = Math.round((Math.acos(ogranicz((-p.x * p.vx - p.y * p.vy) / (p.r * p.v), -1, 1)) * 180) / Math.PI);
        const blizej = faza > 0.5;
        $("li1").innerHTML = `Teraz ${c.rodzaj} ${blizej ? "zbliża się do" : "oddala się od"} ${c.do_}: kąt między <i>${litera}</i> i <i>v</i> to ${kat}°, więc prędkość <b>${blizej ? "rośnie" : "maleje"}</b>`;
      }
      if (widok === "predkosci") {
        odBrzegu("v", (100 * p.v) / vP, poV);
        const v = p.v / vP;
        const proc = (w) => `${liczba(100 * w, 0)}%`;
        if (dane.cialo === "R") {
          const km = V_ZIEMI / (2 * Math.PI);
          slupek(element, "s1", [[v, BARWY.v]], 1, `${liczba(p.v * km, 1)} km/s`);
          slupek(element, "s3", [[p.r, "#64748b"]], rA, jedn(p.r));
          slupek(element, "s2", [[1, BARWY.pole]], 1.2, "stały");
        } else {
          slupek(element, "s1", [[v, BARWY.v]], 1, proc(v));
          slupek(element, "s2", [[1, BARWY.pole]], 1, "100%");
          if (dane.cialo === "Chiron") slupek(element, "s3", [[v * v, BARWY.a]], 1, proc(v * v));
          else slupek(element, "s3", [[p.r, "#64748b"]], rA, proc(p.r / rA));
        }
      }
      if (widok === "porownanie") rysujWektor(element, "F", x, y, ...doCentrum(Math.max(20, 95 * (rP / p.r) ** 2)), true);
      if (widok === "energia") {
        odBrzegu("F", 50 * (4 / p.r) ** 2, doCentrum, true);
        const e = fizyka.satelita(rP, rA, p.r);
        for (const [id, w] of [["ptEk", e.Ek], ["ptEp", e.Ep]]) {
          $(id).setAttribute("cx", wyk.x + ulamek(faza + 0.5) * wyk.szer);
          $(id).setAttribute("cy", wyk.Y(w));
        }
      }
      if (widok === "przyspieszenia") {
        odBrzegu("F", 170 * (rP / p.r) ** 2, doCentrum, true);
        const mm = (r) => 5.93 / r ** 2; // GM_S/r² w mm/s², gdy r jest w au
        for (const [id, r, b] of [["s1", rP, "#eba49c"], ["s2", rA, "#eba49c"], ["s3", p.r, BARWY.F]]) slupek(element, id, [[mm(r), b]], mm(rP), liczba(mm(r)));
      }
      if (POLOS) $("zegar").textContent = `od P: ${liczba(faza * o.T, 1)} roku`;
      if (widok === "okres") {
        const kat = 2 * Math.PI * faza;
        $("pomocnicze").setAttribute("cx", x0 - o.a * skala * Math.cos(kat));
        $("pomocnicze").setAttribute("cy", y0 - o.a * skala * Math.sin(kat));
      }
      if (c.ziemia) {
        const kat = 2 * Math.PI * (widok === "okres" ? faza * o.T : lataZiemi);
        $("ziemia").setAttribute("cx", x0 - skala * Math.cos(kat));
        $("ziemia").setAttribute("cy", y0 - skala * Math.sin(kat));
      }
    }

    chwytanie($("scena"), $("cialo"), (q) => {
      trzyma = true;
      faza = o.faza(((q.x - x0) * zwrot) / skala, ((y0 - q.y) * zwrot) / skala);
    }, () => (trzyma = false));
    chwytanie($("scena"), $("raczka2"), (q) => {
      const [bylo, nowe] = [rA, ((x0 - q.x) * zwrot) / skala];
      ustaw("rP", nowe);
      if ("PA" in s) ustaw("PA", s.rP + bylo); // punkt A zostaje na miejscu
    });
    chwytanie($("scena"), $("raczka"), (q) => {
      const r = ((q.x - x0) * zwrot) / skala;
      ustaw(suwaki[1], "PA" in s ? r + s.rP : r);
    });
    const stan = sterowanie(element, suwaki, ustaw, wroc);
    wroc();
    petla((dt) => {
      const t = stan.stoi || trzyma ? 0 : dt / c.sek;
      faza = ulamek(faza + t / o.T);
      lataZiemi += t;
      rysuj();
    });
  },
};
