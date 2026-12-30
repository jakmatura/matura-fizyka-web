// Rozpady potasu-40 w bananie. T w latach.
const ROK = 3.16e7;
const fizyka = {
  aktywnosc: (N, T) => (Math.LN2 / (T * ROK)) * N,
  zostaje: (t, T) => 2 ** (-t / T), // ułamek jąder po czasie t
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const MLD = 1e9;
    const ZAKRES = { ile: [1, 5], T: [0.3, 5], t: [0, 6] };
    const [WX, WY, WS, WW] = [54, 190, 330, 165]; // początek i rozmiar wykresu
    const JADRA = 200;
    // Każde narysowane jądro rozpada się, gdy ułamek pozostałych spadnie poniżej jego progu.
    const progi = Array.from({ length: JADRA }, (_, i) => (i + 0.5) / JADRA);
    for (let i = JADRA - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [progi[i], progi[j]] = [progi[j], progi[i]];
    }
    const kropki = progi.map((_, i) => `<circle cx="${436 + (i % 20) * 10}" cy="${38 + Math.floor(i / 20) * 15}" r="4"/>`).join("");
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 230" role="img" aria-label="Rozpady promieniotwórcze w bananach">
        <rect width="640" height="230" fill="#22303f"/><g id="banany"></g><g id="blyski" fill="#fff"></g>
        <text x="16" y="28" id="licznik" style="fill:#fff"></text></svg></div>
      <p class="podpis">Każdy błysk to jeden rozpad, w prawdziwym tempie dla wybranej chwili <i>t</i>.</p>
      <div class="scena"><svg id="wykres" viewBox="0 0 640 230" role="img" aria-label="Wykres liczby jąder od czasu">
        <path d="M${WX} 14V${WY}H${WX + WS + 14}" fill="none" stroke="#5b6877" stroke-width="2"/>
        <text x="4" y="30">100%</text><text x="${WX - 8}" y="${WY + 5}" text-anchor="end">0</text><text x="${WX + WS + 14}" y="${WY + 32}" text-anchor="end">czas, mld lat</text>
        ${[1, 2, 3, 4, 5, 6].map((i) => `<text x="${WX + (i / 6) * WS}" y="${WY + 17}" text-anchor="middle" style="font-size:14px">${i}</text>`).join("")}
        <path d="M${WX + (4.5 / 6) * WS} 34V${WY}" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="5 5"/><text x="${WX + (4.5 / 6) * WS}" y="27" text-anchor="middle" style="fill:#1d4ed8">wiek Ziemi</text>
        <path id="polowa" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 4"/><text id="opisT" style="font-size:15px"></text>
        <path id="krzywa" fill="none" stroke="#0f766e" stroke-width="3.5"/><g id="jadra">${kropki}</g>
        <text x="531" y="${WY + 32}" text-anchor="middle" id="opisJ"></text>
        <g id="raczka" class="chwyt"><circle r="28" fill="transparent"/><circle r="12" fill="#334155"/><path d="M-7 0H7M-3 -4l-4 4l4 4M3 -4l4 4l-4 4" fill="none" stroke="#fff" stroke-width="2"/></g></svg></div>
      <p class="podpis">Przeciągaj punkt po krzywej, aby przesunąć się w czasie o miliardy lat. Pomarańczowe jądra jeszcze się nie rozpadły.</p>
      <div class="suwaki">${suwak("ile", "Liczba bananów", 1, 5, 1)}${suwak("T", "Czas połowicznego rozpadu <i>T</i><sub>1/2</sub>", 0.3, 5, 0.05)}${suwak("t", "Czas <i>t</i>", 0, 6, 0.01)}</div>
      <ul class="wartosci">
        <li>Jądra <sup>40</sup>K teraz: <i>N</i> = <b id="N"></b></li>
        <li><i>A</i> = <i>N</i> ln 2/<i>T</i><sub>1/2</sub> = <b id="A"></b></li>
        <li>W ciągu 100 lat aktywność maleje o <b id="sto"></b></li>
      </ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let ile, T, t, blyski = [], rozpady = 0, czas = 0;
    const miejsce = (i) => [(ile === 1 ? 320 : ile === 2 ? 235 : 150) + (i % 3) * 170 + (i > 2 ? 80 : 0), i > 2 ? 172 : ile > 3 ? 84 : 118];
    const N = () => ile * dane.N * fizyka.zostaje(t, T);

    function zeruj() {
      [rozpady, czas] = [0, 0];
    }
    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "ile") ile = w;
      if (nazwa === "T") T = w;
      if (nazwa === "t") t = w;
      zeruj();
      opisz();
    }
    function wroc() {
      [ile, T, t] = [1, 1.25, 0];
      zeruj();
      opisz();
    }
    const naWykresie = (x) => [WX + (x / 6) * WS, WY - fizyka.zostaje(x, T) * WW];
    function opisz() {
      const zostaje = fizyka.zostaje(t, T);
      [$("ile").value, $("T").value, $("t").value] = [ile, T, t];
      $("wile").textContent = ile;
      $("wT").textContent = liczba(T) + " mld lat";
      $("wt").textContent = liczba(t) + " mld lat";
      const [m, w] = N().toExponential(2).split("e");
      $("N").innerHTML = `${m.replace(".", ",")}·10<sup>${+w}</sup>`;
      $("A").textContent = liczba(fizyka.aktywnosc(N(), T * MLD), 1) + " Bq";
      $("sto").textContent = (100 * (1 - fizyka.zostaje(100, T * MLD))).toFixed(7).replace(".", ",") + "%";
      $("banany").innerHTML = Array.from({ length: ile }, (_, i) => `<path transform="translate(${miejsce(i)})" d="M-70 -22C-52 30 40 40 72 -16L66 -24C36 6 -30 4 -58 -30Z" fill="#facc15" stroke="#a16207" stroke-width="3" stroke-linejoin="round"/>`).join("");
      $("krzywa").setAttribute("d", Array.from({ length: 61 }, (_, i) => (i ? "L" : "M") + naWykresie(i / 10).map((x) => x.toFixed(1)).join(" ")).join(""));
      const [px, py] = naWykresie(T);
      $("polowa").setAttribute("d", `M${WX} ${py}H${px}V${WY}`);
      $("opisT").setAttribute("x", px + 6);
      $("opisT").setAttribute("y", py - 6);
      $("opisT").textContent = "połowa";
      $("raczka").setAttribute("transform", `translate(${naWykresie(t)})`);
      $("opisJ").textContent = `zostało ${liczba(100 * zostaje, 0)}%`;
      [...$("jadra").children].forEach((k, i) => k.setAttribute("fill", progi[i] < zostaje ? "#ea580c" : "#d5dbe2"));
    }

    chwytanie($("wykres"), $("raczka"), (p) => ustaw("t", ((p.x - WX) / WS) * 6));
    const stan = sterowanie(element, ["ile", "T", "t"], ustaw, wroc);
    wroc();
    petla((dt) => {
      if (!stan.stoi) {
        czas += dt;
        // Rozpady są losowe: liczba w krótkim czasie ma rozkład Poissona.
        let los = Math.random();
        const srednio = fizyka.aktywnosc(N(), T * MLD) * dt;
        for (let k = 0, p = Math.exp(-srednio); los > p && k < 60; k++, los -= p, p *= srednio / k) {
          rozpady += 1;
          const [bx, by] = miejsce(Math.floor(Math.random() * ile));
          const u = Math.random() * 2 - 1;
          const el = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          el.setAttribute("cx", bx + 56 * u);
          el.setAttribute("cy", by + 13 - 24 * u * u + (Math.random() - 0.5) * 12);
          blyski.push({ el: $("blyski").appendChild(el), wiek: 0 });
        }
        for (const b of blyski) b.wiek += dt / 0.45;
        blyski = blyski.filter((b) => b.wiek < 1 || b.el.remove());
      }
      for (const b of blyski) {
        b.el.setAttribute("r", 3 + 9 * b.wiek);
        b.el.setAttribute("opacity", 1 - b.wiek);
      }
      $("licznik").textContent = `${rozpady} rozpadów w ${liczba(czas, 1)} s` + (czas > 1 ? `, średnio ${liczba(rozpady / czas, 1)} na sekundę` : "");
    });
  },
};
