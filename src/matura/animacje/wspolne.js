// Narzędzia wspólne dla animacji.
const G = 9.81;

function liczba(x, miejsca = 2) {
  return x.toFixed(miejsca).replace(".", ",").replace("-", "−");
}

function ogranicz(x, od, do_) {
  return Math.min(do_, Math.max(od, x));
}

// Strzałka SVG od (x, y) o składowych (dx, dy); za krótka nie jest rysowana.
function strzalka(element, x, y, dx, dy) {
  const d = Math.hypot(dx, dy);
  if (d < 3) return element.setAttribute("d", "");
  const [ux, uy] = [dx / d, dy / d];
  const grot = Math.min(12, d);
  const [bx, by] = [x + dx - ux * grot, y + dy - uy * grot];
  element.setAttribute(
    "d",
    `M${x} ${y}L${bx} ${by}M${bx - uy * 5} ${by + ux * 5}L${x + dx} ${y + dy}L${bx + uy * 5} ${by - ux * 5}Z`
  );
}

// Chwytanie obiektu myszą lub palcem; ``ruch`` dostaje współrzędne w układzie rysunku.
function chwytanie(svg, obiekt, ruch, koniec = () => {}) {
  let trzyma = false;
  const punkt = (z) => new DOMPoint(z.clientX, z.clientY).matrixTransform(svg.getScreenCTM().inverse());
  // Samo touch-action nie działa na grupach SVG: przeglądarka przerywała chwyt i przewijała stronę.
  obiekt.addEventListener("touchstart", (z) => z.preventDefault(), { passive: false });
  obiekt.addEventListener("pointerdown", (z) => {
    trzyma = true;
    obiekt.setPointerCapture(z.pointerId);
    z.preventDefault();
    ruch(punkt(z));
  });
  obiekt.addEventListener("pointermove", (z) => trzyma && ruch(punkt(z)));
  const pusc = () => {
    if (trzyma) koniec();
    trzyma = false;
  };
  obiekt.addEventListener("pointerup", pusc);
  obiekt.addEventListener("pointercancel", pusc);
}

// Pętla animacji; ``klatka`` dostaje czas od poprzedniej klatki w sekundach.
function petla(klatka) {
  let poprzednio = null;
  const krok = (teraz) => {
    klatka(poprzednio === null ? 0 : Math.min(0.05, (teraz - poprzednio) / 1000));
    poprzednio = teraz;
    requestAnimationFrame(krok);
  };
  requestAnimationFrame(krok);
}

function suwak(id, opis, od, do_, krok) {
  return `<label>${opis} <b id="w${id}"></b><input type="range" id="${id}" min="${od}" max="${do_}" step="${krok}"></label>`;
}

function legenda(x, y, pozycje) {
  return `<g transform="translate(${x} ${y})">${pozycje
    .map(([kolor, opis], i) => `<path d="M0 ${24 * i}h22" stroke="${kolor}" stroke-width="5"/><text x="30" y="${24 * i + 6}">${opis}</text>`)
    .join("")}</g>`;
}

// Suwaki oraz przyciski „Zatrzymaj” i „Dane z zadania”; zwraca obiekt z polem ``stoi``.
function sterowanie(element, nazwy, ustaw, wroc) {
  const $ = (id) => element.querySelector("#" + id);
  const stan = { stoi: false };
  for (const nazwa of nazwy) $(nazwa).addEventListener("input", (z) => ustaw(nazwa, +z.target.value));
  $("stop").addEventListener("click", () => {
    stan.stoi = !stan.stoi;
    $("stop").textContent = stan.stoi ? "Wznów" : "Zatrzymaj";
  });
  $("powrot").addEventListener("click", wroc);
  return stan;
}

const PRZYCISKI = '<button id="stop">Zatrzymaj</button><button id="powrot">Dane z zadania</button>';
