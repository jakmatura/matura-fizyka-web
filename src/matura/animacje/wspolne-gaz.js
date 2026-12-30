// Wspólne części animacji o gazie: przemiany, cylinder z cząsteczkami, układ współrzędnych i słupki.
const R = 8.31;
const BARWY = { W: "#0f9d77", Q: "#e0574a", odd: "#3b7ddd", U: "#8b5cf6", T: "#d9822b" };

// Przemiana między stanami [V, p]; na wykresie p(V) odcinek prosty albo izoterma. ``cv`` w jednostkach R.
// W to praca wykonana przez gaz, Q ciepło pobrane (ujemne: oddane).
function przemiana([Va, pa], [Vb, pb], izoterma = false, cv = 1.5) {
  const W = izoterma ? pa * Va * Math.log(Vb / Va) : ((pa + pb) / 2) * (Vb - Va);
  const dU = cv * (pb * Vb - pa * Va);
  return { W, dU, Q: dU + W };
}

// Stan [V, p] w części t (od 0 do 1) przemiany.
function stanPrzemiany([Va, pa], [Vb, pb], t, izoterma = false) {
  const V = Va + (Vb - Va) * t;
  return [V, izoterma ? (pa * Va) / V : pa + (pb - pa) * t];
}

// Liczba bez zbędnych zer na końcu.
const krotko = (x, miejsca = 2) => liczba(+x.toFixed(miejsca), miejsca).replace(/(,\d*?)0+$/, "$1").replace(/,$/, "");

// Indeks dolny i górny: w HTML oraz w tekście SVG.
const dol = (a, b) => `<i>${a}</i><sub>${b}</sub>`;
const ind = (a, b, dy = 5) => `${a}<tspan dy="${dy}" style="font-size:72%">${b}</tspan>`;

const OPIS_SILY = "Czarna strzałka to siła, która trzyma tłok.";

function barwaGazu(T) {
  const t = ogranicz(T, 0, 1);
  const [a, b] = t < 0.5 ? [[176, 208, 246], [250, 232, 190]] : [[250, 232, 190], [246, 160, 134]];
  const u = t < 0.5 ? 2 * t : 2 * t - 1;
  return `rgb(${a.map((k, i) => Math.round(k + (b[i] - k) * u)).join(",")})`;
}

// Poziomy cylinder: zamknięty z lewej w punkcie x, z prawej tłok. ``rysuj`` dostaje długość gazu w pikselach,
// temperaturę względną (0 do 1), długość strzałki siły trzymającej tłok i znak wymiany ciepła.
function cylinder(id, { x, y, dlugosc, wysokosc = 80, ile = 30, blokada = false, otwarty = 16 }) {
  const czastki = Array.from({ length: ile }, () => {
    const kat = Math.random() * 2 * Math.PI;
    return { u: Math.random(), v: Math.random(), a: Math.cos(kat), b: Math.sin(kat) };
  });
  const [r, dno] = [4, y + wysokosc];
  const svg = `
    <rect id="${id}gaz" x="${x}" y="${y}" height="${wysokosc}"/>
    <g fill="#334155">${czastki.map((_, i) => `<circle id="${id}c${i}" r="${r}"/>`).join("")}</g>
    <path d="M${x + dlugosc + otwarty} ${y - 4}H${x - 4}V${dno + 4}H${x + dlugosc + otwarty}" fill="none" stroke="#475569" stroke-width="7"/>
    <g id="${id}tlok"><rect y="${y}" width="14" height="${wysokosc}" fill="#64748b"/>${blokada ? `<path d="M14 ${y}h14v16h-14ZM14 ${dno}h14v-16h-14Z" fill="#1d2733"/>` : ""}<path id="${id}sila" fill="#1d2733" stroke="#1d2733" stroke-width="5"/></g>
    <g id="${id}cieplo"><path id="${id}strzalka" stroke-width="9"/><text id="${id}opis" x="${x + 44}" y="${dno + 31}"></text></g>`;
  return {
    svg,
    rysuj(element, { s, T, F = 0, Q = 0, dt = 0, widac = ile }) {
      const $ = (n) => element.querySelector("#" + id + n);
      $("gaz").setAttribute("width", s);
      $("gaz").setAttribute("fill", barwaGazu(T));
      $("tlok").setAttribute("transform", `translate(${x + s} 0)`);
      strzalka($("sila"), 14 + F, y + wysokosc / 2, -F, 0);
      const v = 40 + 190 * Math.sqrt(Math.max(0, T)); // prędkość cząsteczek rośnie jak pierwiastek z temperatury
      czastki.forEach((c, i) => {
        c.u += (c.a * v * dt) / Math.max(20, s - 2 * r);
        c.v += (c.b * v * dt) / (wysokosc - 2 * r);
        if (c.u < 0 || c.u > 1) [c.a, c.u] = [-c.a, ogranicz(c.u, 0, 1)];
        if (c.v < 0 || c.v > 1) [c.b, c.v] = [-c.b, ogranicz(c.v, 0, 1)];
        $("c" + i).setAttribute("cx", x + r + c.u * (s - 2 * r));
        $("c" + i).setAttribute("cy", y + r + c.v * (wysokosc - 2 * r));
        $("c" + i).setAttribute("visibility", i < widac ? "visible" : "hidden");
      });
      $("cieplo").setAttribute("visibility", Q ? "visible" : "hidden");
      const barwa = Q > 0 ? BARWY.Q : BARWY.odd;
      $("strzalka").setAttribute("stroke", barwa);
      $("strzalka").setAttribute("fill", barwa);
      strzalka($("strzalka"), x + 24, Q > 0 ? dno + 38 : dno + 6, 0, Q > 0 ? -32 : 32);
      $("opis").textContent = Q > 0 ? "pobiera ciepło" : "oddaje ciepło";
    },
  };
}

