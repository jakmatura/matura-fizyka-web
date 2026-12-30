// Części wspólne dla animacji o gazie i o orbitach: układ współrzędnych, uchwyty, słupki, zapis liczb i symboli.
// Liczba bez zbędnych zer na końcu.
const krotko = (x, miejsca = 2) => liczba(+x.toFixed(miejsca), miejsca).replace(/(,\d*?)0+$/, "$1").replace(/,$/, "");

// Indeks dolny i górny: w HTML oraz w tekście SVG.
const dol = (a, b) => `<i>${a}</i><sub>${b}</sub>`;
const ind = (a, b, dy = 5) => `${a}<tspan dy="${dy}" style="font-size:72%">${b}</tspan>`;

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
