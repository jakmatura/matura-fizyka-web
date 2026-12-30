// Rzut do kosza bez oporu powietrza. Kąty w radianach, wysokości nad podłogą w metrach.
const KOSZ = 3.05;
const fizyka = {
  polozenie: (v0, alfa, h0, t) => [v0 * Math.cos(alfa) * t, h0 + v0 * Math.sin(alfa) * t - (G * t * t) / 2],
  // Prędkość, przy której środek piłki trafia w środek obręczy odległej o d; null, gdy to niemożliwe.
  predkosc(alfa, h0, d) {
    const spadek = d * Math.tan(alfa) - (KOSZ - h0);
    return spadek > 0 ? Math.sqrt((G * d * d) / (2 * spadek)) / Math.cos(alfa) : null;
  },
  najwyzej: (v0, alfa, h0) => h0 + (v0 * Math.sin(alfa)) ** 2 / (2 * G),
  // Chwila, w której opadająca piłka mija podaną wysokość; null, gdy do niej nie doleci.
  opada(v0, alfa, h0, h) {
    const vy = v0 * Math.sin(alfa);
    const delta = vy * vy - 2 * G * (h - h0);
    return delta < 0 ? null : (vy + Math.sqrt(delta)) / G;
  },
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const RAD = Math.PI / 180;
    const ZWOLNIENIE = 2;
    const [PX, OX, OY, PROMIEN, LUZ] = [60, 78, 352, 0.12, 0.105]; // LUZ: promień obręczy minus promień piłki
    const { d } = dane;
    const ZAKRES = { alfa: [30, 75], v0: [4, 13], h0: [1.5, 2.8] };
    const [KX, KY] = [OX + d * PX, OY - KOSZ * PX];
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 372" role="img" aria-label="Rzut do kosza">
        <rect width="640" height="372" fill="#f3f6fa"/><rect y="${OY}" width="640" height="20" fill="#d9b98a"/>
        <path d="M${KX + 40} ${OY}V${KY - 60}" stroke="#94a3b8" stroke-width="6"/><path d="M${KX + 24} ${KY - 62}V${KY + 6}" stroke="#1d2733" stroke-width="5"/>
        <path d="M${KX - 13.5} ${KY}l5 24h17l5 -24" fill="none" stroke="#94a3b8" stroke-width="2"/><path d="M${KX - 13.5} ${KY}H${KX + 24}" stroke="#ea580c" stroke-width="4"/>
        <g id="gracz" stroke="#475569" stroke-width="9" stroke-linecap="round" fill="none"><path id="cialo"/><circle id="glowa" r="8" fill="#475569" stroke-width="4"/></g>
        <path id="tor" fill="none" stroke="#7c3aed" stroke-width="2" stroke-dasharray="4 6"/>
        <path id="szczyt" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6 5"/><text id="opisSz" text-anchor="end" x="630"></text>
        <circle id="pilka" r="${PROMIEN * PX}" fill="#f97316" stroke="#7c2d12" stroke-width="1.5"/>
        <g stroke-width="3.5"><path id="vx" stroke="#0f766e" fill="#0f766e"/><path id="vy" stroke="#c2410c" fill="#c2410c"/><path id="v" stroke="#2563eb" fill="#2563eb"/></g>
        <path id="start" stroke="#1d2733" fill="#1d2733" stroke-width="3"/>
        <g id="raczka" class="chwyt"><circle r="26" fill="transparent"/><circle r="12" fill="#334155"/><circle r="4" fill="#fff"/></g>
        ${legenda(16, 24, [["#2563eb", "prędkość"], ["#0f766e", "składowa pozioma"], ["#c2410c", "składowa pionowa"]])}
      </svg></div>
      <p class="podpis">Przeciągaj koniec czarnej strzałki: kierunek to kąt, a długość to prędkość rzutu. Tempo ${ZWOLNIENIE} razy wolniejsze.</p>
      <div class="suwaki">${suwak("alfa", "Kąt <i>α</i>", 30, 75, 0.5)}${suwak("v0", "Prędkość <i>v</i><sub>0</sub>", 4, 13, 0.05)}${suwak("h0", "Wysokość rzutu <i>h</i><sub>0</sub>", 1.5, 2.8, 0.05)}</div>
      <ul class="wartosci">
        <li><b id="wynik"></b></li>
        <li>Przy tym kącie trafia <i>v</i><sub>0</sub> = <b id="trzeba"></b></li>
        <li><i>H</i> = <i>h</i><sub>0</sub> + (<i>v</i><sub>0</sub>sin <i>α</i>)<sup>2</sup>/(2<i>g</i>) = <b id="H"></b></li>
        <li>Teraz: pozioma <b id="tvx"></b>, pionowa <b id="tvy"></b>, prędkość <b id="tv"></b></li>
      </ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    const STRZALKA = 11; // px na m/s

    let alfa, v0, h0, t = 0;

    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "alfa") alfa = w;
      if (nazwa === "v0") v0 = w;
      if (nazwa === "h0") h0 = w;
      opisz();
    }
    function wroc() {
      ({ alfa, v0, h0 } = dane);
      t = 0;
      opisz();
    }
    const naEkran = ([x, y]) => [OX + x * PX, OY - y * PX];
    function opisz() {
      const kat = alfa * RAD;
      [$("alfa").value, $("v0").value, $("h0").value] = [alfa, v0, h0];
      $("walfa").textContent = liczba(alfa, 1) + "°";
      $("wv0").textContent = liczba(v0) + " m/s";
      $("wh0").textContent = liczba(h0) + " m";
      const trzeba = fizyka.predkosc(kat, h0, d);
      $("trzeba").textContent = trzeba === null ? "żadna prędkość, kąt jest za mały" : liczba(trzeba) + " m/s";
      const H = fizyka.najwyzej(v0, kat, h0);
      $("H").textContent = liczba(H) + " m";
      const przyObreczy = fizyka.opada(v0, kat, h0, KOSZ);
      const x = przyObreczy === null ? null : fizyka.polozenie(v0, kat, h0, przyObreczy)[0];
      $("wynik").textContent = x === null ? "Za nisko" : Math.abs(x - d) <= LUZ ? "Kosz!" : x < d ? "Za krótko" : "Za daleko";
      const koniec = fizyka.opada(v0, kat, h0, PROMIEN);
      $("tor").setAttribute(
        "d",
        Array.from({ length: 61 }, (_, i) => (i ? "L" : "M") + naEkran(fizyka.polozenie(v0, kat, h0, (koniec * i) / 60)).map((q) => q.toFixed(1)).join(" ")).join("")
      );
      const [sx, sy] = naEkran([(v0 * v0 * Math.sin(2 * kat)) / (2 * G), H]);
      $("szczyt").setAttribute("d", `M${sx} ${sy}H640`);
      $("opisSz").setAttribute("y", sy - 6);
      $("opisSz").textContent = `H = ${liczba(H)} m`;
      const [rx, ry] = naEkran([0, h0]);
      const [dx, dy] = [v0 * STRZALKA * Math.cos(kat), -v0 * STRZALKA * Math.sin(kat)];
      strzalka($("start"), rx, ry, dx, dy);
      $("raczka").setAttribute("transform", `translate(${rx + dx} ${ry + dy})`);
      $("cialo").setAttribute("d", `M${OX - 30} ${OY - 4}L${OX - 24} ${OY - 48}L${OX - 20} ${OY - 84}L${rx - 6} ${ry + 8}M${OX - 14} ${OY - 4}L${OX - 24} ${OY - 48}`);
      $("glowa").setAttribute("cx", OX - 24);
      $("glowa").setAttribute("cy", OY - 102);
    }
    function rysuj() {
      const kat = alfa * RAD;
      const koniec = fizyka.opada(v0, kat, h0, PROMIEN);
      const chwila = Math.min(t, koniec);
      const [x, y] = naEkran(fizyka.polozenie(v0, kat, h0, chwila));
      $("pilka").setAttribute("cx", x);
      $("pilka").setAttribute("cy", y);
      const [vx, vy] = [v0 * Math.cos(kat), v0 * Math.sin(kat) - G * chwila];
      strzalka($("vx"), x, y, vx * STRZALKA, 0);
      strzalka($("vy"), x, y, 0, -vy * STRZALKA);
      strzalka($("v"), x, y, vx * STRZALKA, -vy * STRZALKA);
      $("tvx").textContent = liczba(vx, 1) + " m/s";
      $("tvy").textContent = liczba(Math.abs(vy), 1) + " m/s";
      $("tv").textContent = liczba(Math.hypot(vx, vy), 1) + " m/s";
      if (t > koniec + 0.4) t = 0;
    }

    chwytanie($("scena"), $("raczka"), (p) => {
      const [dx, dy] = [Math.max(1, p.x - OX), OY - h0 * PX - p.y];
      ustaw("alfa", Math.atan2(dy, dx) / RAD);
      ustaw("v0", Math.hypot(dx, dy) / STRZALKA);
    });
    const stan = sterowanie(element, ["alfa", "v0", "h0"], ustaw, wroc);
    wroc();
    petla((dt) => {
      if (!stan.stoi) t += dt / ZWOLNIENIE;
      rysuj();
    });
  },
};
