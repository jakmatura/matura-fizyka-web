// Wspólne części animacji o magnetyzmie: symbole pola prostopadłego do rysunku, stałe, spacje przed jednostkami.
const [LADUNEK, M_ELEKTRON, M_PROTON] = [1.602e-19, 9.109e-31, 1.673e-27];
const PRAD = "#e0912f";

// Symbole pola w węzłach siatki; ``ustawPole`` wybiera zwrot: przed płaszczyznę (kropka) albo za nią (krzyżyk).
const pole = (xs, ys) => {
  const wezly = xs.flatMap((x) => ys.map((y) => [x, y]));
  return `<g fill="none" stroke="#a3b1c2" stroke-width="2">${wezly.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join("")}
    <path id="krzyzyki" d="${wezly.map(([x, y]) => `M${x - 5.5} ${y - 5.5}l11 11M${x + 5.5} ${y - 5.5}l-11 11`).join("")}"/><g id="kropki" fill="#a3b1c2" stroke="none">${wezly.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g></g>`;
};

function ustawPole(element, przed) {
  element.querySelector("#kropki").setAttribute("visibility", przed ? "visible" : "hidden");
  element.querySelector("#krzyzyki").setAttribute("visibility", przed ? "hidden" : "visible");
}

function sklejMagnes(element) {
  for (const li of element.querySelectorAll(".wartosci li")) li.innerHTML = li.innerHTML.replace(/(\d) (?=(cm|m|s|ns|N|mN|T|mT|V|A|mA|W|mW|Ω)(?![a-ząćęłńóśźż]))/g, "$1\u00a0");
}