// Układ współrzędnych z siatką; ``osie`` przyjmuje podziałki [wartość, opis].
function uklad({ x, y, szer, wys, xmax, ymax }) {
  const X = (v) => x + (v / xmax) * szer;
  const Y = (p) => y - (p / ymax) * wys;
  return {
    X,
    Y,
    zX: (px) => ((px - x) / szer) * xmax,
    zY: (py) => ((y - py) / wys) * ymax,
    osie: (osX, osY, opisX, opisY) => `
      <path d="${osX.map(([v]) => `M${X(v)} ${y}V${y - wys}`).join("")}${osY.map(([p]) => `M${x} ${Y(p)}H${x + szer}`).join("")}" stroke="#c3ccd6" stroke-dasharray="6 5"/>
      <path d="M${x} ${y + 6}V${y - wys - 14}M${x - 6} ${y}H${x + szer + 14}" stroke="#1d2733" stroke-width="3"/>
      <path d="M${x - 6} ${y - wys - 10}l6 -14l6 14ZM${x + szer + 10} ${y - 6}l14 6l-14 6Z" fill="#1d2733"/>
      ${osX.map(([v, o]) => `<text x="${X(v)}" y="${y + 26}" text-anchor="middle">${o}</text>`).join("")}
      ${osY.map(([p, o]) => `<text x="${x - 12}" y="${Y(p) + 6}" text-anchor="end">${o}</text>`).join("")}
      <text x="${x - 14}" y="${y + 22}" text-anchor="end">0</text>
      <text x="${x + szer + 20}" y="${y + 26}" text-anchor="end">${opisX}</text>
      <text x="${x + 14}" y="${y - wys - 8}">${opisY}</text>`,
  };
}

// Ścieżka SVG przemiany w układzie ``u``.
function sciezka(u, a, b, izoterma = false) {
  const n = izoterma ? 40 : 1;
  return [...Array(n + 1).keys()].map((i) => stanPrzemiany(a, b, i / n, izoterma)).map(([V, p], i) => `${i ? "L" : "M"}${u.X(V)} ${u.Y(p)}`).join("");
}

// Przemiana w kółko: 4 s od początku do końca, chwila postoju i szybki powrót. Zwraca część przemiany od 0 do 1.
const OBIEG = 6;
const wKolko = (czas) => (czas < 4 ? czas / 4 : czas < 5 ? 1 : 6 - czas);

// Grot pokazujący kierunek w środku odcinka z (x1, y1) do (x2, y2).
function grot(x1, y1, x2, y2) {
  const kat = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return `<path d="M-7 -8L9 0L-7 8Z" transform="translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${kat})"/>`;
}

// Uchwyt do przeciągania z dużym polem dotyku.
const uchwyt = (id, barwa = "#1d2733") => `<g id="${id}" class="chwyt"><circle r="30" fill="transparent"/><circle r="11" fill="${barwa}" stroke="#fff" stroke-width="3"/></g>`;

// Słupki pod rysunkiem: [id, opis]; ``slupek`` ustawia części [wartość, barwa] i podpis.
const slupki = (lista) => `<div class="slupki">${lista.map(([id, opis]) => `<div><span>${opis}</span><i id="${id}"></i><b id="o${id}"></b></div>`).join("")}</div>`;

function slupek(element, id, czesci, max, opis = "") {
  element.querySelector("#" + id).innerHTML = czesci.map(([w, barwa]) => `<u style="width:${ogranicz((100 * Math.abs(w)) / max, 0, 100)}%;background:${barwa}"></u>`).join("");
  element.querySelector("#o" + id).innerHTML = opis;
}
