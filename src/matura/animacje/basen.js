// Lampa na dnie basenu: h w metrach, kąty w radianach, licząc od normalnej.
const fizyka = {
  katGraniczny: (n) => Math.asin(1 / n),
  promien: (h, n) => h * Math.tan(fizyka.katGraniczny(n)),
  // Kąt załamania w powietrzu; null przy całkowitym wewnętrznym odbiciu.
  zalamanie: (beta, n) => (n * Math.sin(beta) > 1 ? null : Math.asin(n * Math.sin(beta))),
  // Część energii odbita od powierzchni (wzory Fresnela, światło niespolaryzowane).
  odbicie(beta, n) {
    const g = fizyka.zalamanie(beta, n);
    if (g === null) return 1;
    const [a, b] = [Math.cos(beta), Math.cos(g)];
    return (((n * a - b) / (n * a + b)) ** 2 + ((a - n * b) / (a + n * b)) ** 2) / 2;
  },
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const RAD = Math.PI / 180;
    const [LX, DNO, PX] = [320, 346, 76];
    const ZAKRES = { h: [1, 3.2], beta: [0, 74], n: [1.1, 1.7] };
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 372" role="img" aria-label="Promienie światła z lampy na dnie basenu">
        <rect width="640" height="372" fill="#16233a"/><rect id="woda" width="640" fill="#1f5f8b"/><rect y="${DNO}" width="640" height="26" fill="#7c8794"/>
        <g id="wachlarz" stroke-width="1.5"></g>
        <path id="powierzchnia" stroke="#93c5fd" stroke-width="2"/><path id="krag" stroke="#fde047" stroke-width="7" stroke-linecap="round"/><text id="opisK" style="fill:#fde047"></text>
        <path id="normalna" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 5"/>
        <g fill="none" stroke-width="4" stroke-dasharray="14 8"><path id="padajacy" stroke="#fff"/><path id="odbity" stroke="#fb923c"/><path id="zalamany" stroke="#86efac"/></g>
        <text id="opisB" style="fill:#fff"></text><text id="opisC" text-anchor="end" style="fill:#86efac"></text>
        <path d="M${LX - 16} ${DNO}a16 14 0 0 1 32 0z" fill="#fde047" stroke="#1d2733" stroke-width="2"/>
        <g id="raczka2" class="chwyt"><circle r="26" fill="transparent"/><circle r="13" fill="#e2e8f0"/><path d="M0 -8v16M-4 -4l4 -4l4 4M-4 4l4 4l4 -4" fill="none" stroke="#1d2733" stroke-width="2"/></g><text id="opisH" x="50" style="fill:#fff"></text>
        <g id="raczka" class="chwyt"><circle r="26" fill="transparent"/><circle r="12" fill="#e2e8f0"/><path d="M-8 0H8M-4 -4l-4 4l4 4M4 -4l4 4l-4 4" fill="none" stroke="#1d2733" stroke-width="2"/></g>
      </svg></div>
      <p class="podpis">Przesuwaj punkt, w którym promień trafia w powierzchnię, oraz poziom wody (uchwyt po lewej).</p>
      <div class="suwaki">${suwak("h", "Głębokość <i>h</i>", 1, 3.2, 0.05)}${suwak("beta", "Kąt padania <i>β</i>", 0, 74, 0.5)}${suwak("n", "Współczynnik załamania <i>n</i>", 1.1, 1.7, 0.01)}</div>
      <ul class="wartosci">
        <li>sin <i>α</i><sub>gr</sub> = 1/<i>n</i>, więc <i>α</i><sub>gr</sub> = <b id="gr"></b></li>
        <li><i>R</i> = <i>h</i> tg <i>α</i><sub>gr</sub> = <b id="R"></b></li>
        <li id="zal"></li>
        <li>Do wody wraca <b id="odb"></b> energii tego promienia</li>
      </ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let h, beta, n, droga = 0;

    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "h") h = w;
      if (nazwa === "beta") beta = w;
      if (nazwa === "n") n = w;
      opisz();
    }
    function wroc() {
      ({ h, beta, n } = dane);
      opisz();
    }
    // Promień z lampy pod kątem ``kat``: punkt na powierzchni oraz końce promienia odbitego i załamanego.
    function promien(kat) {
      const y = DNO - h * PX;
      const x = LX + h * PX * Math.tan(kat);
      const g = fizyka.zalamanie(Math.abs(kat), n);
      const znak = Math.sign(kat);
      return {
        x, y, g,
        odbity: `M${x} ${y}L${x + (x - LX)} ${DNO}`,
        zalamany: g === null ? "" : `M${x} ${y}L${x + 420 * Math.sin(g) * znak} ${y - 420 * Math.cos(g)}`,
      };
    }
    function opisz() {
      [$("h").value, $("beta").value, $("n").value] = [h, beta, n];
      $("wh").textContent = liczba(h) + " m";
      $("wbeta").textContent = liczba(beta, 1) + "°";
      $("wn").textContent = liczba(n);
      const R = fizyka.promien(h, n);
      const p = promien(beta * RAD);
      const odbicie = fizyka.odbicie(beta * RAD, n);
      $("gr").textContent = liczba(fizyka.katGraniczny(n) / RAD, 1) + "°";
      $("R").textContent = liczba(R) + " m";
      $("zal").innerHTML = p.g === null ? "<b>Całkowite wewnętrzne odbicie:</b> <i>β</i> &gt; <i>α</i><sub>gr</sub>" : `<i>n</i> sin <i>β</i> = sin <i>γ</i>, więc <i>γ</i> = <b>${liczba(p.g / RAD, 1)}°</b>`;
      $("odb").textContent = liczba(100 * odbicie, 0) + "%";

      $("woda").setAttribute("y", p.y);
      $("woda").setAttribute("height", DNO - p.y);
      $("powierzchnia").setAttribute("d", `M0 ${p.y}H640`);
      $("krag").setAttribute("d", `M${LX - R * PX} ${p.y}H${LX + R * PX}`);
      $("opisK").setAttribute("x", LX - R * PX + 6);
      $("opisK").setAttribute("y", p.y - 12);
      $("opisK").textContent = `R = ${liczba(R)} m`;
      $("normalna").setAttribute("d", `M${p.x} ${p.y - 74}V${p.y + 74}`);
      $("padajacy").setAttribute("d", `M${LX} ${DNO - 8}L${p.x} ${p.y}`);
      $("odbity").setAttribute("d", p.odbity);
      $("odbity").setAttribute("opacity", 0.15 + 0.85 * odbicie);
      $("zalamany").setAttribute("d", p.zalamany);
      $("zalamany").setAttribute("opacity", 1 - odbicie);
      $("raczka").setAttribute("transform", `translate(${Math.min(p.x, 626)} ${p.y})`);
      $("raczka2").setAttribute("transform", `translate(24 ${p.y})`);
      $("opisH").setAttribute("y", p.y + 28);
      $("opisH").textContent = `h = ${liczba(h)} m`;
      $("opisB").setAttribute("x", Math.min(p.x, 540) + 12);
      $("opisB").setAttribute("y", p.y + 64);
      $("opisB").textContent = `β = ${liczba(beta, 1)}°`;
      $("opisC").setAttribute("x", Math.min(p.x, 628) - 10);
      $("opisC").setAttribute("y", p.y - 44);
      $("opisC").textContent = p.g === null ? "" : `γ = ${liczba(p.g / RAD, 1)}°`;
      let linie = "";
      for (let k = -72; k <= -6; k += 6) {
        const q = promien(k * RAD);
        const o = fizyka.odbicie(-k * RAD, n);
        linie += `<path d="M${LX} ${DNO - 8}L${q.x} ${q.y}" stroke="#fde68a" opacity="0.45"/><path d="${q.odbity}" stroke="#fb923c" opacity="${0.6 * o}"/>`;
        if (q.zalamany) linie += `<path d="${q.zalamany}" stroke="#fde68a" opacity="${0.6 * (1 - o)}"/>`;
      }
      $("wachlarz").innerHTML = linie;
    }

    chwytanie($("scena"), $("raczka"), (p) => ustaw("beta", Math.atan2(p.x - LX, h * PX) / RAD));
    chwytanie($("scena"), $("raczka2"), (p) => ustaw("h", (DNO - p.y) / PX));
    const stan = sterowanie(element, ["h", "beta", "n"], ustaw, wroc);
    wroc();
    // Kreski płyną z prędkością światła w danym ośrodku (w wodzie n razy wolniej).
    petla((dt) => {
      if (!stan.stoi) droga += 70 * dt;
      $("padajacy").setAttribute("stroke-dashoffset", -droga / n);
      $("odbity").setAttribute("stroke-dashoffset", -droga / n);
      $("zalamany").setAttribute("stroke-dashoffset", -droga);
    });
  },
};
