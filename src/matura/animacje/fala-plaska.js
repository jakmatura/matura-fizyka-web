// Ultradźwiękowa fala płaska (maj 2026, zadania 4.1–4.3). Czas w ms, odległości w długościach fali.
const fizyka = {
  okres: (dt, N) => dt / N,
  czestotliwosc: (dt, N) => (1000 * N) / dt, // w hercach, gdy dt w ms
  kulista: (r, rb) => (rb / r) ** 2, // natężenie fali kulistej względem miejsca rb
  // Zasada Huygensa: zespolona amplituda w punkcie (x, y) za szczeliną szerokości d; wszystko w długościach fali.
  zaSzczelina(x, y, d) {
    const n = Math.max(3, Math.ceil(6 * d));
    let [re, im] = [0, 0];
    for (let i = 0; i < n; i++) {
      const dy = y - ((i + 0.5) / n - 0.5) * d;
      const r = Math.hypot(x, dy);
      const a = (1 + x / r) / 2 / Math.sqrt(r + 0.05) / n;
      re += a * Math.cos(2 * Math.PI * r);
      im += a * Math.sin(2 * Math.PI * r);
    }
    return [re, im];
  },
};

function czestotliwosc(element, dane) {
  const [X0, LX] = [84, 54]; // odcinek a i długość fali w pikselach
  const suwaki = { dt: [`Czas Δ${dol("t", "ab")}`, 0.03, 0.15, 0.01], N: ["Liczba długości fali", 3, 9, 1] };
  let u = 0; // liczba okresów od wyjścia z a
  const $ = rama(element, {
    wys: 290,
    opis: "Fala płaska biegnąca od odcinka a do odcinka b",
    svg: `<rect y="40" width="640" height="186" fill="#e3e7ec"/><path id="fronty" stroke="#64748b" stroke-width="2.5"/><path id="front" stroke="${SILY.s}" stroke-width="6"/>
      <path d="M${X0} 40V226" stroke="${SILY.g}" stroke-width="3" stroke-dasharray="7 5"/><path id="lb" stroke="${SILY.g}" stroke-width="3" stroke-dasharray="7 5"/><text x="${X0}" y="30" text-anchor="middle" font-style="italic">a</text><text id="nb" y="30" text-anchor="middle" font-style="italic">b</text>
      <path id="miarki" stroke="#1d2733" stroke-width="2"/><text id="ile" y="278" text-anchor="middle"></text>`,
    legenda: [[SILY.s, "powierzchnia falowa, którą śledzimy"], [SILY.g, "miejsca <i>a</i> i <i>b</i>"]],
    podpis: "Czerwona powierzchnia falowa rusza z <i>a</i>. Po każdym okresie jest o jedną długość fali dalej. Kreski pod rysunkiem to długości fali między <i>a</i> i <i>b</i>. Ruch jest zwolniony około 50 tysięcy razy.",
    suwaki,
    slupki: [["s1", "Czas od <i>a</i>"]],
  });
  prowadz(element, {
    suwaki, dane,
    powrot: () => { u = 0; },
    opisz(s) {
      const T = fizyka.okres(s.dt, s.N);
      const f = fizyka.czestotliwosc(s.dt, s.N);
      const XB = X0 + LX * s.N;
      $("wdt").textContent = `${liczba(s.dt)} ms`;
      $("wN").textContent = s.N;
      $("lb").setAttribute("d", `M${XB} 40V226`);
      $("nb").setAttribute("x", XB);
      $("miarki").setAttribute("d", Array.from({ length: s.N }, (_, i) => wymiar(X0 + LX * i, 246, X0 + LX * (i + 1), 246)).join(""));
      $("ile").setAttribute("x", (X0 + XB) / 2);
      $("ile").innerHTML = `${s.N} · ${ind("λ", "1")}`;
      if (u > s.N) u = 0;
      $("li1").innerHTML = `Między <i>a</i> i <i>b</i> mieści się ${s.N} długości fali. Jedną długość fala przebywa w czasie jednego okresu, więc Δ${dol("t", "ab")} = ${s.N}<i>T</i>`;
      $("li2").innerHTML = `<i>T</i> = ${liczba(s.dt)} ms/${s.N} ≈ ${liczba(T, 5)} ms ≈ ${naukowa(T / 1000, 2).replace("-", "−")} s`;
      $("li3").innerHTML = `<i>f</i> = 1/<i>T</i> = ${s.N}/(${liczba(s.dt)} · 10<sup>−3</sup> s) ≈ <b>${naukowa(f, 2)} Hz</b>, czyli około ${Math.round(f / 1000)} kHz${s.N === 9 && s.dt === dane.dt ? " ≈ <b>1,3 · 10<sup>5</sup> Hz</b>" : ""}`;
    },
    rysuj(s) {
      const d = [];
      for (let x = X0 + LX * ((u % 1) - 2); x < 640; x += LX) if (x > 0) d.push(`M${przytnij(x)} 40V226`);
      $("fronty").setAttribute("d", d.join(""));
      const k = Math.min(u, s.N);
      $("front").setAttribute("d", `M${przytnij(X0 + LX * k)} 40V226`);
      slupek(element, "s1", [[(k / s.N) * s.dt, SILY.s]], s.dt, `${liczba((k / s.N) * s.dt, 3)} ms`);
      $("li0").innerHTML = `Minęło okresów: <b>${Math.floor(k + 1e-6)}</b> z ${s.N}`;
    },
    krok(dt, s) {
      u += (dt * 0.022) / fizyka.okres(s.dt, s.N);
      if (u > s.N + 1) u = 0;
    },
  });
}

