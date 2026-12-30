// Ciała na orbitach kołowych wokół jednego centrum: III prawo Keplera, prędkość, siła i praca silnika.
const fizyka = {
  okres: (r, M = 1) => Math.sqrt(r ** 3 / M),
  promien: (T) => Math.cbrt(T * T),
  ilorazPromieni: (T1, T2) => Math.cbrt((T1 / T2) ** 2),
  ilorazOkresow: (r1, r2) => Math.sqrt((r1 / r2) ** 3),
  // Promień w km i okres w dobach dają masę centrum w kg; prędkość w km/s.
  masa: (r, T) => (4 * Math.PI ** 2 * (r * 1e3) ** 3) / (6.674e-11 * (T * 86400) ** 2),
  predkosc: (r, T) => (2 * Math.PI * r) / (T * 86400),
  ilorazPredkosci: (r1, r2) => Math.sqrt(r2 / r1),
  ilorazSil: (rA, rB) => (rB / rA) ** 2,
  // Energie na orbicie kołowej w jednostkach GMm oraz praca silnika w jednostkach GMm/rA.
  energia: (r) => ({ Ek: 1 / (2 * r), Ep: -1 / r, E: -1 / (2 * r) }),
  praca: (rA, rB) => rA * (fizyka.energia(rB).E - fizyka.energia(rA).E),
};

const [CX, CY, WYS] = [214, 214, 428];
const V_I = 7.91; // pierwsza prędkość kosmiczna w km/s
const RZ = "<i>R</i><sub>Z</sub>";

