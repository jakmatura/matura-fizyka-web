// Kulka przyciągana przez drugą, nieruchomą kulkę (czerwiec 2024, zadanie 8). r w m, F w N, masa w kg; C = F·r².
const fizyka = {
  sila: (r, C) => C / (r * r),
  praca: (rA, r, C) => C * (1 / r - 1 / rA), // pole pod wykresem siły, czyli F(r)·r − F(rA)·rA
  predkosc: (rA, r, C, m) => Math.sqrt((2 * fizyka.praca(rA, r, C)) / m),
  // Ruch z punktu rA bez prędkości początkowej: r = rA·cos²f, t = √(rA³m/2C)·(f + sin f·cos f).
  czas: (rA, r, C, m, f = Math.acos(Math.sqrt(r / rA))) => Math.sqrt((rA ** 3 * m) / (2 * C)) * (f + Math.sin(f) * Math.cos(f)),
  polozenie(rA, t, C, m) {
    let [a, b] = [1e-4, rA];
    for (let i = 0; i < 50; i++) [a, b] = fizyka.czas(rA, (a + b) / 2, C, m) > t ? [(a + b) / 2, b] : [a, (a + b) / 2];
    return b;
  },
};

function start(element, dane) {
  const wybor = dane.widok === "przyspieszenie";
  const { rA } = dane;
  const WYS = 480;
  const suwaki = { q: ["Siła przyciągania", 50, 150, 10], m: ["Masa kulki", 2, 10, 0.5], ...(wybor ? {} : { rB: [`Odległość ${dol("r", "B")}`, 0.05, 0.09, 0.005] }) };
  const nazwy = Object.keys(suwaki);
  const w = uklad({ x: 70, y: 424, szer: 500, wys: 252, xmax: 0.1, ymax: 12 }); // siła w 10⁻⁴ N; kulka stoi dokładnie nad swoim punktem wykresu
  const YK = 72;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Kulka zbliżająca się do nieruchomej kulki i wykres siły">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path d="M40 ${YK + 15}H614" stroke="#1d2733" stroke-width="3"/><path d="M612 ${YK + 9}l13 6l-13 6Z" fill="#1d2733"/><text x="622" y="${YK + 40}" text-anchor="middle" font-style="italic">r</text>
      <path id="rzut" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 5"/>
      <circle cx="${w.X(0)}" cy="${YK}" r="15" fill="#8fa3bd" stroke="#1d2733" stroke-width="2"/><text x="${w.X(0)}" y="${YK - 24}" text-anchor="middle">K2</text>
      <circle id="k1" cy="${YK}" r="15" fill="#e9b8ae" stroke="#1d2733" stroke-width="2"/><text id="nK1" y="${YK - 24}" text-anchor="middle">K1</text>
      ${wektor("rF", SILY.s, "F")}${wybor ? "" : wektor("rv", SILY.v, "v")}
      <text x="${w.X(rA)}" y="${YK + 40}" text-anchor="middle" font-style="italic">A</text><text id="nB" y="${YK + 40}" text-anchor="middle" font-style="italic">B</text>
      ${wybor ? "" : `<path id="pole" fill="${SILY.w}" fill-opacity="0.25"/>`}
      ${w.osie(Array.from({ length: 10 }, (_, i) => [(i + 1) / 100, i % 2 ? krotko((i + 1) / 100) : ""]), Array.from({ length: 12 }, (_, i) => [i + 1, i % 2 ? i + 1 : ""]), "", `<tspan font-style="italic">F</tspan>, 10<tspan dy="-7" style="font-size:72%">−4</tspan><tspan dy="7"> N</tspan>`)}<text x="620" y="${WYS - 8}" text-anchor="end"><tspan font-style="italic">r</tspan>, m</text>
      <path id="krzywa" fill="none" stroke="${SILY.s}" stroke-width="3.5"/><circle id="punkt" r="8" fill="${SILY.s}" stroke="#fff" stroke-width="2"/>
    </svg></div>
    ${legendaBarw(wybor ? [[SILY.s, "siła wypadkowa <i>F</i>"]] : [[SILY.s, "siła <i>F</i>"], [SILY.v, "prędkość <i>v</i>"], [SILY.w, "praca siły, czyli pole pod wykresem"]])}
    <p class="podpis">Kulka K1 stoi dokładnie nad swoim punktem wykresu. Siła 100% i masa 5\u00a0g to dane z zadania. ${wybor ? "Siła rośnie razem z iloczynem ładunków kulek." : "Jedna kratka wykresu to 10<sup>−4</sup>\u00a0N · 0,01\u00a0m = 1\u00a0μJ pracy."} Ruch jest zwolniony dwa razy.</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${slupki(wybor ? [["s1", "Siła <i>F</i>"], ["s2", "Przyspieszenie"]] : [["s1", "Praca siły"], ["s2", "Energia kin."]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, t;
  const C = () => (dane.C * s.q) / 100;
  const m = () => s.m / 1000;
  const koniec = () => fizyka.czas(rA, s.rB, C(), m());
  const J = (x) => `${liczba(1e6 * x, 1)}\u00a0μJ`;
  function odnow() {
    opisz();
    sklejMagnes(element);
    for (const li of element.querySelectorAll(".wartosci li")) li.innerHTML = li.innerHTML.replace(/(\d) (?=(μJ|J|g|kg)(?![a-z]))/g, "$1\u00a0");
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    // suwak odległości ma krok 0,005 m, a wspólne zaokrąglenie tylko dwa miejsca po przecinku
    s[nazwa] = nazwa === "rB" ? +ogranicz(Math.round(wartosc / 0.005) * 0.005, 0.05, 0.09).toFixed(3) : naZakres(suwaki[nazwa], wartosc);
    t = 0;
    odnow();
  }
  function wroc() {
    s = { q: 100, m: dane.m, rB: dane.rB };
    t = 0;
    odnow();
  }
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    $("wq").textContent = `${s.q}%`;
    $("wm").textContent = `${krotko(s.m, 1)} g`;
    $("nB").setAttribute("x", w.X(s.rB));
    $("krzywa").setAttribute("d", "M" + Array.from({ length: 61 }, (_, i) => 0.05 + (i / 60) * 0.05).map((r) => `${w.X(r).toFixed(1)} ${w.Y(1e4 * fizyka.sila(r, C())).toFixed(1)}`).join("L"));
    if (wybor) {
      $("li1").innerHTML = `Kulki mają ładunki przeciwnych znaków, więc się przyciągają. Z prawa Coulomba <i>F</i> = <i>k</i>|${dol("q", 1)}${dol("q", 2)}|/<i>r</i><sup>2</sup>: gdy odległość maleje, siła rośnie`;
      $("li2").innerHTML = `Z II zasady dynamiki <i>a</i> = <i>F</i>/<i>m</i>. Masa się nie zmienia, więc przyspieszenie rośnie tyle samo razy co siła`;
      $("li3").innerHTML = `Przyspieszenie <b>się zwiększa</b>, ponieważ siła wypadkowa <b>się zwiększa</b>. Odpowiedź: <b>A1</b>`;
      return;
    }
    $("wrB").textContent = `${krotko(s.rB, 3)} m`;
    const [FA, FB, W] = [fizyka.sila(rA, C()), fizyka.sila(s.rB, C()), fizyka.praca(rA, s.rB, C())];
    $("li1").innerHTML = `Praca siły to pole pod wykresem od <i>B</i> do <i>A</i>: około ${Math.round(1e6 * W)} kratek po 1 μJ. Dokładniej z energii: <i>W</i> = ${dol("F", "B")}${dol("r", "B")} − ${dol("F", "A")}${dol("r", "A")} = <b>${liczba(1e6 * W, 1)} μJ</b>`;
    $("li2").innerHTML = `Tutaj ${dol("F", "A")} = ${krotko(1e4 * FA)} · 10<sup>−4</sup> N, ${dol("F", "B")} = ${krotko(1e4 * FB)} · 10<sup>−4</sup> N. Kulka rusza z miejsca, więc cała praca zamienia się w energię kinetyczną: <i>W</i> = <i>m</i>${dol("v", "B")}<sup>2</sup>/2`;
    $("li3").innerHTML = `${dol("v", "B")} = √(2<i>W</i>/<i>m</i>) = √(2 · ${liczba(1e6 * W, 1)} · 10<sup>−6</sup> J / ${krotko(m(), 4)} kg) ≈ <b>${liczba(fizyka.predkosc(rA, s.rB, C(), m()), 3)} m/s</b>`;
  }
  function rysuj() {
    const r = Math.max(s.rB, fizyka.polozenie(rA, Math.min(t, koniec()), C(), m()));
    const F = fizyka.sila(r, C());
    const v = fizyka.predkosc(rA, r, C(), m());
    const [x, y] = [w.X(r), w.Y(1e4 * F)];
    $("k1").setAttribute("cx", x);
    $("nK1").setAttribute("x", x);
    $("punkt").setAttribute("cx", x);
    $("punkt").setAttribute("cy", y);
    $("rzut").setAttribute("d", `M${x} ${YK + 50}V${y - 10}`);
    rysujWektor(element, "rF", x - 15, YK, -11 * 1e4 * F, 0);
    if (wybor) {
      const FA = fizyka.sila(rA, C());
      slupek(element, "s1", [[F, SILY.s]], 12.5e-4, `${liczba(1e4 * F, 1)}·10⁻⁴ N`);
      slupek(element, "s2", [[F / m(), SILY.w]], 0.62, `${liczba(F / m(), 2)} m/s²`);
      $("li0").innerHTML = `Odległość ${liczba(r, 3)}\u00a0m: siła i przyspieszenie są <b>${liczba(F / FA, 1)} raza</b> większe niż na początku`;
      return;
    }
    rysujWektor(element, "rv", x - 15, YK - 26, -900 * v, 0);
    const W = fizyka.praca(rA, r, C());
    $("pole").setAttribute("d", `M${w.X(rA)} ${w.Y(0)}H${x}L${Array.from({ length: 31 }, (_, i) => r + ((rA - r) * i) / 30).map((c) => `${w.X(c).toFixed(1)} ${w.Y(1e4 * fizyka.sila(c, C())).toFixed(1)}`).join("L")}Z`);
    slupek(element, "s1", [[W, SILY.w]], 31e-6, J(W));
    slupek(element, "s2", [[(m() * v * v) / 2, SILY.v]], 31e-6, J((m() * v * v) / 2));
    $("li0").innerHTML = `Odległość ${liczba(r, 3)}\u00a0m: siła wykonała pracę <b>${J(W)}</b>, a kulka ma prędkość <b>${liczba(v, 3)}\u00a0m/s</b>`;
  }
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    t += dt / 2;
    if (t > koniec() + 0.8) t = 0;
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
