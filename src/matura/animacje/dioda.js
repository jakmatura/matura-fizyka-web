// Dioda LED: długość fali w nm, moc w mW.
const [H, C, E_ELEM] = [6.63e-34, 3e8, 1.6e-19];
const fizyka = {
  energia: (lam) => (H * C) / (lam * 1e-9) / E_ELEM, // w eV, liczbowo równa napięciu w V
  fotony: (lam, P) => (P * 1e-3 * lam * 1e-9) / (H * C), // na sekundę
};

// Przybliżona barwa światła o danej długości fali.
function barwa(lam) {
  const p = [[380, 110, 0, 160], [440, 40, 40, 255], [490, 0, 200, 255], [520, 0, 200, 60], [580, 250, 215, 0], [620, 255, 110, 0], [660, 225, 0, 0], [750, 130, 0, 0]];
  let i = 0;
  while (i < p.length - 2 && lam > p[i + 1][0]) i++;
  const u = ogranicz((lam - p[i][0]) / (p[i + 1][0] - p[i][0]), 0, 1);
  return `rgb(${[1, 2, 3].map((j) => Math.round(p[i][j] + (p[i + 1][j] - p[i][j]) * u)).join(" ")})`;
}

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const PACZKA = 1e16; // tyle fotonów oznacza jedna narysowana falka
    const [W0, W1] = [40, 600];
    const ZAKRES = { lam: [380, 750], P: [1, 20] };
    const paski = Array.from({ length: 74 }, (_, i) => `<rect x="${W0 + ((W1 - W0) * i) / 74}" y="292" width="${(W1 - W0) / 74 + 0.6}" height="30" fill="${barwa(382.5 + 5 * i)}"/>`).join("");
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 372" role="img" aria-label="Dioda wysyłająca fotony">
        <rect width="640" height="372" fill="#101826"/>
        <circle id="blask" cx="86" cy="130" r="70" opacity="0.3"/><g id="falki" fill="none" stroke-width="3"></g>
        <path d="M66 170V216M98 170V216" stroke="#94a3b8" stroke-width="5"/><path id="dioda" d="M50 172V124a34 34 0 0 1 68 0V172Z" stroke="#e2e8f0" stroke-width="3"/>
        ${paski}<path id="wskaznik" stroke="#fff" stroke-width="3"/>
        <text id="opisL" text-anchor="middle" y="272" style="fill:#fff"></text><text x="${W0}" y="350" style="fill:#fff">380 nm</text><text x="${W1}" y="350" text-anchor="end" style="fill:#fff">750 nm</text>
        <g id="raczka" class="chwyt"><rect x="-26" y="-32" width="52" height="64" fill="transparent"/><circle r="13" fill="#fff" stroke="#1d2733" stroke-width="2"/><path d="M-7 0H7M-3 -4l-4 4l4 4M3 -4l4 4l-4 4" fill="none" stroke="#1d2733" stroke-width="2"/></g>
      </svg></div>
      <p class="podpis">Przeciągaj uchwyt po widmie przy stałej mocy. Jedna falka to 10<sup>16</sup> fotonów.</p>
      <div class="suwaki">${suwak("lam", "Długość fali <i>λ</i>", 380, 750, 1)}${suwak("P", "Moc światła <i>P</i>", 1, 20, 0.5)}</div>
      <ul class="wartosci">
        <li><i>E</i> = <i>hc</i>/<i>λ</i> = <b id="E"></b></li>
        <li><i>U</i> = <i>E</i>/<i>e</i> = <b id="U"></b></li>
        <li><i>N</i> = <i>Pt</i>/<i>E</i> = <b id="N"></b> fotonów w ciągu sekundy</li>
      </ul>
      <p class="podpis">Elektron traci energię <i>E</i>, a dioda wysyła foton o tej energii</p>
      <svg viewBox="0 0 640 170" role="img" aria-label="Poziomy energii elektronu w diodzie">
        <rect x="60" y="146" width="330" height="16" fill="#94a3b8"/><rect id="gora" x="60" width="330" height="16" fill="#94a3b8"/>
        <path id="przerwa" stroke-width="4"/><text id="opisE" x="330"></text><circle id="elektron" r="9" fill="#1d4ed8"/><text x="404" y="160">niższa energia</text><text id="opisGora" x="404">wyższa energia</text></svg>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let lam, P, zapas = 0, faza = 0, falki = [];
    const POZIOM = 146;
    const wysokosc = () => fizyka.energia(lam) * 38;

    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "lam") lam = w;
      if (nazwa === "P") P = w;
      opisz();
    }
    function wroc() {
      ({ lam, P } = dane);
      opisz();
    }
    function opisz() {
      const E = fizyka.energia(lam);
      const N = fizyka.fotony(lam, P);
      const kolor = barwa(lam);
      [$("lam").value, $("P").value] = [lam, P];
      $("wlam").textContent = liczba(lam, 0) + " nm";
      $("wP").textContent = liczba(P, 1) + " mW";
      $("E").textContent = liczba(E) + " eV";
      $("U").textContent = liczba(E) + " V";
      $("N").innerHTML = `${liczba(N / 1e16)}·10<sup>16</sup>`;
      const x = W0 + ((lam - 380) / 370) * (W1 - W0);
      $("raczka").setAttribute("transform", `translate(${x} 307)`);
      $("wskaznik").setAttribute("d", `M${x} 280V322`);
      $("opisL").setAttribute("x", ogranicz(x, 80, 560));
      $("opisL").textContent = `λ = ${liczba(lam, 0)} nm`;
      $("dioda").setAttribute("fill", kolor);
      $("blask").setAttribute("fill", kolor);
      const y = POZIOM - wysokosc();
      $("gora").setAttribute("y", y - 16);
      $("opisGora").setAttribute("y", y - 2);
      $("przerwa").setAttribute("stroke", kolor);
      $("przerwa").setAttribute("fill", kolor);
      strzalka($("przerwa"), 312, y, 0, wysokosc());
      $("opisE").setAttribute("y", (y + POZIOM) / 2 + 6);
      $("opisE").textContent = `E = ${liczba(E)} eV`;
    }
    function nowaFalka() {
      const dl = lam / 26; // długość fali na rysunku, proporcjonalna do prawdziwej
      let d = "";
      for (let i = 0; i <= 48; i++) {
        const x = (i / 48) * 4 * dl;
        d += `${i ? "L" : "M"}${x.toFixed(1)} ${(-9 * Math.sin((x / dl) * 2 * Math.PI) * Math.sin((i / 48) * Math.PI)).toFixed(1)}`;
      }
      const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
      el.setAttribute("d", d);
      el.setAttribute("stroke", barwa(lam));
      const kat = (Math.random() - 0.5) * 0.75;
      falki.push({ el: $("falki").appendChild(el), kat, r: 34 });
    }

    chwytanie($("scena"), $("raczka"), (p) => ustaw("lam", 380 + ((p.x - W0) / (W1 - W0)) * 370));
    const stan = sterowanie(element, ["lam", "P"], ustaw, wroc);
    wroc();
    petla((dt) => {
      if (!stan.stoi) {
        zapas += (fizyka.fotony(lam, P) / PACZKA) * dt;
        while (zapas >= 1) {
          zapas -= 1;
          nowaFalka();
        }
        for (const q of falki) q.r += 190 * dt;
        falki = falki.filter((q) => q.r < 600 || q.el.remove());
        faza = (faza + dt / 1.4) % 1;
      }
      for (const q of falki) q.el.setAttribute("transform", `translate(86 130) rotate(${(q.kat * 180) / Math.PI}) translate(${q.r} 0)`);
      const y = POZIOM - wysokosc();
      const spadek = ogranicz((faza - 0.35) / 0.3, 0, 1) ** 2;
      $("elektron").setAttribute("cx", 180);
      $("elektron").setAttribute("cy", y - 8 + spadek * (wysokosc() + 16));
    });
  },
};
