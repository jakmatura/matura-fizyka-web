// Wspólne części animacji o orbitach. Odległość w au, czas w latach, masa centrum w masach Słońca: wtedy a³/T² = M.
const BARWY = { v: "#2f6fd0", F: "#d64f42", a: "#0f9d77", pole: "#f2b84b", Ziemia: "#3b7ddd", Slonce: "#f5b301", U: "#8b5cf6" };
const V_ZIEMI = 29.78; // prędkość Ziemi na orbicie w km/s, czyli 2π au na rok

const ulamek = (x) => x - Math.floor(x);

// Równanie Keplera E − e·sin E = M dla M od 0 do 2π; z punktu startowego π metoda Newtona zawsze jest zbieżna.
function kepler(M, e) {
  let E = Math.PI;
  for (let i = 0; i < 50; i++) {
    const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= d;
    if (Math.abs(d) < 1e-12) break;
  }
  return E;
}

// Orbita o najmniejszej odległości rP i największej rA. Centrum leży w punkcie (0, 0), punkt P w (−rP, 0), punkt A w (rA, 0).
// ``faza`` to część okresu od przejścia przez P; ciało rusza z P w stronę dodatnich y.
function orbita(rP, rA, masa = 1) {
  const a = (rP + rA) / 2;
  const [e, b, T] = [(rA - rP) / (rA + rP), Math.sqrt(rP * rA), Math.sqrt(a ** 3 / masa)];
  return {
    a,
    b,
    e,
    T,
    stan(faza) {
      const E = kepler(2 * Math.PI * ulamek(faza), e);
      const [s, c] = [Math.sin(E), Math.cos(E)];
      const w = (2 * Math.PI) / T / (1 - e * c);
      const [vx, vy] = [a * s * w, b * c * w];
      return { x: a * (e - c), y: b * s, r: a * (1 - e * c), vx, vy, v: Math.hypot(vx, vy) };
    },
    // Faza punktu orbity leżącego w tym samym kierunku co (x, y).
    faza(x, y) {
      const E = Math.atan2(y / b, e - x / a);
      return ulamek((E - e * Math.sin(E)) / (2 * Math.PI));
    },
  };
}

// Strzałka z literą; ``rysujWektor`` ustawia ją od (x, y) o składowych (dx, dy), literę przy grocie albo obok środka.
const wektor = (id, barwa, opis = "") =>
  `<path id="${id}" fill="${barwa}" stroke="${barwa}" stroke-width="4"/>${opis ? `<text id="n${id}" text-anchor="middle" style="fill:${barwa};font-style:italic">${opis}</text>` : ""}`;

function rysujWektor(element, id, x, y, dx, dy, obok = false) {
  strzalka(element.querySelector("#" + id), x, y, dx, dy);
  const napis = element.querySelector("#n" + id);
  if (!napis) return;
  const d = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / d, dy / d];
  ustawTekst(napis, obok ? x + dx / 2 - uy * 16 : x + dx + ux * 15, (obok ? y + dy / 2 + ux * 16 : y + dy + uy * 15) + 6);
  napis.setAttribute("visibility", d < 12 ? "hidden" : "visible");
}

// Uchwyt orbity: pusty w środku, żeby nie wyglądał jak ciało niebieskie.
const raczka = (id) => `<g id="${id}" class="chwyt"><circle r="30" fill="transparent"/><circle r="9" fill="#fff" stroke="#1d2733" stroke-width="4"/></g>`;

// Podpis o środku w (x, y). Gdyby wystawał poza rysunek, trafia do (x2, y2), a na koniec jest dosuwany do brzegu.
function ustawTekst(element, x, y, x2 = x, y2 = y) {
  const { width, height } = element.ownerSVGElement.viewBox.baseVal;
  const w = Math.min(x, x2, width - x, width - x2) < 80 ? element.getComputedTextLength() / 2 + 4 : 0;
  if (x < w || x > width - w || y < 20 || y > height - 8) [x, y] = [x2, y2];
  element.setAttribute("x", ogranicz(x, w, width - w));
  element.setAttribute("y", ogranicz(y, 20, height - 8));
}

// Zapis wykładniczy, na przykład 3,6 · 10⁶.
function naukowa(x, miejsca = 1) {
  let n = Math.floor(Math.log10(x));
  if (+(x / 10 ** n).toFixed(miejsca) >= 10) n += 1;
  return `${liczba(x / 10 ** n, miejsca)} · 10<sup>${n}</sup>`;
}

// Liczba lat z właściwą formą słowa: 51 lat, 22 lata, 4,7 roku.
function lata(T) {
  if (T < 10) return `${liczba(T, 1)} roku`;
  const n = Math.round(T);
  return `${n} ${n % 10 >= 2 && n % 10 <= 4 && Math.floor(n / 10) % 10 !== 1 ? "lata" : "lat"}`;
}