function natezenie(element, dane) {
  const [X0, LX, N, Y, RA] = [84, 54, 9, 150, 2]; // fala kulista: źródło o dwie długości fali na lewo od a
  const suwaki = { x: ["Miejsce między <i>a</i> i <i>b</i>", 0, 1, 0.05] };
  let [u, plaska] = [0, true];
  const XB = X0 + LX * N;
  const XZ = X0 - LX * RA + 40;
  const $ = rama(element, {
    wys: 290,
    opis: "Porównanie natężenia fali w dwóch miejscach",
    svg: `<defs><clipPath id="kadr"><rect y="40" width="640" height="220"/></clipPath></defs><rect y="40" width="640" height="220" fill="#e3e7ec"/><g id="fronty" fill="none" stroke="${SILY.v}" stroke-width="3" clip-path="url(#kadr)"></g>
      <path d="M${X0} 40V260M${XB} 40V260" stroke="${SILY.g}" stroke-width="3" stroke-dasharray="7 5"/><text x="${X0}" y="30" text-anchor="middle" font-style="italic">a</text><text x="${XB}" y="30" text-anchor="middle" font-style="italic">b</text>
      <path id="zakres" stroke="#1d2733" stroke-width="3"/><circle id="pb" cx="${XB}" r="10" fill="${SILY.g}" stroke="#fff" stroke-width="2"/><g id="px" class="chwyt"><rect x="-30" y="40" width="60" height="220" fill="transparent"/><circle id="kx" r="10" fill="${SILY.s}" stroke="#fff" stroke-width="2"/></g>`,
    przyciski: '<button id="bplaska">Fala płaska</button><button id="bkulista">Fala kulista</button>',
    legenda: [[SILY.s, "wybrane miejsce"], [SILY.g, "miejsce <i>b</i>"]],
    podpis: "Przeciągnij czerwony punkt. Punkty pokazują wielkość drgań ośrodka, a czarne kreski ich zakres. Fala kulista jest tu tylko dla porównania: jej źródło ustawiliśmy sami, blisko odcinka <i>a</i>.",
    suwaki,
    slupki: [["s1", "Tutaj"], ["s2", "W miejscu <i>b</i>"]],
  });
  const { ustaw, odnow } = prowadz(element, {
    suwaki, dane,
    powrot: () => { plaska = true; u = 0; },
    opisz(s) {
      const X = X0 + LX * N * s.x;
      const I = plaska ? 1 : fizyka.kulista(X - XZ, XB - XZ);
      const A = 22 * Math.sqrt(Math.min(I, 16));
      $("wx").textContent = s.x === 0.5 ? "w połowie" : s.x === 0 ? "w a" : s.x === 1 ? "w b" : `${Math.round(100 * s.x)}%`;
      $("px").setAttribute("transform", `translate(${X} 0)`);
      $("zakres").setAttribute("d", `M${X} ${Y - A}v${2 * A}M${X - 9} ${Y - A}h18M${X - 9} ${Y + A}h18M${XB} ${Y - 22}v44M${XB - 9} ${Y - 22}h18M${XB - 9} ${Y + 22}h18`);
      $("bplaska").setAttribute("aria-pressed", plaska);
      $("bkulista").setAttribute("aria-pressed", !plaska);
      const Imax = plaska ? 1.5 : fizyka.kulista(X0 - XZ, XB - XZ);
      slupek(element, "s1", [[I, SILY.s]], Imax, `${krotko(I, 1)}`);
      slupek(element, "s2", [[1, SILY.g]], Imax, "1");
      $("li0").innerHTML = plaska ? "Fala płaska: wszędzie drgania są takie same, więc natężenie jest <b>takie samo</b>" : `Fala kulista rozchodzi się na coraz większą powierzchnię. Tutaj jej natężenie jest ${razy(I)} większe niż w <i>b</i>. <b>To nie jest fala z zadania</b>`;
      $("li1").innerHTML = `Natężenie fali jest proporcjonalne do kwadratu amplitudy`;
      $("li2").innerHTML = `W zadaniu fala płaska ma ustaloną amplitudę, a pochłanianie pomijamy. Każdy punkt ośrodka drga z tą samą amplitudą`;
      $("li3").innerHTML = `W połowie drogi między <i>a</i> i <i>b</i> natężenie jest więc takie samo jak w <i>b</i>. Odpowiedź: <b>D</b>`;
    },
    rysuj(s) {
      const d = [];
      for (let r = LX * (u % 1) - (plaska ? LX : 0); r < 760; r += LX) {
        const x = (plaska ? X0 - LX : XZ) + r;
        if (plaska) { if (x > 0 && x < 640) d.push(`<path d="M${przytnij(x)} 40V260"/>`); }
        else if (r > 6) d.push(`<path d="${luk(XZ, Y, r, -1.5, 0) + luk(XZ, Y, r, 0, 1.5)}" opacity="${Math.min(1, 130 / r).toFixed(3)}"/>`);
      }
      $("fronty").innerHTML = d.join("");
      const drg = (x) => { const k = (x - (plaska ? X0 : XZ)) / LX; return Math.cos(2 * Math.PI * (u - k)); };
      const X = X0 + LX * N * s.x;
      const A = 22 * Math.sqrt(plaska ? 1 : Math.min(16, fizyka.kulista(X - XZ, XB - XZ)));
      $("kx").setAttribute("cy", Y - A * drg(X));
      $("pb").setAttribute("cy", Y - 22 * drg(XB));
    },
    krok: (dt) => { u += 0.6 * dt; },
  });
  for (const [id, p] of [["bplaska", true], ["bkulista", false]]) $(id).addEventListener("click", () => { plaska = p; odnow(); });
  chwytanie($("scena"), $("px"), (p) => ustaw("x", (p.x - X0) / (LX * N)));
}

