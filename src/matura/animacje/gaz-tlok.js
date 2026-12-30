// Powietrze w cylindrze z tłokiem (czerwiec 2023): pomiary przy sprężaniu, otwarty zawór i gęstość. V w cm³, p w hPa.
const T0 = 295; // 22 °C
const fizyka = {
  iloczyny: (pat, dp, V) => V.map((v, i) => (pat + dp[i]) * v),
  // Różnica największego i najmniejszego iloczynu w stosunku do mniejszego z nich.
  rozrzut: (lista) => (Math.max(...lista) - Math.min(...lista)) / Math.min(...lista),
  // Gęstość w kg/m³ z równania stanu; p w hPa, T w kelwinach.
  gestosc: (p, T, mu = 0.029) => (p * 100 * mu) / (R * T),
  objetosc: (n, T, p) => ((n * R * T) / (p * 100)) * 1e6,
  mole: (p, V, T) => (p * 100 * V * 1e-6) / (R * T),
  // Powietrze, które zostaje w cylindrze po otwarciu zaworu: nadciśnienie znika w czasie ``tau``, a ścianki
  // o temperaturze T0 oddają ciepło w czasie ``scianki``. W i q na jeden mol: praca gazu i ciepło pobrane.
  rozprezanie(dp, tau, { pat = 1020, scianki = 4, koniec = 12, krok = 0.004 } = {}) {
    const [Cv, Cp] = [2.5 * R, 3.5 * R];
    const punkty = [{ t: 0, p: pat + dp, T: T0, q: 0, W: 0 }];
    let [T, q] = [T0, 0];
    for (let i = 1; i <= Math.round(koniec / krok); i++) {
      const [p1, p2] = [i - 1, i].map((k) => pat + dp * Math.exp((-k * krok) / tau));
      const dq = (Cp * (T0 - T) * krok) / scianki;
      T = T * (p2 / p1) ** (2 / 7) + dq / Cp;
      q += dq;
      if (i % 5 === 0) punkty.push({ t: i * krok, p: p2, T, q, W: q + Cv * (T0 - T) });
    }
    return punkty;
  },
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const WIDOKI = { pomiary, zawor, gestosc };
    const $ = (id) => element.querySelector("#" + id);
    WIDOKI[dane.widok]();

    // 6.1: pięć pomiarów, izoterma i iloczyny pV.
    function pomiary() {
      const [X0, Y0, WYS] = [78, 410, 446];
      const u = uklad({ x: X0, y: Y0, szer: 500, wys: 246, xmax: 70, ymax: 3700 });
      const cyl = cylinder("k", { x: X0, y: 12, dlugosc: u.X(64) - X0 });
      const ZAKRES = { pat: [0, 1100], V: [18, 62] };
      element.innerHTML = `
        <div class="scena"><svg id="scena" class="gaz" viewBox="0 0 640 ${WYS}" role="img" aria-label="Cylinder z powietrzem nad wykresem ciśnienia od objętości z pięcioma pomiarami">
          <rect width="640" height="${WYS}" fill="#fff"/>
          <path id="pion" stroke="#64748b" stroke-width="2" stroke-dasharray="3 5"/>${cyl.svg}
          ${u.osie([10, 20, 30, 40, 50, 60].map((v) => [v, v]), [1000, 2000, 3000].map((p) => [p, p]), "", "p, hPa")}
          <text x="636" y="398" text-anchor="end">V, cm³</text>
          <g id="atm"><path d="M${X0} 0H${X0 + 500}" stroke="${BARWY.odd}" stroke-width="2.5" stroke-dasharray="9 6"/><text x="${X0 + 8}" y="-7" style="fill:#2563b8">${ind("p", "at")}</text></g>
          <path id="izoterma" fill="none" stroke="${BARWY.T}" stroke-width="3.5"/>
          <circle id="punkt" r="9" fill="${BARWY.T}" stroke="#fff" stroke-width="3"/>
          ${dane.V.map((v, i) => `${uchwyt("p" + i)}<text id="np${i}" text-anchor="middle">${i + 1}</text>`).join("")}
          <g id="raczka" class="chwyt"><rect x="-22" y="6" width="58" height="92" fill="transparent"/></g>
        </svg></div>
        <p class="podpis">Kropki 1–5 to pomiary, a linia to izoterma. Przeciągaj tłok i kropki albo zmień ciśnienie atmosferyczne.</p>
        <div class="suwaki">${suwak("pat", `Ciśnienie w pokoju ${dol("p", "at")}`, ...ZAKRES.pat, 20)}${suwak("V", "Objętość powietrza <i>V</i>", ...ZAKRES.V, 0.5)}</div>
        ${slupki(dane.V.map((_, i) => ["s" + i, `${dol("p", i + 1)}${dol("V", i + 1)}`]))}
        <ul class="wartosci"><li id="li0"></li><li id="li1"></li></ul>
        ${PRZYCISKI}`;
      let pat, dp, srednia, kat = 0.9, trzyma = false;
      const objetosc = () => 40 + 20 * Math.cos(kat); // tłok powoli krąży między 60 a 20 cm³

      function ustaw(nazwa, w) {
        const x = ogranicz(w, ...ZAKRES[nazwa]);
        if (nazwa === "pat") pat = Math.round(x / 20) * 20;
        if (nazwa === "V") {
          const c = Math.acos(ogranicz((x - 40) / 20, -1, 1));
          kat = Math.sin(kat) < 0 ? -c : c;
        }
        opisz();
      }
      function wroc() {
        pat = dane.pat;
        dp = [...dane.dp];
        opisz();
      }
      function opisz() {
        const pV = fizyka.iloczyny(pat, dp, dane.V);
        srednia = pV.reduce((a, b) => a + b) / pV.length;
        $("pat").value = pat;
        $("wpat").textContent = pat + " hPa";
        $("atm").setAttribute("transform", `translate(0 ${u.Y(pat)})`);
        const od = Math.max(srednia / 3650, 12);
        $("izoterma").setAttribute("d", sciezka(u, [od, srednia / od], [68, srednia / 68], true));
        const [max, min] = [Math.max(...pV), Math.min(...pV)];
        pV.forEach((w, i) => {
          const [x, y] = [u.X(dane.V[i]), u.Y(pat + dp[i])];
          $("p" + i).setAttribute("transform", `translate(${x} ${y})`);
          $("np" + i).setAttribute("x", x);
          $("np" + i).setAttribute("y", y - 18);
          slupek(element, "s" + i, [[w, BARWY.T]], 80000, Math.round(w).toLocaleString("pl-PL").replace(/\s/g, " "));
        });
        const r = fizyka.rozrzut(pV);
        const tys = (x) => (x / 1000).toFixed(1).replace(".", ",") + " tys.";
        $("li0").innerHTML = `Największy iloczyn ${tys(max)}, najmniejszy ${tys(min)} hPa · cm³: różnica <b>${liczba(100 * r, r < 0.1 ? 1 : 0)}%</b>, czyli ${r < 0.05 ? "mniej" : "nie mniej"} niż 5%`;
        $("li1").innerHTML = r < 0.05 ? "W granicach niepewności <i>pV</i> jest stałe, więc <b>przemiana jest izotermiczna</b>" : "Takie iloczyny <i>pV</i> <b>nie są stałe</b>: to nie byłaby przemiana izotermiczna";
      }

      const chwyc = (obiekt, ruch) => {
        chwytanie($("scena"), obiekt, ruch, () => (trzyma = false));
      };
      chwyc($("raczka"), (q) => {
        trzyma = true;
        ustaw("V", u.zX(q.x - 7)); // palec trzyma środek tłoka
      });
      dane.V.forEach((_, i) =>
        chwyc($("p" + i), (q) => {
          dp[i] = Math.round(ogranicz(u.zY(q.y) - pat, 0, 3500 - pat) / 20) * 20;
          opisz();
        })
      );
      const stan = sterowanie(element, ["pat", "V"], ustaw, wroc);
      wroc();
      petla((dt) => {
        if (stan.stoi) dt = 0;
        if (!trzyma) kat += 0.5 * dt;
        const V = objetosc();
        const [x, p] = [u.X(V), srednia / V];
        cyl.rysuj(element, { s: x - X0, T: 0.45, F: Math.min(75, (75 * Math.max(0, p - pat)) / 2600), dt });
        $("raczka").setAttribute("transform", `translate(${x} 0)`);
        $("punkt").setAttribute("cx", x);
        $("punkt").setAttribute("cy", u.Y(p));
        $("pion").setAttribute("d", `M${x} 96V${u.Y(p) - 9}`);
        $("V").value = V;
        $("wV").textContent = liczba(V, 0) + " cm³";
      });
    }

    // 6.2: gwałtowne rozprężenie po otwarciu zaworu.
    function zawor() {
      const [X0, Y0, WYS] = [92, 400, 436];
      const Tc = (T) => T - 273;
      const u = uklad({ x: X0, y: Y0, szer: 494, wys: 236, xmax: 12.4, ymax: 135 }); // oś pionowa zaczyna się od −100 °C
      const YT = (T) => u.Y(Tc(T) + 100);
      const cyl = cylinder("k", { x: X0, y: 14, dlugosc: 300, ile: 60, blokada: true, otwarty: 60 });
      const ZAKRES = { dp: [100, 4000], tau: [0.1, 5] };
      element.innerHTML = `
        <div class="scena"><svg id="scena" class="gaz" viewBox="0 0 640 ${WYS}" role="img" aria-label="Cylinder z otwieranym zaworem i wykres temperatury powietrza od czasu">
          <rect width="640" height="${WYS}" fill="#fff"/>
          ${cyl.svg}
          <rect x="${X0 - 10}" y="42" width="12" height="24" fill="#fff"/><g id="zasuwka"><rect x="${X0 - 12}" y="38" width="16" height="32" fill="#1d2733"/></g>
          <path id="wyplyw" fill="${BARWY.odd}" stroke="${BARWY.odd}" stroke-width="7"/>
          <text x="${X0 + 372}" y="50">tłok</text><text x="${X0 + 372}" y="72">nieruchomy</text>
          ${u.osie([2, 4, 6, 8, 10, 12].map((t) => [t, t]), [], "", "temperatura, °C").replace(">0</text>", "></text>")}
          ${[-80, -40, 0].map((t) => `<path d="M${X0} ${YT(t + 273)}H${X0 + 494}" stroke="#c3ccd6" stroke-dasharray="6 5"/><text x="${X0 - 12}" y="${YT(t + 273) + 6}" text-anchor="end">${String(t).replace("-", "−")}</text>`).join("")}
          <path d="M${X0} ${YT(T0)}H${X0 + 494}" stroke="${BARWY.T}" stroke-width="2.5" stroke-dasharray="9 6"/><text x="${X0 - 12}" y="${YT(T0) + 6}" text-anchor="end">22</text>
          <text x="636" y="${Y0 - 12}" text-anchor="end">czas, s</text>
          <path id="krzywa" fill="none" stroke="#334155" stroke-width="4"/>
          <circle id="punkt" r="9" fill="${BARWY.T}" stroke="#fff" stroke-width="3"/>
        </svg></div>
        <p class="podpis">Zawór otwiera się w chwili 0. Zmieniaj nadciśnienie i czas, w którym powietrze ucieka. Ścianki ogrzewają gaz z opóźnieniem kilku sekund: to założenie naszego modelu.</p>
        <div class="suwaki">${suwak("dp", "Nadciśnienie Δ<i>p</i>", ...ZAKRES.dp, 100)}${suwak("tau", "Czas uciekania powietrza", ...ZAKRES.tau, 0.1)}</div>
        ${slupki([["s0", "Praca gazu"], ["s1", "z energii <i>U</i>"], ["s2", "z ciepła"]])}
        <ul class="wartosci"><li id="li0"></li><li id="li1"></li></ul>
        ${PRZYCISKI}`;
      let s, przebieg, czas;

      function ustaw(nazwa, w) {
        s[nazwa] = nazwa === "dp" ? Math.round(ogranicz(w, ...ZAKRES.dp) / 100) * 100 : Math.round(ogranicz(w, ...ZAKRES.tau) * 10) / 10;
        opisz();
      }
      function wroc() {
        s = { dp: dane.dp, tau: dane.tau };
        czas = 0.4;
        opisz();
      }
      function opisz() {
        przebieg = fizyka.rozprezanie(s.dp, s.tau);
        $("dp").value = s.dp;
        $("tau").value = s.tau;
        $("wdp").textContent = s.dp + " hPa";
        $("wtau").textContent = liczba(s.tau, 1) + " s";
        $("krzywa").setAttribute("d", przebieg.map((q, i) => `${i ? "L" : "M"}${u.X(q.t).toFixed(1)} ${YT(q.T).toFixed(1)}`).join(""));
        const zimno = przebieg.reduce((a, b) => (b.T < a.T ? b : a));
        $("li0").innerHTML = `Najniższa temperatura: <b>${liczba(Tc(zimno.T), 0)} °C</b>, czyli ${liczba(T0 - zimno.T, 0)} stopni mniej niż przed otwarciem`;
        // Jaka część pracy do chwili, gdy ucieknie 95% nadciśnienia, pochodzi z energii wewnętrznej.
        const q = przebieg.find((a) => a.t >= 3 * s.tau) || przebieg[przebieg.length - 1];
        const udzial = (q.W - q.q) / q.W;
        $("li1").innerHTML =
          udzial > 0.7
            ? "Powietrze ucieka gwałtownie i nie zdąży pobrać ciepła, więc gaz wykonuje pracę <b>kosztem energii wewnętrznej</b>"
            : udzial > 0.35
              ? "Powietrze ucieka wolniej, więc część energii na pracę dopływa już jako ciepło ze ścianek"
              : "Powietrze ucieka powoli, a ścianki na bieżąco oddają ciepło, więc temperatura spada dużo mniej";
      }
      const stan = sterowanie(element, ["dp", "tau"], ustaw, wroc);
      wroc();
      petla((dt) => {
        if (stan.stoi) dt = 0;
        czas += dt;
        if (czas > 12) czas = -1.2;
        const q = czas < 0 ? przebieg[0] : przebieg[Math.min(przebieg.length - 1, Math.round(czas / 0.02))];
        cyl.rysuj(element, { s: 300, T: 0.45 + (q.T - T0) / 200, dt, widac: Math.round((60 * q.p * T0) / (5100 * q.T)) });
        $("zasuwka").setAttribute("transform", `translate(0 ${czas < 0 ? 0 : -32})`);
        strzalka($("wyplyw"), X0 - 14, 54, czas < 0 ? 0 : -Math.min(66, ((q.p - 1020) / 1020) * 60), 0);
        $("punkt").setAttribute("cx", u.X(Math.max(0, czas)));
        $("punkt").setAttribute("cy", YT(q.T));
        slupek(element, "s0", [[q.W - q.q, BARWY.U], [q.q, BARWY.Q]], 4000);
        slupek(element, "s1", [[q.W - q.q, BARWY.U]], 4000);
        slupek(element, "s2", [[q.q, BARWY.Q]], 4000);
      });
    }

    // 6.3: ta sama masa powietrza w różnej objętości.
    function gestosc() {
      const [X0, WYS, SKALA, PAT] = [40, 176, 4.6, 1020];
      const n = fizyka.mole(dane.p, dane.V, dane.t + 273);
      const cyl = cylinder("k", { x: X0, y: 34, dlugosc: 108 * SKALA, wysokosc: 104, ile: 44, otwarty: 70 });
      const ZAKRES = { p: [1020, 6000], t: [-50, 200] };
      const naZewnatrz = Array.from({ length: 58 }, (_, i) => ({ x: X0 + 14 + Math.random() * 560, y: 40 + Math.random() * 92, kat: Math.random() * 7, i }));
      element.innerHTML = `
        <div class="scena"><svg id="scena" class="gaz" viewBox="0 0 640 ${WYS}" role="img" aria-label="Cylinder z powietrzem, za tłokiem powietrze z pokoju">
          <rect width="640" height="${WYS}" fill="#fff"/>
          <rect x="${X0}" y="34" width="600" height="104" fill="${barwaGazu(0.45)}" opacity="0.5"/>
          <g fill="#94a3b8">${naZewnatrz.map((c) => `<circle id="z${c.i}" r="4"/>`).join("")}</g>
          <rect id="zaslona" x="${X0}" y="34" height="104" fill="#fff"/>
          ${cyl.svg}
          <text x="${X0}" y="22">w cylindrze</text><text x="630" y="22" text-anchor="end">w pokoju</text>
          <text id="objetosc" y="168" text-anchor="middle"></text>
          <g id="raczka" class="chwyt"><rect x="-22" y="26" width="58" height="120" fill="transparent"/></g>
        </svg></div>
        <p class="podpis">Cząsteczek w cylindrze jest cały czas tyle samo. Przeciągaj tłok albo ogrzewaj powietrze przy tym samym ciśnieniu.</p>
        <div class="suwaki">${suwak("p", "Ciśnienie <i>p</i>", ...ZAKRES.p, 20)}${suwak("t", "Temperatura", ...ZAKRES.t, 1)}</div>
        ${slupki([["s0", "W cylindrze"], ["s1", "W pokoju"]])}
        <ul class="wartosci"><li id="li0"></li><li id="li1"></li></ul>
        ${PRZYCISKI}`;
      let p, t, V;
      function ustaw(nazwa, w) {
        if (nazwa === "p") p = Math.round(ogranicz(w, ...ZAKRES.p) / 20) * 20;
        if (nazwa === "t") t = Math.round(ogranicz(w, ...ZAKRES.t));
        opisz();
      }
      function wroc() {
        ({ p, t } = dane);
        opisz();
      }
      function opisz() {
        const T = t + 273;
        V = fizyka.objetosc(n, T, p);
        const ro = fizyka.gestosc(p, T);
        const roPokoj = fizyka.gestosc(PAT, T0);
        $("p").value = p;
        $("t").value = t;
        $("wp").textContent = p + " hPa";
        $("wt").textContent = `${String(t).replace("-", "−")} °C`;
        slupek(element, "s0", [[ro, BARWY.T]], 9, `${liczba(ro)} kg/m³`);
        slupek(element, "s1", [[roPokoj, "#94a3b8"]], 9, `${liczba(roPokoj)} kg/m³`);
        $("li0").innerHTML = `Masa ${liczba(n * 29e3, 1)} mg się nie zmienia, objętość to ${liczba(V, 1)} cm³. Im mniejsza objętość, tym większa gęstość`;
        $("li1").innerHTML = `<i>ρ</i> = <i>pμ</i>/(<i>RT</i>) = ${p * 100} · 0,029 / (8,31 · ${T}) = <b>${liczba(ro)} kg/m³</b>`;
        const x = X0 + V * SKALA;
        $("raczka").setAttribute("transform", `translate(${x} 0)`);
        $("zaslona").setAttribute("width", V * SKALA + 8);
        $("objetosc").setAttribute("x", Math.max(X0 + 40, X0 + (V * SKALA) / 2));
        $("objetosc").textContent = `${liczba(V, 1)} cm³`;
      }
      chwytanie($("scena"), $("raczka"), (q) => ustaw("p", (n * R * (t + 273) * 1e4) / Math.max(5, (q.x - 7 - X0) / SKALA)));
      const stan = sterowanie(element, ["p", "t"], ustaw, wroc);
      wroc();
      petla((dt) => {
        if (stan.stoi) dt = 0;
        cyl.rysuj(element, { s: V * SKALA, T: 0.45 + t / 420 - 0.05, F: (74 * (p - PAT)) / 5000, dt });
        for (const c of naZewnatrz) {
          const [vx, vy] = [Math.cos(c.kat) * 168 * dt, Math.sin(c.kat) * 168 * dt];
          if (c.x + vx < X0 + 14 || c.x + vx > 636) c.kat = Math.PI - c.kat;
          else c.x += vx;
          if (c.y + vy < 38 || c.y + vy > 134) c.kat = -c.kat;
          else c.y += vy;
          $("z" + c.i).setAttribute("cx", c.x);
          $("z" + c.i).setAttribute("cy", c.y);
          $("z" + c.i).setAttribute("visibility", c.x > X0 + V * SKALA + 18 ? "visible" : "hidden");
        }
      });
    }
  },
};
