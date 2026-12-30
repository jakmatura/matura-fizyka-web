// Bateria (E, r), żarówka RZ i opornik suwakowy R połączone szeregowo.
const fizyka = {
  natezenie: (E, r, RZ, R) => E / (R + RZ + r),
  napiecie: (E, r, RZ, R) => E - fizyka.natezenie(E, r, RZ, R) * r,
  moc: (E, r, RZ, R) => fizyka.natezenie(E, r, RZ, R) ** 2 * RZ,
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const { RZ, Rmax } = dane;
    const [X0, X1] = [215, 455]; // końce opornika na rysunku
    const ZAKRES = { R: [0, Rmax], E: [0.5 * dane.E, 1.2 * dane.E], r: [0, 5] };
    const [Umax, Imax] = [1.25 * dane.E, (1.25 * dane.E) / RZ];
    const Pmax = fizyka.moc(dane.E, dane.r, RZ, 0);
    const miernik = (id, x, y, litera) => `<g transform="translate(${x} ${y})"><circle r="36" fill="#fff" stroke="#334155" stroke-width="3"/>
      <path d="M-22 -14A26 26 0 0 1 22 -14" fill="none" stroke="#94a3b8" stroke-width="2"/><path id="${id}" d="M0 10V-22" stroke="#c2410c" stroke-width="3" stroke-linecap="round"/>
      <circle cy="10" r="3.5" fill="#334155"/><text y="30" text-anchor="middle" style="font-weight:600">${litera}</text></g>`;
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 372" role="img" aria-label="Obwód z baterią, żarówką i opornikiem suwakowym">
        <rect width="640" height="372" fill="#f6f8fa"/>
        <g fill="none" stroke="#475569" stroke-width="3"><path d="M150 60H560V310H${X1}M${X0 - 35} 262V310H150V60"/><path d="M150 100H56V270H150"/><path id="szyna"/></g>
        <g id="kropki" fill="#2563eb"></g>
        <rect x="112" y="128" width="142" height="114" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>
        <path d="M150 128V156M150 170V188M150 226V242" stroke="#475569" stroke-width="3"/>
        <path d="M130 157H170" stroke="#1d2733" stroke-width="3"/><path d="M139 169H161" stroke="#1d2733" stroke-width="7"/>
        <rect x="140" y="188" width="20" height="38" fill="#fde68a" stroke="#1d2733" stroke-width="2"/>
        <text x="178" y="152">+</text><text x="178" y="174" id="opisE" style="font-size:25px"></text><text x="168" y="214" id="opisr"></text>
        ${miernik("igU", 56, 185, "V")}<text id="opisU" x="14" y="92"></text>
        ${miernik("igI", 330, 60, "A")}<text id="opisI" x="376" y="46"></text>
        <circle id="blask" cx="560" cy="185" r="74" fill="#facc15"/><circle id="banka" cx="560" cy="185" r="27" stroke="#1d2733" stroke-width="3"/>
        <path d="M541 166L579 204M579 166L541 204" stroke="#1d2733" stroke-width="3"/><text id="opisP" x="516" y="240" text-anchor="end"></text>
        <rect x="${X0}" y="297" width="${X1 - X0}" height="26" rx="4" fill="#e2e8f0" stroke="#1d2733" stroke-width="2"/>
        <rect id="czynna" y="298" height="24" fill="#fbbf24"/><g id="zwoje" stroke="#64748b" stroke-width="1.5"></g>
        <text id="opisR" y="350" text-anchor="middle"></text>
        <g id="raczka" class="chwyt"><rect x="-30" y="236" width="60" height="84" fill="transparent"/><path d="M0 262V292" stroke="#334155" stroke-width="4"/><path d="M-7 286L0 298L7 286Z" fill="#334155"/>
          <rect x="-19" y="246" width="38" height="28" rx="6" fill="#334155"/><path d="M-10 260H10M-6 255l-5 5l5 5M6 255l5 5l-5 5" fill="none" stroke="#fff" stroke-width="2"/></g>
      </svg></div>
      <p class="podpis">Przesuwaj suwak opornika. Kropki pokazują umowny kierunek prądu; im większe natężenie, tym szybciej płyną.</p>
      <div class="suwaki">${suwak("R", "Opór opornika <i>R</i>", 0, Rmax, 0.1)}${suwak("E", "SEM <span class=\"sem\">ℰ</span>", ZAKRES.E[0], ZAKRES.E[1], 0.05)}${suwak("r", "Opór wewnętrzny <i>r</i>", 0, 5, 0.1)}</div>
      <ul class="wartosci">
        <li><i>I</i> = <span class="sem">ℰ</span>/(<i>R</i> + <i>R</i><sub>ż</sub> + <i>r</i>) = <b id="I"></b></li>
        <li><i>U</i> = <span class="sem">ℰ</span> − <i>Ir</i> = <b id="U"></b></li>
        <li><i>P</i> = <i>I</i><sup>2</sup><i>R</i><sub>ż</sub> = <b id="P"></b></li>
      </ul>
      <p class="podpis">Napięcie na baterii zależnie od natężenia prądu; kropka to obecny stan obwodu</p>
      <svg viewBox="0 0 640 210" role="img" aria-label="Wykres napięcia na baterii od natężenia prądu">
        <path d="M50 8V180H630" fill="none" stroke="#5b6877" stroke-width="2"/><text x="4" y="20">U, V</text><text x="628" y="204" text-anchor="end">I, A</text>
        <path id="sem" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6 5"/><path id="prosta" stroke="#0f766e" stroke-width="3"/>
        <path id="spadek" stroke="#c2410c" stroke-width="4"/><text id="opisSpadku" style="fill:#c2410c"></text>
        <path id="rzuty" fill="none" stroke="#94a3b8" stroke-width="1.5"/><circle id="punkt" r="8" fill="#0f766e"/></svg>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    $("zwoje").innerHTML = Array.from({ length: 23 }, (_, i) => `<path d="M${X0 + 10 * (i + 1)} 298v24"/>`).join("");
    const KROPKI = Array.from({ length: 46 }, () => {
      const k = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      k.setAttribute("r", 5);
      return $("kropki").appendChild(k);
    });

    let R, E, r, faza = 0;

    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "R") R = w;
      if (nazwa === "E") E = w;
      if (nazwa === "r") r = w;
      opisz();
    }
    function wroc() {
      ({ R, E, r } = dane);
      opisz();
    }
    const styk = () => X1 - (R / Rmax) * (X1 - X0);
    function opisz() {
      const [I, U, P] = [fizyka.natezenie, fizyka.napiecie, fizyka.moc].map((f) => f(E, r, RZ, R));
      [$("R").value, $("E").value, $("r").value] = [R, E, r];
      $("wR").textContent = liczba(R, 1) + " Ω";
      $("wE").textContent = liczba(E, 1) + " V";
      $("wr").textContent = liczba(r, 1) + " Ω";
      $("I").textContent = liczba(I, 3) + " A";
      $("U").textContent = liczba(U) + " V";
      $("P").textContent = liczba(P) + " W";
      $("opisE").textContent = "ℰ";
      $("opisr").textContent = `r = ${liczba(r, 1)} Ω`;
      $("opisU").textContent = liczba(U) + " V";
      $("opisI").textContent = liczba(I) + " A";
      $("opisP").textContent = liczba(P) + " W";
      const igla = (id, ulamek) => $(id).setAttribute("transform", `rotate(${-50 + 100 * ulamek} 0 10)`);
      igla("igU", U / Umax);
      igla("igI", I / Imax);
      const x = styk();
      $("raczka").setAttribute("transform", `translate(${x} 0)`);
      $("szyna").setAttribute("d", `M${x} 262H${X0 - 35}`);
      $("czynna").setAttribute("x", x);
      $("czynna").setAttribute("width", X1 - x);
      $("opisR").setAttribute("x", (X0 + X1) / 2);
      $("opisR").textContent = `włączony opór R = ${liczba(R, 1)} Ω`;
      const jasnosc = Math.min(1, P / Pmax) ** 0.6;
      $("blask").setAttribute("opacity", 0.75 * jasnosc);
      $("banka").setAttribute("fill", `rgb(255 ${Math.round(255 - 20 * jasnosc)} ${Math.round(255 - 190 * jasnosc)})`);
      const [wx, wy] = [(i) => 50 + (i / Imax) * 560, (u) => 180 - (u / Umax) * 165];
      $("sem").setAttribute("d", `M50 ${wy(E)}H630`);
      $("prosta").setAttribute("d", `M50 ${wy(E)}L${wx(Imax)} ${wy(E - Imax * r)}`);
      $("rzuty").setAttribute("d", `M50 ${wy(U)}H${wx(I)}V180`);
      $("spadek").setAttribute("d", `M${wx(I)} ${wy(E)}V${wy(U)}`);
      $("opisSpadku").setAttribute("x", wx(I) + 14);
      $("opisSpadku").setAttribute("y", wy(E) - 7);
      $("opisSpadku").textContent = `Ir = ${liczba(I * r)} V`;
      $("punkt").setAttribute("cx", wx(I));
      $("punkt").setAttribute("cy", wy(U));
    }
    // Droga prądu: od bieguna dodatniego przez amperomierz, żarówkę i włączoną część opornika.
    function rysujKropki() {
      const x = styk();
      const droga = [[150, 128], [150, 60], [560, 60], [560, 310], [x, 310], [x, 262], [X0 - 35, 262], [X0 - 35, 310], [150, 310], [150, 242]];
      const odcinki = droga.slice(1).map((b, i) => [droga[i], b, Math.hypot(b[0] - droga[i][0], b[1] - droga[i][1])]);
      const calosc = odcinki.reduce((suma, o) => suma + o[2], 0);
      const odstep = calosc / KROPKI.length;
      KROPKI.forEach((k, i) => {
        let d = i * odstep + (faza % odstep);
        const o = odcinki.find((q) => d <= q[2] || ((d -= q[2]), false)) || odcinki[odcinki.length - 1];
        const u = o[2] ? Math.min(1, d / o[2]) : 0;
        k.setAttribute("cx", o[0][0] + (o[1][0] - o[0][0]) * u);
        k.setAttribute("cy", o[0][1] + (o[1][1] - o[0][1]) * u);
      });
    }

    chwytanie($("scena"), $("raczka"), (p) => ustaw("R", ((X1 - p.x) / (X1 - X0)) * Rmax));
    const stan = sterowanie(element, ["R", "E", "r"], ustaw, wroc);

    wroc();
    petla((dt) => {
      if (!stan.stoi) faza += (fizyka.natezenie(E, r, RZ, R) / Imax) * 260 * dt;
      rysujKropki();
    });
  },
};
