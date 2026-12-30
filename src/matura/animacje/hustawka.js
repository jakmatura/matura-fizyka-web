// Huśtawka jako wahadło matematyczne. Kąty w radianach, l w metrach, m w kilogramach.
const fizyka = {
  okres: (l) => 2 * Math.PI * Math.sqrt(l / G),
  // Okres dla dowolnej amplitudy (średnia arytmetyczno-geometryczna).
  okresDokladny(l, alfa) {
    let [a, b] = [1, Math.cos(alfa / 2)];
    for (let i = 0; i < 6; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
    return fizyka.okres(l) / a;
  },
  predkosc: (l, alfa) => Math.sqrt(2 * G * l * (1 - Math.cos(alfa))),
  silaNaDole: (m, alfa) => m * G * (3 - 2 * Math.cos(alfa)),
  naciag: (m, l, kat, omega) => m * (G * Math.cos(kat) + omega * omega * l),
  // Prędkość kątowa wynikająca z zasady zachowania energii.
  omega: (l, alfa, kat) => Math.sqrt(Math.max(0, ((2 * G) / l) * (Math.cos(kat) - Math.cos(alfa)))),
  krok(kat, omega, l, dt) {
    const srodek = kat + (omega * dt) / 2;
    const nowa = omega - (G / l) * Math.sin(srodek) * dt;
    return [srodek + (nowa * dt) / 2, nowa];
  },
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const RAD = Math.PI / 180;
    const [OX, OY, SKALA] = [320, 26, 82];
    const ZAKRES = { l: [1.5, 3.5], alfa: [5, 60], m: [20, 70] };
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 372" role="img" aria-label="Huśtawka w ruchu">
        <rect width="640" height="372" fill="#eef5fa"/><rect y="344" width="640" height="28" fill="#cfe0c3"/>
        <path d="M250 26H390" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
        <path id="luk" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 6"/>
        <path d="M320 26V344" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3 6"/>
        <path d="M40 26V313" stroke="#94a3b8" stroke-width="3"/>
        <path id="poziom" stroke="#334155" stroke-width="1.5" stroke-dasharray="6 5"/>
        <g id="raczka" class="chwyt"><circle cx="40" r="26" fill="transparent"/><circle cx="40" r="13" fill="#334155"/>
          <path d="M40 -8v16M36 -4l4 -4l4 4M36 4l4 4l4 -4" fill="none" stroke="#fff" stroke-width="2"/></g>
        <text id="opisL" x="62"></text>
        <g id="postac" class="chwyt"><path id="lina" stroke="#64748b" stroke-width="3"/>
          <circle r="42" fill="transparent"/><path d="M-20 24H18" stroke="#92400e" stroke-width="7" stroke-linecap="round"/>
          <path d="M-7 -16V18H18L26 40M-6 -8L0 -20" fill="none" stroke="#7c3aed" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="-6" cy="-32" r="11" fill="#fbbf24"/><circle r="5" fill="#1d2733" stroke="#fff" stroke-width="2"/></g>
        <g stroke-width="4" pointer-events="none"><path id="ciezar" stroke="#c2410c" fill="#c2410c"/><path id="naciag" stroke="#0f766e" fill="#0f766e"/><path id="predkosc" stroke="#2563eb" fill="#2563eb"/></g>
        <g transform="translate(470 34)"><path d="M0 0h22" stroke="#0f766e" stroke-width="5"/><text x="30" y="6">siła lin</text>
          <path d="M0 24h22" stroke="#c2410c" stroke-width="5"/><text x="30" y="30">ciężar</text>
          <path d="M0 48h22" stroke="#2563eb" stroke-width="5"/><text x="30" y="54">prędkość</text></g>
      </svg></div>
      <p class="podpis">Przeciągnij dziewczynkę, aby zmienić wychylenie, a uchwyt po lewej, aby zmienić odległość <i>l</i>.</p>
      <div class="suwaki">
        <label>Odległość <i>l</i> <b id="wl"></b><input type="range" id="l" min="1.5" max="3.5" step="0.05"></label>
        <label>Kąt <i>α</i> <b id="walfa"></b><input type="range" id="alfa" min="5" max="60" step="1"></label>
        <label>Masa <i>m</i> <b id="wm"></b><input type="range" id="m" min="20" max="70" step="1"></label>
      </div>
      <ul class="wartosci">
        <li><i>T</i> = 2π√(<i>l</i>/<i>g</i>) = <b id="T"></b></li>
        <li><i>v</i> = √(2<i>gl</i>(1 − cos <i>α</i>)) = <b id="v"></b></li>
        <li><i>F</i> = <i>mg</i>(3 − 2cos <i>α</i>) = <b id="F"></b></li>
      </ul>
      <p class="podpis">Wychylenie w ostatnich 10 sekundach</p>
      <svg viewBox="0 0 640 128" role="img" aria-label="Wykres wychylenia od czasu">
        <path d="M0 50H640" stroke="#d5dbe2" stroke-width="1.5"/><path id="slad" fill="none" stroke="#7c3aed" stroke-width="3"/>
        <path id="miarka" fill="none" stroke="#1d2733" stroke-width="2"/><text id="opisT" y="125" text-anchor="middle">jedno pełne drganie</text></svg>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);

    let l, alfa, m, kat, omega;
    let trzymana = false, czas = 0, historia = [];

    // Zmiana długości lub kąta zachowuje fazę ruchu; prędkość wynika z energii.
    function ustawPredkosc() {
      omega = (omega < 0 ? -1 : 1) * fizyka.omega(l, alfa * RAD, kat);
    }
    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "l") l = w;
      if (nazwa === "m") m = w;
      if (nazwa === "alfa") {
        kat *= w / alfa;
        alfa = w;
      }
      if (nazwa !== "m") ustawPredkosc();
      opisz();
    }
    function wroc() {
      ({ l, alfa, m } = dane);
      [kat, omega, historia] = [-alfa * RAD, 0, []];
      opisz();
    }
    function opisz() {
      [$("l").value, $("alfa").value, $("m").value] = [l, alfa, m];
      $("wl").textContent = liczba(l) + " m";
      $("walfa").textContent = liczba(alfa, 0) + "°";
      $("wm").textContent = liczba(m, 0) + " kg";
      $("T").textContent = liczba(fizyka.okres(l)) + " s";
      $("v").textContent = liczba(fizyka.predkosc(l, alfa * RAD)) + " m/s";
      $("F").textContent = liczba(fizyka.silaNaDole(m, alfa * RAD), 0) + " N";
    }
    function rysuj() {
      const r = l * SKALA;
      const [x, y] = [OX + r * Math.sin(kat), OY + r * Math.cos(kat)];
      $("postac").setAttribute("transform", `translate(${x} ${y}) rotate(${-kat / RAD})`);
      $("lina").setAttribute("d", `M0 ${-r}V24`);
      const [sx, sy] = [r * Math.sin(alfa * RAD), OY + r * Math.cos(alfa * RAD)];
      $("luk").setAttribute("d", `M${OX - sx} ${sy}A${r} ${r} 0 0 0 ${OX + sx} ${sy}`);
      $("raczka").setAttribute("transform", `translate(0 ${OY + r})`);
      $("poziom").setAttribute("d", `M40 ${OY + r}H${OX}`);
      $("opisL").setAttribute("y", OY + r - 10);
      $("opisL").textContent = `l = ${liczba(l)} m`;
      const N = 0.085 * fizyka.naciag(m, l, kat, omega);
      strzalka($("ciezar"), x, y, 0, 0.085 * m * G);
      strzalka($("naciag"), x, y, -N * Math.sin(kat), -N * Math.cos(kat));
      const V = 14 * omega * l;
      strzalka($("predkosc"), x, y, V * Math.cos(kat), -V * Math.sin(kat));
      $("slad").setAttribute(
        "d",
        historia.map(([t, k], i) => `${i ? "L" : "M"}${(640 - (czas - t) * 64).toFixed(1)} ${(50 - (k / RAD) * 0.75).toFixed(1)}`).join("")
      );
      const T = fizyka.okresDokladny(l, alfa * RAD) * 64;
      $("miarka").setAttribute("d", `M${640 - T - 4} 99v10M${640 - T - 4} 104H636M636 99v10`);
      $("opisT").setAttribute("x", 636 - T / 2);
    }

    chwytanie($("scena"), $("raczka"), (p) => ustaw("l", (p.y - OY) / SKALA));
    chwytanie(
      $("scena"),
      $("postac"),
      (p) => {
        trzymana = true;
        kat = ogranicz(Math.atan2(p.x - OX, Math.max(1, p.y - OY)), -60 * RAD, 60 * RAD);
        omega = 0;
        alfa = ogranicz(Math.abs(kat) / RAD, ...ZAKRES.alfa);
        opisz();
      },
      () => {
        trzymana = false;
        kat = (kat < 0 ? -1 : 1) * alfa * RAD;
      }
    );
    const stan = sterowanie(element, ["l", "alfa", "m"], ustaw, wroc);

    wroc();
    petla((dt) => {
      if (!stan.stoi) {
        if (!trzymana) for (let i = 0; i < 10; i++) [kat, omega] = fizyka.krok(kat, omega, l, dt / 10);
        czas += dt;
        historia.push([czas, kat]);
        while (historia[0][0] < czas - 10.2) historia.shift();
      }
      rysuj();
    });
  },
};
