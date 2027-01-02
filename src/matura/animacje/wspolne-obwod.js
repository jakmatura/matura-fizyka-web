// Wspólne części animacji o obwodach: kropki prądu płynące po łamanej, oporniki, mierniki, żarówka.
const ODSTEP = 34; // odległość kropek; prąd to liczba kropek mijających punkt, więc jest proporcjonalny do ich prędkości

function kropkiNaTrasie(trasa, faza) {
  const wynik = [];
  let c = ((faza % ODSTEP) + ODSTEP) % ODSTEP;
  for (let i = 1; i < trasa.length; i++) {
    const [[x1, y1], [x2, y2]] = [trasa[i - 1], trasa[i]];
    const d = Math.hypot(x2 - x1, y2 - y1);
    for (; c < d; c += ODSTEP) wynik.push(`<circle cx="${(x1 + ((x2 - x1) * c) / d).toFixed(1)}" cy="${(y1 + ((y2 - y1) * c) / d).toFixed(1)}" r="5"/>`);
    c -= d;
  }
  return wynik.join("");
}

const przewod = (trasa) => `M${trasa.map((p) => p.join(" ")).join("L")}`;
const miernik = (x, y, litera) => `<circle cx="${x}" cy="${y}" r="21" fill="#fff" stroke="#1d2733" stroke-width="2.5"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-weight="600">${litera}</text>`;
const opornikObwodu = (id, x, y) => `<rect id="${id}" x="${x - 38}" y="${y - 14}" width="76" height="28" fill="#f1f4f8" stroke="#1d2733" stroke-width="2.5"/>`;

// Barwa rozżarzonego włókna: szara poniżej 800 K, potem czerwona, pomarańczowa i prawie biała.
function barwaWlokna(T) {
  const u = ogranicz((T - 800) / 2800, 0, 1);
  if (u === 0) return "rgb(100,110,122)";
  return `rgb(${Math.round(190 + 65 * Math.min(1, 3 * u))},${Math.round(40 + 205 * u ** 0.8)},${Math.round(30 + 170 * u ** 2)})`;
}

const zarowka = (x, y) => `<g transform="translate(${x} ${y})"><circle id="blask" r="62" fill="#fde047"/><path d="M-16 34C-16 20 -34 14 -34 -8A34 34 0 1 1 34 -8C34 14 16 20 16 34Z" fill="#fffdf2" stroke="#1d2733" stroke-width="2.5"/>
  <path d="M-8 34L-16 -6M8 34L16 -6" stroke="#64748b" stroke-width="2.5"/><path id="wlokno" d="M-16 -6L-12 -14L-8 -2L-4 -14L0 -2L4 -14L8 -2L12 -14L16 -6" fill="none" stroke-width="4" stroke-linejoin="round"/>
  <rect x="-15" y="34" width="30" height="20" rx="3" fill="#94a3b8" stroke="#1d2733" stroke-width="2"/></g>`;

function ustawZarowke(element, T, jasnosc) {
  element.querySelector("#wlokno").setAttribute("stroke", barwaWlokna(T));
  element.querySelector("#blask").setAttribute("opacity", ogranicz(jasnosc, 0, 1) * 0.75);
}