const WIDOKI = {
  // Czerwiec 2023, 8.1: cztery księżyce, zmieniają się okresy.
  ksiezyce: {
    ciala: { I: ["Io", "#d9822b"], E: ["Europa", "#2f6fd0"], G: ["Ganimedes", "#0f9d77"], K: ["Kallisto", "#8b5cf6"] },
    centrum: ["Jowisz", 12, "#d8b48a"],
    skala: 43,
    sek: 2.2,
    suwaki: Object.fromEntries([["I", "Io"], ["E", "Europy"], ["G", "Ganimedesa"], ["K", "Kallisto"]].map(([n, o]) => ["T" + n, [`Okres ${o} ${dol("T", n)}`, 0.5, 10, 0.1, (x) => `${liczba(x, 1)} ×`]])),
    podpis: `Przeciągaj księżyce albo zmieniaj ich okresy (liczone w okresach Io z zadania). Z prawej okres w zależności od promienia orbity.`,
    promien: (s, n) => fizyka.promien(s["T" + n]),
    okres: (s, n) => s["T" + n],
    przesun: (n, r) => ["T" + n, fizyka.okres(r)],
    wykres: { xmax: 4.9, ymax: 10.8, osX: [], osY: [2, 4, 6, 8, 10].map((v) => [v, v]), opisX: "r", opisY: "T", y: (r) => fizyka.okres(r) },
    wyniki(s) {
      const kolejne = Object.keys(this.ciala).sort((a, b) => s["T" + a] - s["T" + b]);
      const napis = kolejne.map((n, i) => (i ? (s["T" + n] === s["T" + kolejne[i - 1]] ? " = " : " < ") : "") + dol("r", n)).join("");
      return [`Od najmniejszego promienia: <b>${napis}</b>`, `Z III prawa Keplera <i>T</i><sup>2</sup> jest proporcjonalne do <i>r</i><sup>3</sup>: im dłuższy okres, tym <b>większy promień</b>`];
    },
  },
  // Czerwiec 2023, 8.2: iloraz promieni z ilorazu okresów.
  promienie: {
    ciala: { I: ["Io", "#d9822b"], G: ["Ganimedes", "#0f9d77"] },
    centrum: ["Jowisz", 12, "#d8b48a"],
    skala: 43,
    sek: 2.2,
    suwaki: { TI: [`Okres Io ${dol("T", "I")}`, 0.5, 4, 0.1, (x) => `${liczba(x, 1)} ×`], TG: [`Okres Ganimedesa ${dol("T", "G")}`, 0.5, 10, 0.1, (x) => `${liczba(x, 1)} ×`] },
    podpis: "Przeciągaj księżyce albo zmieniaj ich okresy (liczone w okresach Io z zadania). Z prawej okres w zależności od promienia orbity.",
    promien: (s, n) => fizyka.promien(s["T" + n]),
    okres: (s, n) => s["T" + n],
    przesun: (n, r) => ["T" + n, fizyka.okres(r)],
    wykres: { xmax: 4.9, ymax: 10.8, osX: [1, 2, 3, 4].map((v) => [v, v]), osY: [2, 4, 6, 8, 10].map((v) => [v, v]), opisX: "r", opisY: "T", y: (r) => fizyka.okres(r), rzuty: true },
    wyniki(s) {
      const k = (s.TG / s.TI) ** 2;
      const [r, T] = ["r", "T"].map((a) => `${dol(a, "G")} / ${dol(a, "I")}`);
      return [
        `(${r})<sup>3</sup> = (${T})<sup>2</sup> = (${liczba(s.TG, 1)} / ${liczba(s.TI, 1)})<sup>2</sup> = <b>${krotko(k, 1)}</b>`,
        `${r} = <sup>3</sup>√${krotko(k, 1)} = <b>${liczba(fizyka.ilorazPromieni(s.TG, s.TI), 1)}</b>`,
        `Podczas jednego obiegu Ganimedesa Io okrąża Jowisza <b>${krotko(s.TG / s.TI, 1)} ×</b>`,
      ];
    },
  },
  // Czerwiec 2023, 8.3: masa Jowisza. Pozostałe księżyce z zasad oceniania 8.2 (promień w 10⁵ km, okres w dobach).
  masa: {
    ciala: { E: ["Europa", "#2f6fd0"] },
    centrum: ["Jowisz", 14, "#d8b48a"],
    skala: 20,
    sek: 1.7,
    suwaki: { rE: [`Promień orbity ${dol("r", "E")}`, 3, 10, 0.001, (x) => `${liczba(x, 3)} · 10<sup>5</sup> km`], TE: [`Okres obiegu ${dol("T", "E")}`, 1.5, 10, 0.001, (x) => `${liczba(x, 3)} doby`] },
    podpis: "Przeciągaj Europę albo punkt na wykresie. Linia pokazuje okresy na wszystkich orbitach wokół planety o obliczonej masie, a szare punkty to prawdziwe dane Io, Ganimedesa i Kallisto z zasad oceniania.",
    promien: (s) => s.rE,
    okres: (s) => s.TE,
    przesun: (n, r) => ["rE", r],
    wykres: { xmax: 20.5, ymax: 18, osX: [5, 10, 15, 20].map((v) => [v, v]), osY: [5, 10, 15].map((v) => [v, v]), opisX: "", opisY: "T, doby", y: (r, s) => s.TE * (r / s.rE) ** 1.5, inne: [["I", 4.218, 1.769], ["G", 10.7, 7.155], ["K", 18.83, 16.689]], podpisX: `r, 10<tspan dy="-7" style="font-size:72%">5</tspan><tspan dy="7"> km</tspan>` },
    uchwytWykresu: (r, T) => [["rE", r], ["TE", T]],
    strzalki: (s) => ({ F: 62, v: 62 }),
    wyniki(s) {
      const M = fizyka.masa(s.rE * 1e5, s.TE);
      return [
        `<i>v</i> = 2π${dol("r", "E")} / ${dol("T", "E")} = <b>${liczba(fizyka.predkosc(s.rE * 1e5, s.TE), 1)} km/s</b>`,
        `Siła grawitacji jest siłą dośrodkową: <i>GM</i> / ${dol("r", "E")}<sup>2</sup> = <i>v</i><sup>2</sup> / ${dol("r", "E")}`,
        `<i>M</i> = <i>v</i><sup>2</sup>${dol("r", "E")} / <i>G</i> = 4π<sup>2</sup>${dol("r", "E")}<sup>3</sup> / (<i>G</i>${dol("T", "E")}<sup>2</sup>) = <b>${naukowa(M, 2)} kg</b>`,
      ];
    },
    promienCentrum: (s) => ogranicz(14 * Math.cbrt(fizyka.masa(s.rE * 1e5, s.TE) / 1.9e27), 5, 34),
  },
  // Czerwiec 2024, 4.1: prędkość na orbicie i pierwsza prędkość kosmiczna.
  predkosc: {
    ciala: { D: ["D", "#0f9d77"] },
    centrum: ["Z", 20, "#9db7d6"],
    skala: 20,
    sek: 0.6,
    suwaki: { rD: [`Promień orbity ${dol("r", "D")}`, 2, 10, 0.1, (x) => `${liczba(x, 1)} ${RZ}`], M: ["Masa planety", 0.5, 2, 0.1, (x) => `${liczba(x, 1)} <i>M</i><sub>Z</sub>`] },
    podpis: `Przeciągaj satelitę D albo zmieniaj masę planety. Niebieska strzałka to prędkość ${dol("v", "I")} tuż nad powierzchnią. Z prawej prędkość w zależności od promienia orbity.`,
    promien: (s) => s.rD,
    okres: (s) => fizyka.okres(s.rD, s.M),
    przesun: (n, r) => ["rD", r],
    wykres: { xmax: 10.5, ymax: 12, osX: [1, 3, 5, 7, 9].map((v) => [v, v]), osY: [2, 4, 6, 8, 10].map((v) => [v, v]), opisX: "", opisY: "v, km/s", podpisX: `r / ${ind("R", "Z")}`, y: (r, s) => V_I * Math.sqrt(s.M / r), od: 1, rzuty: true, staly: 1 },
    strzalki: (s) => ({ v: 95 * Math.sqrt(s.M / s.rD) }),
    stala: (s) => 95 * Math.sqrt(s.M),
    wyniki(s) {
      const p = Math.sqrt(s.rD);
      const w = fizyka.ilorazPredkosci(s.rD, 1);
      return [
        `Siła grawitacji jest siłą dośrodkową: <i>mv</i><sup>2</sup> / <i>r</i> = <i>GMm</i> / <i>r</i><sup>2</sup>, więc <b><i>v</i> = √(<i>GM</i> / <i>r</i>)</b>`,
        `${dol("v", "D")} / ${dol("v", "I")} = √(${RZ} / ${dol("r", "D")}) = √(1 / ${krotko(s.rD, 1)}) = <b>${Math.abs(p - Math.round(p)) < 1e-9 ? `1 / ${Math.round(p)}` : liczba(w)}</b>`,
        `Masa planety zmienia obie prędkości tyle samo razy, więc <b>iloraz zostaje</b>`,
      ];
    },
  },
  // Czerwiec 2024, 4.2: iloraz okresów z ilorazu promieni.
  okresy: {
    ciala: { C: ["C", "#d9822b"], D: ["D", "#0f9d77"] },
    centrum: ["Z", 20, "#9db7d6"],
    skala: 20,
    sek: 0.6,
    suwaki: { rC: [`Promień orbity ${dol("r", "C")}`, 2, 10, 0.05, (x) => `${liczba(x)} ${RZ}`], rD: [`Promień orbity ${dol("r", "D")}`, 2, 10, 0.05, (x) => `${liczba(x)} ${RZ}`] },
    podpis: "Przeciągaj satelity. Z prawej okres obiegu w godzinach w zależności od promienia orbity.",
    promien: (s, n) => s["r" + n],
    okres: (s, n) => fizyka.okres(s["r" + n]),
    przesun: (n, r) => ["r" + n, r],
    wykres: { xmax: 10.5, ymax: 48, osX: [2, 4, 6, 8, 10].map((v) => [v, v]), osY: [10, 20, 30, 40].map((v) => [v, v]), opisX: "", opisY: "T, h", podpisX: `r / ${ind("R", "Z")}`, y: (r) => 1.408 * fizyka.okres(r), rzuty: true },
    wyniki(s) {
      const k = s.rC / s.rD;
      const T = `${dol("T", "C")} / ${dol("T", "D")}`;
      return [
        `(${T})<sup>2</sup> = (${dol("r", "C")} / ${dol("r", "D")})<sup>3</sup> = ${liczba(k, 3)}<sup>3</sup> = <b>${liczba(k ** 3, k < 1 ? 4 : 2)}</b>`,
        `${T} = √${liczba(k ** 3, k < 1 ? 4 : 2)} = <b>${liczba(fizyka.ilorazOkresow(s.rC, s.rD))}</b>`,
        `Podczas jednego obiegu D satelita C okrąża Ziemię <b>${liczba(1 / fizyka.ilorazOkresow(s.rC, s.rD), 1)} ×</b>`,
      ];
    },
  },
  // Grudzień 2024, 4.1: iloraz okresów, przyspieszenie dośrodkowe, masa satelity.
  ocena: {
    ciala: { A: ["S_A", "#d9822b"], B: ["S_B", "#0f9d77"] },
    centrum: ["Z", 17, "#9db7d6"],
    kratka: true,
    skala: 20.4,
    sek: 0.5,
    suwaki: { rA: [`Promień ${dol("r", "A")}`, 2, 6, 0.1, (x) => krotko(x, 1)], rB: [`Promień ${dol("r", "B")}`, 7, 10, 0.1, (x) => krotko(x, 1)], m: [`Masa satelity S<sub>B</sub>`, 0.5, 3, 0.1, (x) => `${liczba(x, 1)} <i>m</i>`] },
    podpis: "Przeciągaj satelity i zmieniaj masę S<sub>B</sub>. Z prawej okres w zależności od promienia orbity (w kratkach). Słupki porównują S<sub>B</sub> z danymi z zadania.",
    promien: (s, n) => s["r" + n],
    okres: (s, n) => fizyka.okres(s["r" + n]),
    przesun: (n, r) => ["r" + n, r],
    wykres: { xmax: 10.5, ymax: 34, osX: [3, 6, 9].map((v) => [v, v]), osY: [], opisX: "r", opisY: "T", y: (r) => fizyka.okres(r), rzuty: true },
    strzalki: (s, n) => (n === "B" ? { F: 70, v: 60 * Math.sqrt(9 / s.rB) } : {}),
    literaF: "a",
    slupki: [["s1", "Siła"], ["s2", "Przyspieszenie"], ["s3", "Prędkość"]],
    paski: (s) => [["s1", s.m * (9 / s.rB) ** 2, BARWY.F], ["s2", (9 / s.rB) ** 2, "#eba49c"], ["s3", Math.sqrt(9 / s.rB), BARWY.v]].map(([id, w, b]) => [id, w, b, 5, `${liczba(w)} ×`]),
    wyniki(s) {
      const k = (s.rB / s.rA) ** 3;
      return [
        `${dol("T", "B")} / ${dol("T", "A")} = √[(${dol("r", "B")} / ${dol("r", "A")})<sup>3</sup>] = √[(${krotko(s.rB, 1)} / ${krotko(s.rA, 1)})<sup>3</sup>] = <b>√${krotko(k, 1)}</b>`,
        `Jedyna siła działa ku środkowi okręgu, więc przyspieszenie S<sub>B</sub> jest <b>dośrodkowe</b>`,
        `Ile razy cięższy satelita, tyle razy większa siła, więc przyspieszenie i prędkość <b>nie zależą od masy</b>`,
      ];
    },
  },
  // Grudzień 2024, 4.2: siły grawitacji na dwóch orbitach.
  sila: {
    ciala: { A: ["S_A", "#d9822b"], B: ["S_B", "#0f9d77"] },
    centrum: ["Z", 17, "#9db7d6"],
    kratka: true,
    skala: 20.4,
    sek: 0.5,
    suwaki: { rA: [`Promień ${dol("r", "A")}`, 2.5, 6, 0.1, (x) => krotko(x, 1)], rB: [`Promień ${dol("r", "B")}`, 4, 10, 0.1, (x) => krotko(x, 1)], m: ["Masa satelitów", 0.5, 1.5, 0.1, (x) => `${liczba(x, 1)} <i>m</i>`] },
    podpis: "Przeciągaj satelity. Strzałki sił są w jednej skali. Z prawej siła w zależności od promienia orbity (w kratkach).",
    promien: (s, n) => s["r" + n],
    okres: (s, n) => fizyka.okres(s["r" + n]),
    przesun: (n, r) => ["r" + n, r],
    wykres: { xmax: 10.5, ymax: 2.3, osX: [3, 6, 9].map((v) => [v, v]), osY: [], opisX: "r", opisY: "F", y: (r, s) => s.m * (3 / r) ** 2, od: 2, rzuty: true },
    strzalki: (s, n) => ({ F: 58 * s.m * (3 / s["r" + n]) ** 2 }),
    literaF: "F",
    wyniki(s) {
      const k = fizyka.ilorazSil(s.rA, s.rB);
      return [
        `<i>F</i> = <i>G</i>${dol("M", "Z")}<i>m</i> / <i>r</i><sup>2</sup>, a masy są równe, więc o ilorazie sił decydują <b>tylko promienie</b>`,
        `${dol("F", "A")} / ${dol("F", "B")} = (${dol("r", "B")} / ${dol("r", "A")})<sup>2</sup> = (${krotko(s.rB, 1)} / ${krotko(s.rA, 1)})<sup>2</sup>, czyli <b>${dol("F", "A")} = ${krotko(k, 1)} ${dol("F", "B")}</b>`,
      ];
    },
  },
  // Grudzień 2024, 4.3: praca silnika przy przejściu na wyższą orbitę.
  praca: {
    ciala: { A: ["S_A", "#d9822b"] },
    centrum: ["Z", 17, "#9db7d6"],
    kratka: true,
    skala: 20.4,
    sek: 0.5,
    suwaki: { rA: [`Promień ${dol("r", "A")}`, 2, 4.5, 0.1, (x) => krotko(x, 1)], rB: [`Promień ${dol("r", "B")}`, 5, 10, 0.1, (x) => krotko(x, 1)] },
    podpis: `Przeciągaj punkty na orbitach. Przyjmujemy, że silnik działa słabo i długo, więc satelita oddala się po spirali; pomarańczowa strzałka to gazy z silnika. Z prawej energia w zależności od promienia (w kratkach). Słupki: zmiany do tej chwili w jednostkach <i>GM</i><sub>Z</sub><i>m</i> / ${dol("r", "A")}.`,
    slupki: [["s1", `Kinetyczna`], ["s2", `Potencjalna`], ["s3", "Praca silnika"]],
    wyniki(s) {
      const W = fizyka.praca(s.rA, s.rB);
      const j = `<i>GM</i><sub>Z</sub><i>m</i>`;
      return [
        `Na orbicie kołowej <i>v</i><sup>2</sup> = <i>GM</i><sub>Z</sub> / <i>r</i>, więc <i>E</i> = ½<i>mv</i><sup>2</sup> − ${j} / <i>r</i> = <b>−${j} / (2<i>r</i>)</b>`,
        `${dol("W", "AB")} = ${dol("E", "B")} − ${dol("E", "A")} = ${j} / (2${dol("r", "A")}) − ${j} / (2 · ${krotko(s.rB / s.rA)} ${dol("r", "A")}) = <b>${j} / (${krotko(1 / W)} ${dol("r", "A")})</b>`,
        `Energia kinetyczna maleje, ale potencjalna rośnie <b>dwa razy bardziej</b>: różnicę daje silnik`,
      ];
    },
  },
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const w = WIDOKI[dane.widok];
    const PRACA = dane.widok === "praca";
    const nazwy = Object.keys(w.suwaki);
    const ciala = Object.keys(w.ciala);
    const k = w.wykres;
    const u = k && uklad({ x: 472, y: 372, szer: 146, wys: 318, xmax: k.xmax, ymax: k.ymax });
    const wE = { X: (r) => 466 + 15 * r, Y: (e) => 150 - 370 * e }; // wykres energii: r w kratkach, energia w GMm na kratkę
    const barwaC = (n) => w.ciala[n][1];
    const podpisCiala = (n) => w.ciala[n][0].replace(/_(.)/, '<tspan dy="5" style="font-size:72%">$1</tspan>');
    const kratka = w.kratka ? `<path d="${[...Array(21).keys()].map((i) => (i - 10) * w.skala).map((d) => `M${CX + d} ${CY - 10 * w.skala}v${20 * w.skala}M${CX - 10 * w.skala} ${CY + d}h${20 * w.skala}`).join("")}" stroke="#e2e8ee"/>` : "";
    const wykres = PRACA
      ? `<path d="M${wE.X(0)} ${wE.Y(0)}H626M${wE.X(0)} 40V396" stroke="#1d2733" stroke-width="2.5"/>
         <path d="${[3, 6, 9].map((r) => `M${wE.X(r)} 40V396`).join("")}" stroke="#c3ccd6" stroke-dasharray="6 5"/>${[3, 6, 9].map((r) => `<text x="${wE.X(r)}" y="418" text-anchor="middle">${r}</text>`).join("")}<text x="${wE.X(0) - 14}" y="${wE.Y(0) + 6}" text-anchor="end">0</text><text x="636" y="${wE.Y(0) - 10}" text-anchor="end">r</text><text x="${wE.X(0) - 6}" y="26">energia</text>
         <path id="kEk" fill="none" stroke="${BARWY.a}" stroke-width="3.5"/><path id="kEp" fill="none" stroke="${BARWY.U}" stroke-width="3.5"/><path id="kE" fill="none" stroke="#1d2733" stroke-width="3.5"/>
         <path id="kW" stroke="${BARWY.pole}" stroke-width="7"/><path id="kPoziom" stroke="#64748b" stroke-width="2" stroke-dasharray="4 5"/>
         ${[["Ek", BARWY.a], ["Ep", BARWY.U], ["E", "#1d2733"]].map(([n, b]) => `<circle id="pt${n}" r="7" fill="${b}" stroke="#fff" stroke-width="2.5"/>`).join("")}
         ${[["kinetyczna", BARWY.a], ["mechaniczna", "#1d2733"], ["potencjalna", BARWY.U]].map(([o, b], i) => `<text x="626" y="${326 + 26 * i}" text-anchor="end" style="fill:${b}">${o}</text>`).join("")}`
      : `${u.osie(k.osX, k.osY, k.opisX, k.opisY)}${k.podpisX ? `<text x="636" y="420" text-anchor="end">${k.podpisX}</text>` : ""}
         <path id="krzywa" fill="none" stroke="#334155" stroke-width="3.5"/><path id="rzuty" stroke="#64748b" stroke-width="2" stroke-dasharray="3 5" fill="none"/>
         ${(k.inne || []).map(([n, r, T], i) => `<circle cx="${u.X(r)}" cy="${u.Y(T)}" r="6" fill="#94a3b8" stroke="#fff" stroke-width="2"/><text x="${u.X(r) + (i ? -10 : 10)}" y="${u.Y(T) + (i ? -8 : 16)}" text-anchor="${i ? "end" : "start"}" style="fill:#64748b">${n}</text>`).join("")}
         ${k.staly ? `<circle id="ptStaly" r="7" fill="${BARWY.v}" stroke="#fff" stroke-width="2.5"/>` : ""}
         ${ciala.map((n) => `<circle id="pt${n}" r="8" fill="${barwaC(n)}" stroke="#fff" stroke-width="3"/>`).join("")}
         ${w.uchwytWykresu ? uchwyt("raczka", barwaC(ciala[0])) : ""}`;
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Ciała na orbitach kołowych i wykres">
        <rect width="640" height="${WYS}" fill="#fff"/>${kratka}
        ${ciala.map((n) => `<circle id="o${n}" cx="${CX}" cy="${CY}" fill="none" stroke="#64748b" stroke-width="2"/>`).join("")}
        ${PRACA ? `<circle id="oB" cx="${CX}" cy="${CY}" fill="none" stroke="#64748b" stroke-width="2"/><path id="slad" fill="none" stroke="#d9822b" stroke-width="3" opacity="0.6"/>` : ""}
        <circle id="centrum" cx="${CX}" cy="${CY}" r="${w.centrum[1]}" fill="${w.centrum[2]}"/>
        <text x="${CX}" y="${w.centrum[0] === "Z" ? CY + 7 : CY + 34}" text-anchor="middle">${w.centrum[0]}</text>
        ${w.stala ? wektor("vI", BARWY.v, ind("v", "I")) : ""}
        ${ciala.map((n) => `<path id="r${n}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 5"/>`).join("")}
        ${ciala.map((n) => wektor("F" + n, BARWY.F, w.literaF || "F") + wektor("v" + n, w.stala ? BARWY.a : BARWY.v, w.stala ? ind("v", n) : "v")).join("")}
        ${PRACA ? '<path id="plomien" fill="#f97316" stroke="#f97316" stroke-width="5"/>' : ""}
        ${ciala.map((n) => `<g id="c${n}" ${PRACA ? "" : 'class="chwyt"'}><circle r="26" fill="transparent"/><circle r="9" fill="${barwaC(n)}" stroke="#fff" stroke-width="2"/></g>`).join("")}
        ${ciala.map((n) => `<text id="n${n}" text-anchor="middle">${podpisCiala(n)}</text>`).join("")}
        ${PRACA ? raczka("raczka") + raczka("raczka2") : ""}
        ${wykres}
      </svg></div>
      <p class="podpis">${w.podpis}</p>
      <div class="suwaki">${nazwy.map((n) => suwak(n, ...w.suwaki[n].slice(0, 4))).join("")}</div>
      ${w.slupki ? slupki(w.slupki) : ""}
      <ul class="wartosci">${[0, 1, 2].map((i) => `<li id="li${i}"></li>`).join("")}</ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let s, fazy, chwycone = null, czas = 1;

    function ustaw(nazwa, wartosc) {
      const [, od, do_, krok] = w.suwaki[nazwa];
      s[nazwa] = +ogranicz(Math.round(wartosc / krok) * krok, od, do_).toFixed(4);
      opisz();
    }
    function wroc() {
      s = Object.fromEntries(nazwy.map((n) => [n, dane[n]]));
      fazy = Object.fromEntries(ciala.map((n, i) => [n, (dane.fazy || [0.1, 0.35, 0.62, 0.85])[i]]));
      opisz();
    }
    const sciezkaFunkcji = (f, od, do_, X, Y, max) => {
      const p = [...Array(61).keys()].map((i) => od + ((do_ - od) * i) / 60).map((r) => [r, f(r)]).filter(([, y]) => y <= max);
      return p.map(([r, y], i) => `${i ? "L" : "M"}${X(r)} ${Y(y)}`).join("");
    };

    function opisz() {
      for (const n of nazwy) {
        $(n).value = s[n];
        $("w" + n).innerHTML = w.suwaki[n][4](s[n]);
      }
      if (PRACA) {
        $("oA").setAttribute("r", s.rA * w.skala);
        $("oB").setAttribute("r", s.rB * w.skala);
        const q = Math.SQRT1_2 * w.skala;
        $("raczka").setAttribute("transform", `translate(${CX + s.rB * q} ${CY + s.rB * q})`);
        $("raczka2").setAttribute("transform", `translate(${CX + s.rA * q} ${CY + s.rA * q})`);
        for (const n of ["Ek", "Ep", "E"]) $("k" + n).setAttribute("d", sciezkaFunkcji((r) => fizyka.energia(r)[n], 1.6, 10.4, wE.X, wE.Y, 9));
      } else {
        for (const n of ciala) {
          const r = w.promien(s, n);
          $("o" + n).setAttribute("r", r * w.skala);
          $("pt" + n).setAttribute("cx", u.X(r));
          $("pt" + n).setAttribute("cy", u.Y(k.y(r, s)));
        }
        $("krzywa").setAttribute("d", sciezkaFunkcji((r) => k.y(r, s), k.od || 0, k.xmax, u.X, u.Y, k.ymax));
        const punkty = [...ciala.map((n) => w.promien(s, n)), ...(k.staly ? [k.staly] : [])];
        $("rzuty").setAttribute("d", k.rzuty ? punkty.map((r) => `M${u.X(0)} ${u.Y(k.y(r, s))}H${u.X(r)}V${u.Y(0)}`).join("") : "");
        if (k.staly) {
          $("ptStaly").setAttribute("cx", u.X(k.staly));
          $("ptStaly").setAttribute("cy", u.Y(k.y(k.staly, s)));
          rysujWektor(element, "vI", CX, CY - w.skala, w.stala(s), 0);
        }
        if (w.uchwytWykresu) $("raczka").setAttribute("transform", `translate(${u.X(s.rE)} ${u.Y(s.TE)})`);
        if (w.promienCentrum) $("centrum").setAttribute("r", w.promienCentrum(s));
        if (w.paski) for (const [id, x, b, max, opis] of w.paski(s)) slupek(element, id, [[x, b]], max, opis);
      }
      w.wyniki(s).forEach((t, i) => ($("li" + i).innerHTML = t));
      if (w.wyniki(s).length < 3) $("li2").hidden = true;
    }

    // Ciało w odległości r od centrum; faza 0 to położenie nad centrum, ruch zgodny z ruchem wskazówek zegara.
    function postaw(n, r, faza, F, v) {
      const kat = 2 * Math.PI * faza;
      const [a, b] = [Math.sin(kat), -Math.cos(kat)];
      const [x, y] = [CX + a * r * w.skala, CY + b * r * w.skala];
      $("c" + n).setAttribute("transform", `translate(${x} ${y})`);
      const szer = w.ciala[n][0].length * (w.ciala[n][0].includes("_") ? 3.5 : 5);
      const strona = r * w.skala > 150 ? -1 : 1; // podpisy dużych orbit do środka, żeby zostały na rysunku
      // Przy strzałkach podpis dużej orbity stoi za ciałem, żeby ich nie zasłaniał.
      if (F && strona < 0) ustawTekst($("n" + n), x - a * 12 + b * (18 + szer), y - b * 12 - a * 26 + 6);
      else ustawTekst($("n" + n), x + strona * a * (16 + szer), y + strona * b * 24 + 6);
      $("r" + n).setAttribute("d", F ? `M${x} ${y}L${CX} ${CY}` : "");
      rysujWektor(element, "F" + n, x - 10 * a, y - 10 * b, -a * F, -b * F, true);
      rysujWektor(element, "v" + n, x - 10 * b, y + 10 * a, -b * v, a * v);
      return [x, y, a, b];
    }

    // Cykl przejścia między orbitami: 2 s na orbicie A, 6 s pracy silnika, 3 s na orbicie B.
    let kat = 0.1, slad = [];
    function przejscie(dt) {
      czas += dt;
      if (czas > 11) [czas, slad] = [0, []];
      const t = ogranicz((czas - 2) / 6, 0, 1);
      const r = s.rA + (s.rB - s.rA) * t * t * (3 - 2 * t);
      kat += dt / (w.sek * fizyka.okres(r));
      const [x, y, a, b] = postaw("A", r, kat, 0, 62 * Math.sqrt(3 / r));
      const pali = t > 0 && t < 1;
      if (pali && dt) slad.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
      $("slad").setAttribute("d", slad.length > 1 ? "M" + slad.join("L") : "");
      strzalka($("plomien"), x + b * 10, y - a * 10, pali ? b * 20 : 0, pali ? -a * 20 : 0);
      const [e0, e] = [fizyka.energia(s.rA), fizyka.energia(r)];
      for (const n of ["Ek", "Ep", "E"]) {
        $("pt" + n).setAttribute("cx", wE.X(r));
        $("pt" + n).setAttribute("cy", wE.Y(e[n]));
      }
      $("kPoziom").setAttribute("d", `M${wE.X(s.rA)} ${wE.Y(e0.E)}H${wE.X(r)}`);
      $("kW").setAttribute("d", `M${wE.X(r)} ${wE.Y(e0.E)}V${wE.Y(e.E)}`);
      for (const [id, n, b] of [["s1", "Ek", BARWY.a], ["s2", "Ep", BARWY.U], ["s3", "E", BARWY.pole]]) {
        const d = s.rA * (e[n] - e0[n]);
        slupek(element, id, [[d, b]], 0.9, `${d > 0.0005 ? "+" : ""}${liczba(Math.abs(d) < 0.0005 ? 0 : d)}`);
      }
    }

    if (PRACA) {
      const promien = (q) => Math.hypot(q.x - CX, q.y - CY) / w.skala;
      chwytanie($("scena"), $("raczka"), (q) => ustaw("rB", promien(q)));
      chwytanie($("scena"), $("raczka2"), (q) => ustaw("rA", promien(q)));
    } else {
      for (const n of ciala)
        chwytanie($("scena"), $("c" + n), (q) => {
          chwycone = n;
          fazy[n] = ulamek(Math.atan2(q.x - CX, CY - q.y) / (2 * Math.PI));
          ustaw(...w.przesun(n, Math.hypot(q.x - CX, q.y - CY) / w.skala));
        }, () => (chwycone = null));
      if (w.uchwytWykresu) chwytanie($("scena"), $("raczka"), (q) => w.uchwytWykresu(u.zX(q.x), u.zY(q.y)).forEach(([n, x]) => ustaw(n, x)));
    }
    const stan = sterowanie(element, nazwy, ustaw, wroc);
    wroc();
    petla((dt) => {
      if (stan.stoi) dt = 0;
      if (PRACA) return przejscie(dt);
      for (const n of ciala) {
        if (n !== chwycone) fazy[n] += dt / (w.sek * w.okres(s, n));
        const f = w.strzalki ? w.strzalki(s, n) : {};
        postaw(n, w.promien(s, n), fazy[n], f.F || 0, f.v || 0);
      }
    });
  },
};
