// Głośniki jako źródła fal kulistych (maj 2025, zadanie 4). Moc w mW, odległości w m, natężenie w μW/m², częstotliwość w Hz.
const fizyka = {
  natezenie: (P, r) => (1000 * P) / (4 * Math.PI * r * r),
  dlugosc: (v, f) => v / f,
  roznica: (r1, r2, l) => Math.abs(r2 - r1) / l, // różnica dróg w długościach fali
  amplituda: (x) => Math.abs(2 * Math.cos(Math.PI * x)), // suma dwóch fal o amplitudzie 1
};

const glosnik = (x, y, n) => `<path d="M${x - 24} ${y - 10}h12l16 -13v46l-16 -13h-12Z" fill="#475569"/><text x="${x - 14}" y="${y - 30}" text-anchor="middle">${n}</text>`;

function natezenieDzwieku(element, dane) {
  const [GX, GY, M] = [54, 116, 27]; // głośnik i piksele na metr
  const suwaki = { P: ["Energia w ciągu sekundy", 20, 60, 5], r: ["Odległość od głośnika", 5, 20, 0.5] };
  const w = uklad({ x: GX, y: 424, szer: 20 * M, wys: 166, xmax: 20, ymax: 200 });
  let t = 0;
  const IX = dol("I", "X");
  const $ = rama(element, {
    wys: 474,
    opis: "Fala kulista wysyłana przez głośnik i wykres natężenia dźwięku",
    svg: `<defs><clipPath id="kadr"><rect width="640" height="226"/></clipPath></defs><g id="fale" fill="none" stroke="${SILY.v}" stroke-width="2.5" clip-path="url(#kadr)"></g>
      <path id="kula" fill="none" stroke="${SILY.s}" stroke-width="4" clip-path="url(#kadr)"/><path id="odcinek" stroke="#1d2733" stroke-width="2" stroke-dasharray="6 5"/>
      ${glosnik(GX, GY, "G1")}${uchwyt("punktX", SILY.s)}<text id="nX" text-anchor="middle" font-style="italic">X</text>
      ${w.osie([5, 10, 15, 20].map((r) => [r, r]), [50, 100, 150].map((i) => [i, i]), "", '<tspan font-style="italic">I</tspan>, μW/m²')}<text x="618" y="468" text-anchor="end"><tspan font-style="italic">r</tspan>, m</text>
      <path id="krzywa" fill="none" stroke="${SILY.s}" stroke-width="3.5"/><circle id="punkt" r="8" fill="${SILY.s}" stroke="#fff" stroke-width="2"/>`,
    legenda: [[SILY.v, "fala dźwiękowa"], [SILY.s, "kula przechodząca przez <i>X</i>"]],
    podpis: "Przeciągnij punkt <i>X</i>. Linie fali bledną, bo ta sama energia rozkłada się na coraz większą kulę. Punkt na wykresie jest dokładnie pod punktem <i>X</i>. Odstępy między liniami fali nie są w skali.",
    suwaki,
    slupki: [["s1", "Pole kuli"], ["s2", `${IX}, μW/m²`]],
  });
  const { ustaw } = prowadz(element, {
    suwaki, dane,
    opisz(s) {
      const I = fizyka.natezenie(s.P, s.r);
      const S = 4 * Math.PI * s.r ** 2;
      const X = GX + M * s.r;
      $("wP").textContent = `${s.P} mJ`;
      $("wr").textContent = `${krotko(s.r, 1)} m`;
      $("kula").setAttribute("d", luk(GX, GY, M * s.r, -Math.PI / 2, 0) + luk(GX, GY, M * s.r, 0, Math.PI / 2));
      $("odcinek").setAttribute("d", `M${GX} ${GY}H${X}`);
      $("punktX").setAttribute("transform", `translate(${X} ${GY})`);
      $("nX").setAttribute("x", X + (s.r > 19 ? -20 : 20));
      $("nX").setAttribute("y", GY - 14);
      $("krzywa").setAttribute("d", "M" + Array.from({ length: 81 }, (_, i) => 3 + (17 * i) / 80).filter((r) => fizyka.natezenie(s.P, r) <= 200).map((r) => `${przytnij(w.X(r))} ${przytnij(w.Y(fizyka.natezenie(s.P, r)))}`).join("L"));
      $("punkt").setAttribute("cx", w.X(s.r));
      $("punkt").setAttribute("cy", w.Y(I));
      slupek(element, "s1", [[S, "#94a3b8"]], 5100, `${Math.round(S)} m²`);
      slupek(element, "s2", [[I, SILY.s]], 195, liczba(I, 1));
      $("li0").innerHTML = `Dwa razy dalej pole kuli jest cztery razy większe, więc natężenie jest cztery razy mniejsze`;
      $("li1").innerHTML = `Natężenie to energia, która w ciągu sekundy przechodzi przez metr kwadratowy: <i>I</i> = <i>E</i>/(Δ<i>t</i> · <i>S</i>)`;
      $("li2").innerHTML = `Fala rozchodzi się tak samo we wszystkich kierunkach, więc <i>S</i> = 4π<i>r</i><sup>2</sup> = 4 · 3,14 · (${krotko(s.r, 1)} m)<sup>2</sup> ≈ ${Math.round(S)} m<sup>2</sup>`;
      $("li3").innerHTML = `${IX} = ${s.P} · 10<sup>−3</sup> J/(1 s · ${Math.round(S)} m<sup>2</sup>) ≈ <b>${naukowa(I * 1e-6, 1).replace("-", "−")} W/m<sup>2</sup></b>`;
    },
    rysuj(s) {
      const d = [];
      for (let r = ((t * 60) % 42) + 12; r < 600; r += 42) d.push(`<path d="${luk(GX, GY, r, -Math.PI / 2, 0) + luk(GX, GY, r, 0, Math.PI / 2)}" opacity="${Math.min(0.9, (60 * Math.sqrt(s.P / 40)) / r).toFixed(3)}"/>`);
      $("fale").innerHTML = d.join("");
    },
    krok: (dt) => { t += dt; },
  });
  chwytanie($("scena"), $("punktX"), (p) => ustaw("r", (p.x - GX) / M));
}

