// Wspólne części animacji o falach i świetle: układ strony, stan z suwakami, łuki kątów i promienie.
// Kierunek ``q`` to kąt na ekranie (oś y w dół); ``wDol(θ)`` zamienia kąt liczony od pionu w dół, dodatni w prawo.
const wDol = (kat) => Math.PI / 2 - kat;
const krok2 = (x, y, q, d) => [x + d * Math.cos(q), y + d * Math.sin(q)];
const st = (kat, miejsca = 1) => `${liczba(kat / RAD, miejsca)}°`;
const razy = (x) => `${krotko(x, 1)} ${Number.isInteger(+x.toFixed(1)) ? "razy" : "raza"}`;
const przytnij = (x) => x.toFixed(1);

// Łuk kąta od kierunku q1 do q2 (krótszą drogą).
function luk(x, y, r, q1, q2) {
  const [a, b] = [krok2(x, y, q1, r), krok2(x, y, q2, r)];
  return `M${a.map(przytnij)}A${r} ${r} 0 0 ${q2 > q1 ? 1 : 0} ${b.map(przytnij)}`;
}

// Promień z grotem w części ``f`` długości; rysowany jako sama linia.
function promien(x1, y1, x2, y2, f = 0.55) {
  const q = Math.atan2(y2 - y1, x2 - x1);
  const [gx, gy] = [x1 + f * (x2 - x1), y1 + f * (y2 - y1)];
  const [a, b] = [krok2(gx, gy, q + 2.6, 13), krok2(gx, gy, q - 2.6, 13)];
  return `M${przytnij(x1)} ${przytnij(y1)}L${przytnij(x2)} ${przytnij(y2)}M${a.map(przytnij)}L${przytnij(gx)} ${przytnij(gy)}L${b.map(przytnij)}`;
}

// Znak kąta prostego w punkcie (x, y) między kierunkami q1 i q2.
function prosty(x, y, q1, q2, d = 13) {
  const [a, c] = [krok2(x, y, q1, d), krok2(x, y, q2, d)];
  return `M${a.map(przytnij)}L${krok2(...a, q2, d).map(przytnij)}L${c.map(przytnij)}`;
}

// Strona animacji: rysunek, przyciski, legenda, podpis, suwaki, słupki, opis. Zwraca funkcję szukającą elementu po id.
function rama(element, { wys, opis, svg, tlo = "", przyciski = "", legenda: barwy = [], podpis, suwaki, slupki: sl = [], ruch = true }) {
  element.innerHTML = `
    <div class="scena"${tlo ? ' style="position:relative"' : ""}>${tlo}<svg id="scena" class="orbita" viewBox="0 0 640 ${wys}"${tlo ? ' style="position:relative"' : ""} role="img" aria-label="${opis}">${tlo ? "" : `<rect width="640" height="${wys}" fill="#fff"/>`}${svg}</svg></div>
    ${przyciski}${barwy.length ? legendaBarw(barwy) : ""}<p class="podpis">${podpis}</p>
    <div class="suwaki">${Object.entries(suwaki).map(([n, z]) => suwak(n, ...z)).join("")}</div>${sl.length ? slupki(sl) : ""}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${ruch ? PRZYCISKI : '<button id="powrot">Dane z zadania</button>'}`;
  return (id) => element.querySelector("#" + id);
}

// Stan z suwakami: ``opisz(s)`` po każdej zmianie, ``rysuj(s)`` także w każdej klatce, ``krok(dt, s)`` przesuwa czas.
function prowadz(element, { suwaki, dane, opisz, rysuj = () => {}, krok = null, powrot = () => {} }) {
  const $ = (id) => element.querySelector("#" + id);
  const nazwy = Object.keys(suwaki);
  const s = {};
  const odnow = () => {
    for (const n of nazwy) $(n).value = s[n];
    opisz(s);
    for (const li of element.querySelectorAll(".wartosci li")) li.innerHTML = li.innerHTML.replace(/(\d) (?=(k?Hz|m?m|cm|m?s|mJ|m?W)(?![a-ząćęłńóśźż]))/g, "$1\u00a0");
    rysuj(s);
  };
  const ustaw = (n, w) => {
    const [, od, do_, k] = suwaki[n];
    s[n] = +ogranicz(Math.round(w / k) * k, od, do_).toFixed(3);
    odnow();
  };
  const wroc = () => {
    for (const n of nazwy) s[n] = dane[n];
    powrot();
    odnow();
  };
  let stan = null;
  if (krok) stan = sterowanie(element, nazwy, ustaw, wroc);
  else {
    for (const n of nazwy) $(n).addEventListener("input", (z) => ustaw(n, +z.target.value));
    $("powrot").addEventListener("click", wroc);
  }
  wroc();
  if (krok) petla((dt) => {
    if (stan.stoi || !dt) return;
    krok(dt, s);
    rysuj(s);
  });
  return { s, ustaw, odnow };
}
