// Stacja na orbicie kołowej. Wysokość w km, reszta w SI.
const GM = 6.67e-11 * 5.97e24;
const RZ = 6370;
const fizyka = {
  grawitacja: (h) => GM / ((RZ + h) * 1e3) ** 2,
  okres: (h) => 2 * Math.PI * Math.sqrt(((RZ + h) * 1e3) ** 3 / GM),
  predkosc: (h) => Math.sqrt(GM / ((RZ + h) * 1e3)),
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const [SX, SY, SKALA, SEKUNDA] = [196, 186, 172 / (RZ + 10000), 600]; // SEKUNDA animacji = 10 minut
    const ZAKRES = { h: [200, 10000] };
    const R = RZ * SKALA;
    const g0 = fizyka.grawitacja(0);
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 372" role="img" aria-label="Stacja kosmiczna na orbicie wokół Ziemi">
        <rect width="640" height="372" fill="#0f1b2d"/>
        <circle cx="${SX}" cy="${SY}" r="${R}" fill="#2f6fb0"/><path d="M${SX - 40} ${SY - 34}q26 -16 44 4q-6 22 -28 24q-20 -6 -16 -28zM${SX + 6} ${SY + 8}q30 -8 34 14q-14 26 -30 16z" fill="#5f9e63"/>
        <circle id="orbita" cx="${SX}" cy="${SY}" fill="none" stroke="#93a4ba" stroke-width="1.5" stroke-dasharray="4 5"/>
        <g stroke-width="4"><path id="ciag" stroke="#fb923c" fill="#fb923c"/><path id="pred" stroke="#7dd3fc" fill="#7dd3fc"/></g>
        <g id="raczka" class="chwyt"><circle r="28" fill="transparent"/><path d="M-15 0H15" stroke="#e2e8f0" stroke-width="4"/><rect x="-6" y="-6" width="12" height="12" rx="2" fill="#fff"/><path d="M-16 -7v14M16 -7v14" stroke="#60a5fa" stroke-width="6"/></g>
        <g style="--t:#fff"><path d="M400 34h22" stroke="#7dd3fc" stroke-width="5"/><text x="430" y="40" style="fill:#fff">prędkość</text><path d="M400 60h22" stroke="#fb923c" stroke-width="5"/><text x="430" y="66" style="fill:#fff">przyspieszenie <tspan font-style="italic">g</tspan></text></g>
        <text x="400" y="112" style="fill:#fff">wnętrze stacji</text>
        <rect x="400" y="124" width="222" height="200" rx="14" fill="#e8eef5" stroke="#94a3b8" stroke-width="5"/><path d="M412 312H610" stroke="#475569" stroke-width="6"/>
        <g id="astronauta"><circle cy="-32" r="13" fill="#fff" stroke="#334155" stroke-width="3"/><path d="M0 -18V14M0 -10L-20 4M0 -10L20 -2M0 14L-12 36M0 14L13 34" stroke="#334155" stroke-width="7" stroke-linecap="round" fill="none"/></g>
        <g stroke-width="5"><path id="gA" stroke="#c2410c" fill="#c2410c"/><path id="gS" stroke="#c2410c" fill="#c2410c"/></g>
        <text x="574" y="148" text-anchor="middle">stacja</text>
      </svg></div>
      <p class="podpis">Przeciągaj stację bliżej Ziemi lub dalej od niej. Jedna sekunda to 10 minut. Odległości są w prawdziwej skali.</p>
      <div class="suwaki">${suwak("h", "Wysokość <i>h</i>", 200, 10000, 5)}</div>
      <svg viewBox="0 0 640 108" role="img" aria-label="Porównanie przyspieszenia grawitacyjnego na Ziemi i na stacji">
        <text y="16">Na powierzchni Ziemi: ${liczba(g0)} m/s²</text><rect y="23" height="20" rx="3" width="${g0 * 60}" fill="#2f6fb0"/>
        <text id="opisG" y="70"></text><rect id="pasG" y="77" height="20" rx="3" fill="#c2410c"/></svg>
      <ul class="wartosci">
        <li><i>g<sub>s</sub></i> = <i>GM</i>/(<i>R<sub>Z</sub></i> + <i>h</i>)<sup>2</sup> = <b id="gs"></b></li>
        <li><i>T</i> = 2π√((<i>R<sub>Z</sub></i> + <i>h</i>)<sup>3</sup>/<i>GM</i>) = <b id="T"></b>, prędkość <b id="v"></b></li>
        <li>Astronauta i stacja mają to samo przyspieszenie, więc siła podłogi: <b>0 N</b></li>
      </ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let h, kat = -0.6, czas = 0, trzymana = false;

    function ustaw(_, wartosc) {
      h = ogranicz(wartosc, ...ZAKRES.h);
      opisz();
    }
    function wroc() {
      h = dane.h;
      opisz();
    }
    function opisz() {
      const gs = fizyka.grawitacja(h);
      $("h").value = h;
      $("wh").textContent = liczba(h, 0) + " km";
      $("gs").textContent = liczba(gs) + " m/s²";
      $("T").textContent = liczba(fizyka.okres(h) / 60, 1) + " min";
      $("v").textContent = liczba(fizyka.predkosc(h) / 1000) + " km/s";
      $("opisG").textContent = `Na stacji: ${liczba(gs)} m/s², czyli ${liczba((100 * gs) / g0, 0)}%`;
      $("pasG").setAttribute("width", gs * 60);
      $("orbita").setAttribute("r", (RZ + h) * SKALA);
    }
    function rysuj() {
      const r = (RZ + h) * SKALA;
      const [cx, cy] = [Math.cos(kat), Math.sin(kat)];
      const [x, y] = [SX + r * cx, SY + r * cy];
      $("raczka").setAttribute("transform", `translate(${x} ${y})`);
      const gs = fizyka.grawitacja(h);
      strzalka($("ciag"), x, y, -gs * 6.5 * cx, -gs * 6.5 * cy);
      const v = (fizyka.predkosc(h) / 1000) * 8;
      strzalka($("pred"), x, y, -v * cy, v * cx);
      const [ax, ay] = [476 + 10 * Math.sin(czas * 0.5), 222 + 12 * Math.sin(czas * 0.8)];
      $("astronauta").setAttribute("transform", `translate(${ax} ${ay}) rotate(${12 * Math.sin(czas * 0.4)})`);
      strzalka($("gA"), ax, ay, 0, gs * 6.5);
      strzalka($("gS"), 574, 160, 0, gs * 6.5);
    }

    chwytanie(
      $("scena"),
      $("raczka"),
      (p) => {
        trzymana = true;
        kat = Math.atan2(p.y - SY, p.x - SX);
        ustaw("h", Math.hypot(p.x - SX, p.y - SY) / SKALA - RZ);
      },
      () => (trzymana = false)
    );
    const stan = sterowanie(element, ["h"], ustaw, wroc);
    wroc();
    petla((dt) => {
      if (!stan.stoi) {
        czas += dt;
        if (!trzymana) kat += ((2 * Math.PI) / fizyka.okres(h)) * SEKUNDA * dt;
      }
      rysuj();
    });
  },
};
