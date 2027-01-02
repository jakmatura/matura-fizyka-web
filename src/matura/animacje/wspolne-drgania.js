// Wspólne części animacji o drganiach: sprężyna, wykres zależności od czasu, powtarzanie całych okresów.
const SILY = { s: "#d64f42", g: "#8b5cf6", w: "#0f766e", v: "#2f6fd0", a: "#e0912f" };

// Zwoje sprężyny od s1 do s2 na prostej b; ``pion`` wybiera sprężynę pionową albo poziomą.
function zwoje(s1, s2, b, pion = true, n = 9, r = 11) {
  const punkt = (s, d) => (pion ? `${(b + d).toFixed(1)} ${s.toFixed(1)}` : `${s.toFixed(1)} ${(b + d).toFixed(1)}`);
  const [od, krok] = [s1 + 8, (s2 - s1 - 16) / (2 * n)];
  const srodek = Array.from({ length: 2 * n }, (_, i) => punkt(od + (i + 0.5) * krok, i % 2 ? -r : r));
  return `M${[punkt(s1, 0), punkt(od, 0), ...srodek, punkt(s2 - 8, 0), punkt(s2, 0)].join("L")}`;
}

// Wykres wielkości o obu znakach: oś czasu na wysokości y, zakres ±max na wysokości ±wys.
function wykresCzasu({ x, y, szer, wys, tmax, max, kt, kw, mt = 1, mw = 1, opis }) {
  const X = (t) => x + (t / tmax) * szer;
  const Y = (w) => y - (w / max) * wys;
  const podzialka = (krok, do_, od = 0) => Array.from({ length: Math.round((do_ - od) / krok) + 1 }, (_, i) => +(od + i * krok).toFixed(3));
  const [czasy, wartosci] = [podzialka(kt, Math.floor(tmax / kt + 1e-9) * kt), podzialka(kw, max, -max)];
  return {
    X,
    Y,
    krzywa: (f) => "M" + Array.from({ length: 241 }, (_, i) => `${X((i / 240) * tmax).toFixed(1)} ${Y(f((i / 240) * tmax)).toFixed(1)}`).join("L"),
    osie: `<path d="${czasy.map((t) => `M${X(t)} ${y - wys}V${y + wys}`).join("")}${wartosci.map((w) => `M${x} ${Y(w)}h${szer}`).join("")}" stroke="#d5dbe2"/>
      <path d="M${x} ${y + wys}V${y - wys - 8}M${x} ${y}h${szer + 8}" stroke="#1d2733" stroke-width="2.5"/>
      ${czasy.map((t) => `<text x="${X(t)}" y="${y + wys + 22}" text-anchor="middle">${t ? liczba(t, mt) : 0}</text>`).join("")}
      ${wartosci.map((w) => `<text x="${x - 8}" y="${Y(w) + 6}" text-anchor="end">${w ? liczba(w, mw) : 0}</text>`).join("")}
      <text x="${x + szer + 14}" y="${y + 6}"><tspan font-style="italic">t</tspan>, s</text>
      <text x="${x}" y="${y - wys - 16}" text-anchor="middle">${opis}</text>`,
  };
}

// Najdłuższy czas złożony z całych okresów: po nim animacja wraca do zera bez skoku.
const caleOkresy = (T, tmax) => Math.max(1, Math.floor(tmax / T + 1e-9)) * T;
const procent = (x) => `${Math.round(100 * Math.abs(x))}%`;

// Linia wymiarowa z kreskami na końcach, pozioma albo pionowa.
const wymiar = (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}` + (x1 === x2 ? `M${x1 - 6} ${y1}h12M${x2 - 6} ${y2}h12` : `M${x1} ${y1 - 6}v12M${x2} ${y2 - 6}v12`);
