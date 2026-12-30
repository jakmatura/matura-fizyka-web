// Dwa ciała krążące wokół dwóch różnych centrów. Promienie w au, okresy w latach, masy w masach Słońca.
const fizyka = {
  okres: (a, M) => Math.sqrt(a ** 3 / M),
  ilorazMas: (a1, T1, a2, T2) => (a1 / a2) ** 3 * (T2 / T1) ** 2,
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const [WYS, CY, SKALA, SEK] = [330, 152, 48, 4];
    const UKLADY = [["1", 158, "#d9822b"], ["2", 482, "#0f9d77"]];
    const suwaki = { M1: ["Masa", 0.5, 8, 0.1], a1: ["Promień", 0.8, 2.6, 0.1], M2: ["Masa", 0.5, 8, 0.1], a2: ["Promień", 0.8, 2.6, 0.1] };
    const nazwy = Object.keys(suwaki);
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Dwa ciała krążące wokół dwóch centrów">
        <rect width="640" height="${WYS}" fill="#fff"/><path d="M320 10V${WYS - 10}" stroke="#d5dbe2" stroke-width="2"/>
        ${UKLADY.map(([n, x, b]) => `
          <circle id="o${n}" cx="${x}" cy="${CY}" fill="none" stroke="#64748b" stroke-width="2"/>
          <circle id="m${n}" cx="${x}" cy="${CY}" fill="#334155"/>
          <text x="${x - 142}" y="30" font-style="italic">${ind("M", n)}</text>
          <path id="r${n}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 5"/>
          ${wektor("F" + n, BARWY.F, "F")}${wektor("v" + n, BARWY.v, "v")}
          <g id="c${n}" class="chwyt"><circle r="26" fill="transparent"/><circle r="9" fill="${b}" stroke="#fff" stroke-width="2"/></g>
          <text id="t${n}" x="${x}" y="${WYS - 10}" text-anchor="middle"></text>`).join("")}
      </svg></div>
      <p class="podpis">Przeciągaj ciała albo zmieniaj masy centrów. Liczby są przykładowe, a strzałki sił i prędkości mają umowną długość.</p>
      <div class="suwaki">${nazwy.map((n) => suwak(n, `${suwaki[n][0]} ${dol(n[0], n[1])}`, ...suwaki[n].slice(1))).join("")}</div>
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li></ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let s, T, fazy = [0.1, 0.3], chwycone = null;

    function ustaw(nazwa, wartosc) {
      const [, od, do_] = suwaki[nazwa];
      s[nazwa] = ogranicz(Math.round(wartosc * 10) / 10, od, do_);
      opisz();
    }
    function wroc() {
      s = Object.fromEntries(nazwy.map((n) => [n, dane[n]]));
      opisz();
    }
    function opisz() {
      for (const n of nazwy) {
        $(n).value = s[n];
        $("w" + n).innerHTML = n[0] === "M" ? `${liczba(s[n], 1)} ${dol("M", "S")}` : `${liczba(s[n], 1)} au`;
      }
      T = [fizyka.okres(s.a1, s.M1), fizyka.okres(s.a2, s.M2)];
      UKLADY.forEach(([n], i) => {
        $("o" + n).setAttribute("r", s["a" + n] * SKALA);
        $("m" + n).setAttribute("r", 11 * Math.cbrt(s["M" + n]));
        $("t" + n).innerHTML = `${ind("T", n)}<tspan dy="-5"> = ${liczba(T[i])} roku</tspan>`;
      });
      const [a, t] = [s.a1 / s.a2, T[1] / T[0]];
      $("li0").innerHTML = `Siła grawitacji jest siłą dośrodkową: <i>GM</i> / <i>a</i><sup>2</sup> = (2π / <i>T</i>)<sup>2</sup> <i>a</i>, więc <b><i>M</i> = 4π<sup>2</sup><i>a</i><sup>3</sup> / (<i>GT</i><sup>2</sup>)</b>`;
      $("li1").innerHTML = `Ze wzoru: (${dol("a", 1)} / ${dol("a", 2)})<sup>3</sup> · (${dol("T", 2)} / ${dol("T", 1)})<sup>2</sup> = ${liczba(a ** 3)} · ${liczba(t ** 2, 3)} = <b>${liczba(fizyka.ilorazMas(s.a1, T[0], s.a2, T[1]))}</b>`;
      $("li2").innerHTML = `Z suwaków: ${dol("M", 1)} / ${dol("M", 2)} = ${liczba(s.M1, 1)} / ${liczba(s.M2, 1)} = <b>${liczba(s.M1 / s.M2)}</b>`;
    }
    UKLADY.forEach(([n, x], i) =>
      chwytanie($("scena"), $("c" + n), (q) => {
        chwycone = i;
        fazy[i] = Math.atan2(q.x - x, CY - q.y) / (2 * Math.PI);
        ustaw("a" + n, Math.hypot(q.x - x, q.y - CY) / SKALA);
      }, () => (chwycone = null))
    );
    const stan = sterowanie(element, nazwy, ustaw, wroc);
    wroc();
    petla((dt) => {
      if (stan.stoi) dt = 0;
      UKLADY.forEach(([n, x0], i) => {
        if (i !== chwycone) fazy[i] += dt / (SEK * T[i]);
        const [a, b] = [Math.sin(2 * Math.PI * fazy[i]), -Math.cos(2 * Math.PI * fazy[i])];
        const r = s["a" + n] * SKALA;
        const [x, y] = [x0 + a * r, CY + b * r];
        $("c" + n).setAttribute("transform", `translate(${x} ${y})`);
        $("r" + n).setAttribute("d", `M${x} ${y}L${x0} ${CY}`);
        const F = Math.max(14, Math.min(r - 14, 34 * Math.sqrt(s["M" + n] / s["a" + n] ** 2)));
        rysujWektor(element, "F" + n, x, y, -a * F, -b * F, true);
        const v = 32 * Math.sqrt(s["M" + n] / s["a" + n]);
        rysujWektor(element, "v" + n, x, y, -b * v, a * v);
      });
    });
  },
};
