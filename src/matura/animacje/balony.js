// Dwa naładowane balony na nitkach. Ładunki w nC, masa w g, L w m; kąty od pionu w radianach.
const KE = 8.99e9;
const PROMIEN = 0.11; // promień balonu w m
const fizyka = {
  sila: (q1, q2, x) => (KE * q1 * q2 * 1e-18) / (x * x),
  // Kąt równowagi każdej nitki: k q1 q2 / (2L sin φ)^2 = mg tg φ.
  katRownowagi(q1, q2, m, L) {
    let [od, do_] = [0, Math.PI / 2];
    for (let i = 0; i < 60; i++) {
      const f = (od + do_) / 2;
      if (fizyka.sila(q1, q2, 2 * L * Math.sin(f)) > m * 1e-3 * G * Math.tan(f)) od = f;
      else do_ = f;
    }
    return od;
  },
  odleglosc: (a, b, L) => 2 * L * Math.sin(Math.abs(b - a) / 2),
  // Ruch obu balonów z lekkim tłumieniem; ``trzymany`` to numer balonu w ręce (0, 1) albo null.
  krok({ kat, om }, q1, q2, m, L, dt, trzymany) {
    const x = Math.max(fizyka.odleglosc(kat[0], kat[1], L), 0.02);
    // Siła działa wzdłuż prostej łączącej balony; rzut na kierunek ruchu to cos połowy kąta między nitkami.
    const styczna = (fizyka.sila(q1, q2, x) * Math.cos((kat[1] - kat[0]) / 2)) / (m * 1e-3 * L);
    const nowy = { kat: [...kat], om: [...om] };
    for (const i of [0, 1]) {
      if (i === trzymany) {
        nowy.om[i] = 0;
        continue;
      }
      nowy.om[i] += ((i ? styczna : -styczna) - (G / L) * Math.sin(kat[i]) - 1.6 * om[i]) * dt;
      nowy.kat[i] += nowy.om[i] * dt;
    }
    const brak = 2 * Math.asin(PROMIEN / L) - (nowy.kat[1] - nowy.kat[0]);
    if (brak > 0) {
      const udzial = trzymany === null ? [0.5, 0.5] : trzymany === 0 ? [0, 1] : [1, 0];
      nowy.kat[0] -= brak * udzial[0];
      nowy.kat[1] += brak * udzial[1];
      nowy.om = [0, 0];
    }
    return nowy;
  },
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const RAD = Math.PI / 180;
    const [OX, OY, PX] = [320, 16, 232];
    const { L } = dane;
    const SILA = 2.2; // px na mN, wspólnie dla obu sił
    const QMAX = Math.ceil((2.5 * dane.q1) / 50) * 50;
    const ZAKRES = { q1: [0, QMAX], q2: [0, QMAX], m: [1, 8] };
    const balon = (id, kolor) => `<g id="${id}" class="chwyt"><ellipse rx="${PROMIEN * PX}" ry="${PROMIEN * PX * 1.12}" fill="${kolor}" stroke="#1d2733" stroke-width="1.5"/><text y="-10" text-anchor="middle" style="fill:#fff" id="${id}q"></text></g>`;
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 372" role="img" aria-label="Dwa naelektryzowane balony na nitkach">
        <rect width="640" height="372" fill="#f3f6fa"/><path d="M270 ${OY}H370" stroke="#475569" stroke-width="7" stroke-linecap="round"/><path d="M${OX} ${OY}V360" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3 6"/>
        <path id="nitki" fill="none" stroke="#475569" stroke-width="2"/>
        ${balon("raczka", "#7c3aed")}${balon("raczka2", "#be185d")}
        <g stroke-width="4" pointer-events="none"><path id="F1" stroke="#c2410c" fill="#c2410c"/><path id="F2" stroke="#c2410c" fill="#c2410c"/><path id="m1" stroke="#475569" fill="#475569"/><path id="m2" stroke="#475569" fill="#475569"/></g>
        <text id="k1" text-anchor="end"></text><text id="k2"></text>
        ${legenda(16, 24, [["#c2410c", "siła elektryczna"], ["#475569", "ciężar"]])}
      </svg></div>
      <p class="podpis">Przeciągnij jeden balon i patrz, co robi drugi. Zmień ładunek tylko jednego z nich i porównaj strzałki.</p>
      <div class="suwaki">${suwak("q1", "Ładunek lewego <i>q</i><sub>1</sub>", 0, QMAX, 5)}${suwak("q2", "Ładunek prawego <i>q</i><sub>2</sub>", 0, QMAX, 5)}${suwak("m", "Masa każdego <i>m</i>", 1, 8, 0.1)}</div>
      <ul class="wartosci">
        <li>Odległość środków <i>x</i> = <b id="x"></b></li>
        <li><i>F</i> = <i>kq</i><sub>1</sub><i>q</i><sub>2</sub>/<i>x</i><sup>2</sup> = <b id="F"></b>, taka sama dla obu balonów</li>
        <li><i>mg</i> = <b id="mg"></b></li>
      </ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let q1, q2, m, s, trzymany = null;

    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "q1") q1 = w;
      if (nazwa === "q2") q2 = w;
      if (nazwa === "m") m = w;
      opisz();
    }
    function wroc() {
      ({ q1, q2, m } = dane);
      const f = fizyka.katRownowagi(q1, q2, m, L);
      s = { kat: [-f, f], om: [0, 0] };
      opisz();
    }
    function opisz() {
      [$("q1").value, $("q2").value, $("m").value] = [q1, q2, m];
      $("wq1").textContent = liczba(q1, 0) + " nC";
      $("wq2").textContent = liczba(q2, 0) + " nC";
      $("wm").textContent = liczba(m, 1) + " g";
      $("mg").textContent = liczba(m * G, 1) + " mN";
      $("raczkaq").textContent = q1 ? "−" : "0";
      $("raczka2q").textContent = q2 ? "−" : "0";
    }
    function rysuj() {
      const p = s.kat.map((f) => [OX + L * PX * Math.sin(f), OY + L * PX * Math.cos(f)]);
      const x = fizyka.odleglosc(s.kat[0], s.kat[1], L);
      const F = fizyka.sila(q1, q2, x) * 1e3;
      $("nitki").setAttribute("d", `M${p[0]}L${OX} ${OY}L${p[1]}`);
      const [dx, dy] = [(p[1][0] - p[0][0]) / (x * PX), (p[1][1] - p[0][1]) / (x * PX)];
      const dl = Math.min(150, F * SILA);
      ["raczka", "raczka2"].forEach((id, i) => $(id).setAttribute("transform", `translate(${p[i]})`));
      strzalka($("F1"), ...p[0], -dl * dx, -dl * dy);
      strzalka($("F2"), ...p[1], dl * dx, dl * dy);
      strzalka($("m1"), ...p[0], 0, m * G * SILA);
      strzalka($("m2"), ...p[1], 0, m * G * SILA);
      ["k1", "k2"].forEach((id, i) => {
        $(id).setAttribute("x", (p[i][0] + OX) / 2 + (i ? 14 : -14));
        $(id).setAttribute("y", (p[i][1] + OY) / 2 - 8);
        $(id).textContent = liczba(Math.abs(s.kat[i]) / RAD, 1) + "°";
      });
      $("x").textContent = liczba(x * 100, 1) + " cm";
      $("F").textContent = liczba(F) + " mN";
    }

    ["raczka", "raczka2"].forEach((id, i) =>
      chwytanie(
        $("scena"),
        $(id),
        (p) => {
          trzymany = i;
          s.kat[i] = ogranicz(Math.atan2(p.x - OX, Math.max(1, p.y - OY)), -65 * RAD, 65 * RAD);
        },
        () => (trzymany = null)
      )
    );
    const stan = sterowanie(element, ["q1", "q2", "m"], ustaw, wroc);
    wroc();
    petla((dt) => {
      if (!stan.stoi) for (let i = 0; i < 20; i++) s = fizyka.krok(s, q1, q2, m, L, dt / 20, trzymany);
      rysuj();
    });
  },
};
