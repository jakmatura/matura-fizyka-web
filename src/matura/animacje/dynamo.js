// Dynamo rowerowe: v w km/h, promień rolki w cm, S w cm², B w T.
const fizyka = {
  czestotliwosc: (v, rd) => v / 3.6 / (2 * Math.PI * (rd / 100)),
  strumien: (B, S, faza) => B * S * 1e-4 * Math.cos(faza),
  sem: (N, B, S, f, faza) => 2 * Math.PI * f * N * B * S * 1e-4 * Math.sin(faza),
  semMax: (N, B, S, f) => 2 * Math.PI * f * N * B * S * 1e-4,
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const ZWOLNIENIE = 60;
    const { rd, S } = dane;
    const ZAKRES = { v: [0, 40], N: [50, 400], B: [0.05, 0.6] };
    const [LX, LY, LR] = [104, 116, 88]; // licznik prędkości
    const [KX, KY, KR, RR] = [300, 262, 92, 15]; // koło i rolka
    const E0 = fizyka.semMax(dane.N, dane.B, S, fizyka.czestotliwosc(dane.v, rd));
    const F0 = dane.B * S * 1e-4;
    const kreski = Array.from({ length: 9 }, (_, i) => {
      const k = ((-120 + 30 * i) * Math.PI) / 180;
      return `<path d="M${LX + 74 * Math.sin(k)} ${LY - 74 * Math.cos(k)}L${LX + 84 * Math.sin(k)} ${LY - 84 * Math.cos(k)}" stroke="#334155" stroke-width="3"/>${i % 2 ? "" : `<text x="${LX + 58 * Math.sin(k)}" y="${LY - 58 * Math.cos(k) + 6}" text-anchor="middle">${i * 5}</text>`}`;
    }).join("");
    const szprychy = Array.from({ length: 8 }, (_, i) => `<path d="M0 0L${KR * Math.cos((i * Math.PI) / 4)} ${KR * Math.sin((i * Math.PI) / 4)}"/>`).join("");
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 372" role="img" aria-label="Koło roweru, dynamo i lampka">
        <rect width="640" height="372" fill="#f3f6fa"/>
        <circle cx="${LX}" cy="${LY}" r="${LR}" fill="#fff" stroke="#334155" stroke-width="4"/>${kreski}<text x="${LX}" y="${LY + 48}" text-anchor="middle" id="opisV" style="font-weight:600"></text><text x="${LX}" y="${LY + 68}" text-anchor="middle">km/h</text>
        <path id="igla" stroke="#c2410c" stroke-width="5" stroke-linecap="round"/><circle cx="${LX}" cy="${LY}" r="7" fill="#334155"/>
        <g id="raczka" class="chwyt"><circle r="28" fill="transparent"/><circle r="13" fill="#c2410c"/><circle r="4" fill="#fff"/></g>
        <g id="kolo" stroke="#94a3b8" stroke-width="2">${szprychy}<circle r="${KR}" fill="none" stroke="#1d2733" stroke-width="11"/></g>
        <path d="M${KX} ${KY - KR - 5 - RR}H470" stroke="#64748b" stroke-width="4"/>
        <g id="rolka"><circle r="${RR}" fill="#fbbf24" stroke="#1d2733" stroke-width="3"/><path d="M0 0V-${RR}" stroke="#1d2733" stroke-width="3"/></g>
        <rect x="412" y="88" width="44" height="124" rx="4" fill="#dc2626"/><rect x="574" y="88" width="44" height="124" rx="4" fill="#2563eb"/><text x="434" y="156" text-anchor="middle" style="fill:#fff;font-weight:600">N</text><text x="596" y="156" text-anchor="middle" style="fill:#fff;font-weight:600">S</text>
        <path d="M460 114H570M460 132H570M460 150H570M460 168H570M460 186H570" stroke="#94a3b8" stroke-width="1.5"/>
        <g id="zwojnica"><path d="M0 -44V44" stroke="#92400e" stroke-width="9" stroke-linecap="round"/><circle r="5" fill="#1d2733"/></g>
        <text x="515" y="72" text-anchor="middle">zwojnica w polu</text>
        <path d="M515 212V262" stroke="#64748b" stroke-width="3"/><circle id="blask" cx="515" cy="298" r="62" fill="#facc15"/><circle cx="515" cy="298" r="24" id="banka" stroke="#1d2733" stroke-width="3"/><path d="M498 281L532 315M532 281L498 315" stroke="#1d2733" stroke-width="3"/>
      </svg></div>
      <p class="podpis">Przeciągaj wskazówkę licznika. Obroty są zwolnione ${ZWOLNIENIE} razy, a wielkości rolki i koła nie są w skali.</p>
      <div class="suwaki">${suwak("v", "Prędkość <i>v</i>", 0, 40, 0.5)}${suwak("N", "Liczba zwojów <i>N</i>", 50, 400, 10)}${suwak("B", "Indukcja <i>B</i>", 0.05, 0.6, 0.01)}</div>
      <ul class="wartosci">
        <li><i>f</i> = <i>v</i>/(2π<i>r</i>) = <b id="f"></b></li>
        <li><span class="sem">ℰ</span><sub>m</sub> = 2π<i>fNBS</i> = <b id="Em"></b></li>
        <li><span class="sem">ℰ</span><sub>sk</sub> = <span class="sem">ℰ</span><sub>m</sub>/√2 = <b id="Esk"></b></li>
      </ul>
      <p class="podpis">Ostatnie 0,08 s: strumień przez jeden zwój (szary) i SEM (pomarańczowa)</p>
      <svg viewBox="0 0 640 180" role="img" aria-label="Wykres strumienia i SEM od czasu">
        <path d="M0 90H640" stroke="#94a3b8" stroke-width="1.5"/><path id="sladF" fill="none" stroke="#64748b" stroke-width="2.5" stroke-dasharray="7 4"/><path id="sladE" fill="none" stroke="#ea580c" stroke-width="3.5"/></svg>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let v, N, B, faza = 0, czas = 0, historia = [];

    const f = () => fizyka.czestotliwosc(v, rd);
    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "v") v = w;
      if (nazwa === "N") N = w;
      if (nazwa === "B") B = w;
      opisz();
    }
    function wroc() {
      ({ v, N, B } = dane);
      opisz();
    }
    function opisz() {
      const Em = fizyka.semMax(N, B, S, f());
      [$("v").value, $("N").value, $("B").value] = [v, N, B];
      $("wv").textContent = liczba(v, 1) + " km/h";
      $("wN").textContent = liczba(N, 0);
      $("wB").textContent = liczba(B) + " T";
      $("f").textContent = liczba(f(), 1) + " Hz";
      $("Em").textContent = liczba(Em) + " V";
      $("Esk").textContent = liczba(Em / Math.SQRT2) + " V";
      const k = ((-120 + 6 * v) * Math.PI) / 180;
      $("opisV").textContent = liczba(v, 0);
      $("igla").setAttribute("d", `M${LX} ${LY}L${LX + 66 * Math.sin(k)} ${LY - 66 * Math.cos(k)}`);
      $("raczka").setAttribute("transform", `translate(${LX + 70 * Math.sin(k)} ${LY - 70 * Math.cos(k)})`);
      const jasnosc = Math.min(1, (Em / (2 * E0)) ** 1.2);
      $("blask").setAttribute("opacity", 0.8 * jasnosc);
      $("banka").setAttribute("fill", `rgb(255 ${Math.round(255 - 20 * jasnosc)} ${Math.round(255 - 190 * jasnosc)})`);
    }
    function rysuj() {
      const obrot = (faza * 180) / Math.PI;
      $("kolo").setAttribute("transform", `translate(${KX} ${KY}) rotate(${(-obrot * RR) / KR})`);
      $("rolka").setAttribute("transform", `translate(${KX} ${KY - KR - 5 - RR}) rotate(${obrot})`);
      $("zwojnica").setAttribute("transform", `translate(515 150) rotate(${obrot})`);
      const slad = (i, skala) => historia.map((p, j) => `${j ? "L" : "M"}${(640 - ((czas - p[0]) / 0.08) * 640).toFixed(1)} ${(90 - ogranicz(p[i] * skala, -86, 86)).toFixed(1)}`).join("");
      $("sladF").setAttribute("d", slad(1, 30 / F0));
      $("sladE").setAttribute("d", slad(2, 40 / E0));
    }

    chwytanie($("scena"), $("raczka"), (p) => {
      const k = (Math.atan2(p.x - LX, LY - p.y) * 180) / Math.PI;
      ustaw("v", (k + 120) / 6);
    });
    const stan = sterowanie(element, ["v", "N", "B"], ustaw, wroc);
    wroc();
    petla((klatka) => {
      if (!stan.stoi) {
        const dt = klatka / ZWOLNIENIE / 4;
        for (let i = 0; i < 4; i++) {
          czas += dt;
          faza += 2 * Math.PI * f() * dt;
          historia.push([czas, fizyka.strumien(B, S, faza), fizyka.sem(N, B, S, f(), faza)]);
        }
        while (historia[0][0] < czas - 0.081) historia.shift();
      }
      rysuj();
    });
  },
};