function szczelina(element, dane) {
  const [XP, WYS, L0, SK] = [210, 330, 30, 4]; // przeszkoda, wysokość, długość fali w pikselach, piksele rysunku na punkt obrazu
  const suwaki = { d: ["Szerokość szczeliny", 0.3, 6, 0.1], l: ["Długość fali", 0.6, 1.6, 0.1] };
  let u = 0;
  const [W, H] = [640 / SK, Math.ceil(WYS / SK)];
  const $ = rama(element, {
    wys: WYS,
    opis: "Fala płaska przechodząca przez szczelinę w przeszkodzie",
    tlo: `<canvas id="obraz" width="${W}" height="${H}" style="position:absolute;inset:0;width:100%;height:100%"></canvas>`,
    svg: `<path id="fronty" stroke="#1d2733" stroke-width="2"/><path id="sciana" stroke="#8a3b12" stroke-width="10"/><path id="lukl" fill="none" stroke="#1d2733" stroke-width="2"/>`,
    podpis: "Jasne pasy za przeszkodą to grzbiety fali, a ciemne to doliny. Obraz liczymy z zasady Huygensa: każdy punkt szczeliny wysyła falę kulistą. Linie to powierzchnie falowe co jedną długość fali. Za szczeliną rysujemy je tylko wtedy, gdy jest wąska.",
    suwaki,
  });
  const ctx = $("obraz").getContext("2d");
  const obraz = ctx.createImageData(W, H);
  let pole = null;
  prowadz(element, {
    suwaki, dane,
    powrot: () => { u = 0; },
    opisz(s) {
      const L = L0 * s.l;
      const D = s.d * L0; // szerokość szczeliny w pikselach
      $("wd").textContent = `${krotko(s.d / s.l, 1)} λ`;
      $("wl").textContent = `${Math.round(100 * s.l)}%`;
      $("sciana").setAttribute("d", `M${XP} 0V${WYS / 2 - D / 2}M${XP} ${WYS / 2 + D / 2}V${WYS}`);
      pole = new Float32Array(2 * W * H);
      let najw = 0;
      for (let j = 0; j < H; j++) {
        for (let i = 0; i < W; i++) {
          const x = ((i + 0.5) * SK - XP) / L;
          const [re, im] = x > 0 ? fizyka.zaSzczelina(x, ((j + 0.5) * SK - WYS / 2) / L, D / L) : [Math.cos(2 * Math.PI * x), Math.sin(2 * Math.PI * x)];
          pole.set([re, im], 2 * (j * W + i));
          if (x > 1.5) najw = Math.max(najw, Math.hypot(re, im));
        }
      }
      // Obraz za szczeliną rozjaśniamy, a słabnięcie z odległością łagodzimy, żeby kształt było widać do końca.
      for (let k = 0; k < W * H; k++) {
        if (((k % W) + 0.5) * SK < XP) continue;
        const m = Math.hypot(pole[2 * k], pole[2 * k + 1]) / najw;
        const g = m ? Math.min(1, m ** 0.6) / (m * najw) : 0;
        pole[2 * k] *= g;
        pole[2 * k + 1] *= g;
      }
      const k = s.d / s.l;
      $("li0").innerHTML = k <= 1 ? "Szczelina jest wąska: za nią fala rozchodzi się <b>we wszystkie strony</b>, a jej powierzchnie to półokręgi" : k < 3 ? "Szczelina jest szersza od długości fali: fala coraz mniej rozchodzi się na boki" : "Szeroka szczelina: środkowa część fali biegnie <b>prawie prosto</b>, a wygina się tylko na brzegach. To inna sytuacja niż w zadaniu";
      $("li1").innerHTML = `To dyfrakcja. Jest tym wyraźniejsza, im węższa jest szczelina w porównaniu z długością fali`;
      $("li2").innerHTML = `Za przeszkodą jest ten sam ośrodek, więc prędkość i długość fali się nie zmieniają. Odstępy między półokręgami są <b>równe i takie same</b> jak między liniami przed przeszkodą`;
      $("li3").innerHTML = `Takie półokręgi w równych odstępach są na <b>rysunku A</b>. Na rysunku B odstępy rosną, a na C i D fala nie rozchodzi się na boki`;
    },
    rysuj(s) {
      const L = L0 * s.l;
      const [c, z] = [Math.cos(2 * Math.PI * u), Math.sin(2 * Math.PI * u)];
      for (let k = 0; k < W * H; k++) {
        const v = (pole[2 * k] * c + pole[2 * k + 1] * z) * 0.5 + 0.5;
        obraz.data.set([90 + 150 * v, 130 + 115 * v, 175 + 78 * v, 255], 4 * k);
      }
      ctx.putImageData(obraz, 0, 0);
      const d = [];
      for (let x = XP - L * (1 - (u % 1)); x > 0; x -= L) d.push(`M${przytnij(x)} 0V${WYS}`);
      $("fronty").setAttribute("d", d.join(""));
      const q = [];
      if (s.d / s.l <= 1) for (let r = L * (u % 1); r < 520; r += L) if (r > 8) q.push(luk(XP, WYS / 2, +r.toFixed(1), -Math.PI / 2, 0) + luk(XP, WYS / 2, +r.toFixed(1), 0, Math.PI / 2));
      $("lukl").setAttribute("d", q.join(""));
    },
    krok: (dt) => { u += 0.5 * dt; },
  });
}

const start = (element, dane) => ({ czestotliwosc, natezenie, szczelina })[dane.widok](element, dane);

const ANIMACJA = { fizyka, start };