function interferencja(element, dane) {
  const [AX, M] = [590, 45]; // punkt A i piksele na metr; drogi obu fal narysowane jako proste
  const YT = [70, 156];
  const suwaki = { r1: [`Droga ${dol("r", "1")}`, 9, 12, 0.1], r2: [`Droga ${dol("r", "2")}`, 9, 12, 0.1], f: ["Częstotliwość", 425, 1275, 85] };
  const BARWY_G = [SILY.v, PRAD];
  const g = { x: 70, y: 330, szer: 520, wys: 92 };
  let t = 0; // w okresach
  const $ = rama(element, {
    wys: 452,
    opis: "Dwie fale dźwiękowe spotykające się w punkcie A",
    svg: `${[0, 1].map((i) => `<path id="w${i}" fill="none" stroke="${BARWY_G[i]}" stroke-width="2.5"/><g id="g${i}">${glosnik(0, YT[i], `G${i + 1}`)}</g><text id="n${i}" y="${YT[i] + 40}" text-anchor="middle"></text>`).join("")}
      <path d="M${AX} 36V190" stroke="#1d2733" stroke-width="2" stroke-dasharray="6 5"/><circle id="a0" cx="${AX}" r="7" fill="${BARWY_G[0]}"/><circle id="a1" cx="${AX}" r="7" fill="${BARWY_G[1]}"/><text x="${AX + 24}" y="${(YT[0] + YT[1]) / 2 + 6}" text-anchor="middle" font-style="italic" style="font-size:24px">A</text>
      <path d="M${g.x} ${g.y}h${g.szer + 10}M${g.x} ${g.y - g.wys - 12}V${g.y + g.wys + 6}" stroke="#1d2733" stroke-width="2.5"/><text x="${g.x + 10}" y="${g.y - g.wys - 8}">drgania w punkcie <tspan font-style="italic">A</tspan></text><text x="${g.x + g.szer + 8}" y="${g.y + g.wys + 14}" text-anchor="end">czas</text>
      <path id="u0" fill="none" stroke="${BARWY_G[0]}" stroke-width="2.5"/><path id="u1" fill="none" stroke="${BARWY_G[1]}" stroke-width="2.5"/><path id="suma" fill="none" stroke="${SILY.s}" stroke-width="5"/><path id="teraz" stroke="#94a3b8" stroke-width="2"/>`,
    legenda: [[BARWY_G[0], "fala z G1"], [BARWY_G[1], "fala z G2"], [SILY.s, "suma obu fal"]],
    podpis: "Drogi obu fal narysowaliśmy jako proste, jedna pod drugą, w tej samej skali. Przyjmujemy, że w punkcie <i>A</i> obie fale mają prawie równe amplitudy. Dźwięk jest bardzo zwolniony.",
    suwaki,
    slupki: [["s1", "Drgania w <i>A</i>"]],
  });
  let l, dr;
  const faza = (s, i) => (i ? s.r2 : s.r1) / l;
  prowadz(element, {
    suwaki, dane,
    powrot: () => { t = 0; },
    opisz(s) {
      l = fizyka.dlugosc(dane.v, s.f);
      dr = fizyka.roznica(s.r1, s.r2, l);
      const amp = fizyka.amplituda(dr);
      const calk = Math.abs(dr - Math.round(dr)) < 0.02;
      const pol = Math.abs(dr - Math.floor(dr) - 0.5) < 0.02;
      $("wr1").textContent = `${liczba(s.r1, 1)} m`;
      $("wr2").textContent = `${liczba(s.r2, 1)} m`;
      $("wf").textContent = `${s.f} Hz`;
      [s.r1, s.r2].forEach((r, i) => {
        $("g" + i).setAttribute("transform", `translate(${AX - M * r} 0)`);
        $("n" + i).innerHTML = `<tspan font-style="italic">r</tspan><tspan dy="5" style="font-size:72%">${i + 1}</tspan><tspan dy="-5"> = ${liczba(r, 1)} m</tspan>`;
        $("n" + i).setAttribute("x", AX - (M * r) / 2);
        $("u" + i).setAttribute("d", "M" + Array.from({ length: 131 }, (_, k) => `${g.x + 4 * k} ${przytnij(g.y - 40 * Math.cos(2 * Math.PI * (k / 65 - r / l)))}`).join("L"));
      });
      $("suma").setAttribute("d", "M" + Array.from({ length: 131 }, (_, k) => `${g.x + 4 * k} ${przytnij(g.y - 40 * [s.r1, s.r2].reduce((z, r) => z + Math.cos(2 * Math.PI * (k / 65 - r / l)), 0))}`).join("L"));
      slupek(element, "s1", [[amp, SILY.s]], 2, `${Math.round(50 * amp)}%`);
      $("li0").innerHTML = `Teraz różnica dróg to <b>${krotko(dr, 2)} długości fali</b>: ${calk ? "fale spotykają się zgodnie i <b>się wzmacniają</b>" : pol ? "grzbiet jednej fali trafia na dolinę drugiej i fale <b>się osłabiają</b>" : "to przypadek pośredni"}`;
      $("li1").innerHTML = `Długość fali: <i>λ</i> = <i>v</i>/<i>f</i> = 340 m/s / ${s.f} Hz = <b>${krotko(l, 3)} m</b>`;
      $("li2").innerHTML = `Różnica dróg: |${dol("r", "2")} − ${dol("r", "1")}| = ${liczba(Math.abs(s.r2 - s.r1), 1)} m = ${krotko(dr, 2)}<i>λ</i>. Całkowita liczba długości fali daje wzmocnienie, a nieparzysta liczba połówek osłabienie`;
      $("li3").innerHTML = `W zadaniu 1 m = 2,5<i>λ</i> = 5 · <i>λ</i>/2, czyli nieparzysta liczba połówek. W punkcie <i>A</i> nastąpi <b>osłabienie interferencyjne</b>`;
    },
    rysuj(s) {
      [s.r1, s.r2].forEach((r, i) => {
        const x0 = AX - M * r + 6;
        const y = (x) => YT[i] - 13 * Math.cos(2 * Math.PI * (t - (x - x0 + 6) / (M * l)));
        $("w" + i).setAttribute("d", "M" + Array.from({ length: Math.floor((AX - x0) / 1.5) + 1 }, (_, k) => x0 + 1.5 * k).map((x) => `${przytnij(x)} ${przytnij(y(x))}`).join("L"));
        $("a" + i).setAttribute("cy", YT[i] - 13 * Math.cos(2 * Math.PI * (t - faza(s, i))));
      });
      const x = g.x + 260 * (t % 2);
      $("teraz").setAttribute("d", `M${przytnij(x)} ${g.y - g.wys}v${2 * g.wys}`);
    },
    krok: (dt) => { t += 0.4 * dt; },
  });
}

const start = (element, dane) => (dane.widok === "natezenie" ? natezenieDzwieku : interferencja)(element, dane);

const ANIMACJA = { fizyka, start };
