// Szukanie położenia soczewki i jej ognisk, gdy znane są przedmiot AB i jego obraz A′B′ (odległości w cm, 1 kratka = 1 cm).
const fizyka = {
  // Wysokość promienia z B nad osią w odległości s za soczewką: przez środek soczewki i równoległego do osi.
  przezSrodek: (h, x, s) => (-h * s) / x,
  rownolegly: (h, f, s) => h * (1 - s / f),
  // Położenie obrazu z równania soczewki.
  obraz: (f, x) => (x === f ? Infinity : (x * f) / (x - f)),
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const { d, h, h2 } = dane; // odległość AA′, wysokość przedmiotu i obrazu
    const [AX, OY, S, WYS] = [80, 119, 17, 346];
    const ZAKRES = { x: [3, 24], f: [3, 10] };
    const AX2 = AX + d * S;
    const [BY, BY2] = [OY - h * S, OY + h2 * S];
    const KOLORY = ["#2563eb", "#0f766e", "#b45309"];
    const kratka = [...Array(38).keys()].map((i) => `M${AX + (i - 4) * S} 0V${WYS}`).join("") + [...Array(21).keys()].map((i) => `M0 ${OY + (i - 7) * S}H640`).join("");
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="optyka" viewBox="0 0 640 ${WYS}" role="img" aria-label="Szukanie położenia soczewki i ognisk na kratce">
        <rect width="640" height="${WYS}" fill="#eef5fa"/><path d="${kratka}" stroke="#d3dfe8" stroke-width="1"/>
        <path d="M0 ${OY}H640" stroke="#334155" stroke-width="2"/>
        <g id="promienie" fill="none" stroke-width="2.5">${KOLORY.map((k, i) => `<path id="r${i}" stroke="${k}"/>`).join("")}</g>
        <g id="swiatlo" fill="none" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 44">${KOLORY.map((k, i) => `<path id="s${i}" stroke="${k}"/>`).join("")}</g>
        <g stroke-width="5"><path id="AB" stroke="#7c3aed" fill="#7c3aed"/><path id="AB2" stroke="#1d2733" fill="#1d2733"/></g>
        <text x="${AX - 8}" y="${BY + 4}" text-anchor="end" style="fill:#7c3aed">B</text><text x="${AX}" y="${OY + 24}" text-anchor="middle" style="fill:#7c3aed">A</text>
        <text x="${AX2 + 9}" y="${BY2 + 4}">B′</text><text x="${AX2 + 9}" y="${OY - 9}">A′</text>
        <g id="soczewka"><path d="M0 10V${WYS - 8}" stroke="#64748b" stroke-width="4"/><path d="M-8 20L0 4L8 20ZM-8 ${WYS - 18}L0 ${WYS - 2}L8 ${WYS - 18}Z" fill="#64748b"/></g>
        ${KOLORY.map((k, i) => `<text id="n${i}" text-anchor="middle" style="fill:${k}">P${"₁₂₃"[i]}</text>`).join("")}
        <circle id="F1" cy="${OY}" r="5" fill="#1d2733"/><text id="opisF1" y="${OY + 24}" text-anchor="end">F₁</text>
        <circle id="punkt" r="6" fill="#fff" stroke="#1d2733" stroke-width="3"/>
        <g id="raczka" class="chwyt"><rect x="-24" y="-26" width="48" height="${WYS}" fill="transparent"/><circle r="14" fill="#334155"/><path d="M-9 0H9M-5 -4l-4 4l4 4M5 -4l4 4l-4 4" fill="none" stroke="#fff" stroke-width="2"/></g>
        <g id="raczka2" class="chwyt"><circle r="24" fill="transparent"/><circle r="8" fill="#1d2733" stroke="#fff" stroke-width="2"/></g><text id="opisF2" y="${OY - 14}" text-anchor="middle">F₂</text>
      </svg></div>
      <p class="podpis">Przesuwaj soczewkę i ognisko F₂, aż promienie z punktu <i>B</i> trafią w <i>B</i>′. Jedna kratka to 1 cm.</p>
      <div class="suwaki">${suwak("x", "Odległość soczewki od <i>A</i>", ...ZAKRES.x, 0.5)}${suwak("f", "Ogniskowa <i>f</i>", ...ZAKRES.f, 0.5)}</div>
      <ul class="wartosci"><li id="srodek"></li><li id="rownolegly"></li><li id="wniosek"></li></ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let x, f, droga = 0;
    strzalka($("AB"), AX, OY, 0, -h * S);
    strzalka($("AB2"), AX2, OY, 0, h2 * S);

    function ustaw(nazwa, wartosc) {
      const w = Math.round(ogranicz(wartosc, ...ZAKRES[nazwa]) * 2) / 2;
      if (nazwa === "x") x = w;
      if (nazwa === "f") f = w;
      opisz();
    }
    function wroc() {
      ({ x, f } = dane);
      opisz();
    }
    function opisz() {
      [$("x").value, $("f").value] = [x, f];
      $("wx").textContent = liczba(x, 1) + " cm";
      $("wf").textContent = liczba(f, 1) + " cm";
      // Gdzie promienie przechodzą przez pionową linię A′B′; w B′ wysokość wynosi -h2.
      const [r1, r2] = [fizyka.przezSrodek(h, x, d - x) + h2, fizyka.rownolegly(h, f, d - x) + h2];
      const [dobry1, dobry2] = [r1, r2].map((r) => Math.abs(r) < 1e-6);
      $("srodek").innerHTML = `P<sub>1</sub> przez środek soczewki ${
        dobry1 ? `trafia w <i>B</i>′: <b>soczewka stoi dobrze</b>, ${liczba(x, 0)} cm od <i>A</i> i ${liczba(d - x, 0)} cm od <i>A</i>′` : `przechodzi ${r1 > 0 ? "nad" : "pod"} <i>B</i>′: <b>przesuń soczewkę w ${r1 > 0 ? "lewo" : "prawo"}</b>`
      }`;
      $("rownolegly").innerHTML = `P<sub>2</sub>, przed soczewką równoległy do osi, ${dobry2 ? "trafia w <i>B</i>′" : `przechodzi ${r2 > 0 ? "nad" : "pod"} <i>B</i>′: <b>${r2 > 0 ? "zmniejsz" : "zwiększ"} ogniskową</b>`}`;
      $("wniosek").innerHTML =
        dobry1 && dobry2
          ? `Od soczewki do F<sub>2</sub> jest ${liczba(f, 0)} kratek, więc <b><i>f</i> = ${liczba(f, 0)} cm</b>. Zgadza się też równanie: 1/${liczba(x, 0)} + 1/${liczba(d - x, 0)} = 1/${liczba(f, 0)}`
          : "Ostry obraz powstaje tam, gdzie promienie się przecinają, a nie w miejscu <i>A</i>′<i>B</i>′";

      const LX = AX + x * S;
      const DALEKO = 640 - LX;
      const s = DALEKO / S;
      const naOsi = (w) => OY - w * S;
      const y = fizyka.obraz(f, x);
      const widac = y > 0 && LX + y * S < 634 && (h * y * S) / x < WYS - OY - 4;
      const sciezki = [
        `M${AX} ${BY}L640 ${naOsi(fizyka.przezSrodek(h, x, s))}`,
        `M${AX} ${BY}H${LX}L640 ${naOsi(fizyka.rownolegly(h, f, s))}`,
        x > f ? `M${AX} ${BY}L${LX} ${OY + (h * y * S) / x}H640` : "",
      ];
      sciezki.forEach((sciezka, i) => {
        $("r" + i).setAttribute("d", sciezka);
        $("s" + i).setAttribute("d", sciezka);
      });
      // Podpisy promieni przed soczewką.
      const napisy = [[0.72, BY + 0.72 * h * S], [0.6, BY], [0.8, BY + (0.8 * (h * S + (h * y * S) / x))]];
      napisy.forEach(([u, wys], i) => {
        $("n" + i).setAttribute("x", AX + u * x * S + (i === 2 ? -16 : 6));
        $("n" + i).setAttribute("y", wys - (i === 2 ? -10 : 9));
        $("n" + i).setAttribute("visibility", (i === 2 && x <= f) || x < 6 ? "hidden" : "visible");
      });
      $("punkt").setAttribute("visibility", widac ? "visible" : "hidden");
      if (widac) {
        $("punkt").setAttribute("cx", LX + y * S);
        $("punkt").setAttribute("cy", OY + (h * y * S) / x);
      }
      $("soczewka").setAttribute("transform", `translate(${LX} 0)`);
      $("raczka").setAttribute("transform", `translate(${LX} ${WYS - 20})`);
      $("raczka").firstElementChild.setAttribute("y", 20 - WYS);
      $("F1").setAttribute("cx", LX - f * S);
      $("opisF1").setAttribute("x", LX - f * S - 5);
      $("raczka2").setAttribute("transform", `translate(${LX + f * S} ${OY})`);
      $("opisF2").setAttribute("x", LX + f * S + 6);
    }

    chwytanie($("scena"), $("raczka"), (q) => ustaw("x", (q.x - AX) / S));
    chwytanie($("scena"), $("raczka2"), (q) => ustaw("f", (q.x - AX) / S - x));
    const stan = sterowanie(element, ["x", "f"], ustaw, wroc);
    wroc();
    petla((dt) => {
      if (!stan.stoi) droga += 90 * dt;
      $("swiatlo").setAttribute("stroke-dashoffset", -droga);
    });
  },
};
