// Ten sam gaz ogrzewany raz w stałej objętości, raz pod stałym ciśnieniem (maj 2023).
const fizyka = {
  // Przyrost temperatury po dostarczeniu ciepła Q; ``cv`` w jednostkach R.
  przyrost: (Q, n, cv, staleCisnienie) => Q / (n * (cv + (staleCisnienie ? 1 : 0)) * R),
  praca: (Q, cv) => Q / (cv + 1), // pod stałym ciśnieniem W = p·ΔV = nRΔT
  energiaCzasteczki: (T) => 1.5 * 1.38e-23 * T,
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const $ = (id) => element.querySelector("#" + id);
    ({ proporcje, przyrosty, praca })[dane.widok]();

    // Dwa cylindry obok siebie: z lewej tłok zablokowany, z prawej swobodny.
    function dwaCylindry() {
      const lewy = cylinder("a", { x: 58, y: 40, dlugosc: 236, wysokosc: 72, ile: 20, blokada: true });
      const prawy = cylinder("b", { x: 372, y: 40, dlugosc: 226, wysokosc: 72, ile: 20 });
      return { lewy, prawy, svg: `<text x="58" y="24">stała objętość</text><text x="372" y="24">stałe ciśnienie</text>${lewy.svg}${prawy.svg}` };
    }

    // 6.1: siła parcia od temperatury i objętość od energii kinetycznej cząsteczek.
    function proporcje() {
      const [Y0, WYS, TP] = [404, 440, 300];
      const ZAKRES = [100, 600];
      const c = dwaCylindry();
      const u1 = uklad({ x: 58, y: Y0, szer: 226, wys: 206, xmax: 640, ymax: 2.15 });
      const u2 = uklad({ x: 372, y: Y0, szer: 226, wys: 206, xmax: 640, ymax: 2.15 });
      element.innerHTML = `
        <div class="scena"><svg id="scena" class="gaz" viewBox="0 0 640 ${WYS}" role="img" aria-label="Dwa cylindry z ogrzewanym gazem i dwa wykresy proporcjonalności">
          <rect width="640" height="${WYS}" fill="#fff"/>
          ${c.svg}
          ${u1.osie([], [], "", "siła parcia").replace(">0</text>", ' id="zero">0</text>')}${u2.osie([], [], "", "objętość")}
          <g id="kelwiny">${[200, 400].map((T) => `<text x="${u1.X(T)}" y="${Y0 + 26}" text-anchor="middle">${T}</text>`).join("")}<text x="306" y="${Y0 + 26}" text-anchor="end">T, K</text></g>
          <g id="celsjusze"><text x="58" y="${Y0 + 26}" text-anchor="middle">−273</text><text x="${u1.X(273)}" y="${Y0 + 26}" text-anchor="middle">0</text><text x="306" y="${Y0 + 26}" text-anchor="end">t, °C</text><path d="M${u1.X(273)} ${Y0}V${Y0 - 206}" stroke="#1d2733" stroke-width="2"/></g>
          <text x="620" y="${Y0 + 26}" text-anchor="end">energia kin.</text>
          <path d="M${u1.X(0)} ${Y0}L${u1.X(640)} ${u1.Y(640 / TP)}" stroke="${BARWY.T}" stroke-width="4"/><path d="M${u2.X(0)} ${Y0}L${u2.X(640)} ${u2.Y(640 / TP)}" stroke="${BARWY.W}" stroke-width="4"/>
          <path id="linie" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="3 5"/>
          ${uchwyt("raczka", BARWY.T)}${uchwyt("raczka2", BARWY.W)}
        </svg></div>
        <p class="podpis">Przeciągaj punkty po wykresach: ogrzewasz oba gazy. ${OPIS_SILY}</p>
        <div class="suwaki">${suwak("T", "Temperatura <i>T</i>", ...ZAKRES, 5)}</div>
        <ul class="wartosci"><li id="li0"></li><li id="li1"></li></ul>
        ${PRZYCISKI}<button id="skala" aria-pressed="false">Skala Celsjusza</button>`;
      let T, celsjusz = false;
      function ustaw(_, w) {
        T = Math.round(ogranicz(w, ...ZAKRES) / 5) * 5;
        opisz();
      }
      function wroc() {
        T = dane.T;
        celsjusz = false;
        opisz();
      }
      function opisz() {
        const k = T / TP;
        $("T").value = T;
        $("wT").textContent = celsjusz ? `${String(T - 273).replace("-", "−")} °C` : `${T} K`;
        $("skala").setAttribute("aria-pressed", celsjusz);
        for (const id of ["kelwiny", "zero"]) $(id).setAttribute("visibility", celsjusz ? "hidden" : "visible");
        $("celsjusze").setAttribute("visibility", celsjusz ? "visible" : "hidden");
        const [x1, y1, x2, y2] = [u1.X(T), u1.Y(k), u2.X(T), u2.Y(k)];
        $("raczka").setAttribute("transform", `translate(${x1} ${y1})`);
        $("raczka2").setAttribute("transform", `translate(${x2} ${y2})`);
        $("linie").setAttribute("d", `M58 ${y1}H${x1}V${Y0}M372 ${y2}H${x2}V${Y0}`);
        $("li0").innerHTML = celsjusz
          ? "W stopniach Celsjusza prosta nie przechodzi przez zero, więc siła <b>nie jest proporcjonalna do <i>t</i></b>. Trzeba liczyć od −273 °C, czyli w kelwinach"
          : `Temperatura bezwzględna to ${krotko(k)} · 300 K, a siła parcia to też <b>${krotko(k)}</b> · siła w 300 K: wprost proporcjonalne`;
        $("li1").innerHTML = `Średnia energia kinetyczna cząsteczki to 3/2 <i>kT</i> = ${liczba(fizyka.energiaCzasteczki(T) * 1e21, 1)} · 10<sup>−21</sup> J. To <b>${krotko(k)}</b> wartości z 300 K, tak samo jak objętość`;
      }
      chwytanie($("scena"), $("raczka"), (q) => ustaw("T", u1.zX(q.x)));
      chwytanie($("scena"), $("raczka2"), (q) => ustaw("T", u2.zX(q.x)));
      $("skala").addEventListener("click", () => {
        celsjusz = !celsjusz;
        opisz();
      });
      const stan = sterowanie(element, ["T"], ustaw, wroc);
      wroc();
      petla((dt) => {
        if (stan.stoi) dt = 0;
        const barwa = (T - 60) / 560;
        c.lewy.rysuj(element, { s: 130, T: barwa, F: 38 * (T / TP), dt });
        c.prawy.rysuj(element, { s: 86 * (T / TP), T: barwa, F: 38, dt });
      });
    }

    // 6.2: to samo ciepło, różne przyrosty temperatury.
    function przyrosty() {
      const [Y0, WYS] = [420, 456];
      const c = dwaCylindry();
      const u = uklad({ x: 78, y: Y0, szer: 480, wys: 214, xmax: 310, ymax: 26 });
      const ZAKRES = [20, 300];
      element.innerHTML = `
        <div class="scena"><svg id="scena" class="gaz" viewBox="0 0 640 ${WYS}" role="img" aria-label="Dwa cylindry ogrzewane tym samym ciepłem i wykres przyrostu temperatury">
          <rect width="640" height="${WYS}" fill="#fff"/>
          ${c.svg}
          ${u.osie([100, 200, 300].map((q) => [q, q]), [5, 10, 15, 20, 25].map((t) => [t, t % 10 ? "" : t]), "", "ΔT, K")}
          <text x="636" y="${Y0 - 12}" text-anchor="end">Q, J</text>
          <path id="l1" stroke="${BARWY.T}" stroke-width="4"/><path id="l2" stroke="${BARWY.W}" stroke-width="4"/>
          <text id="n1" text-anchor="end" style="fill:#a55a10">stała objętość</text><text id="n2" style="fill:#0b7a5c">stałe ciśnienie</text>
          <path id="linie" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="3 5"/>
          <circle id="k1" r="8" fill="${BARWY.T}" stroke="#fff" stroke-width="3"/><circle id="k2" r="8" fill="${BARWY.W}" stroke="#fff" stroke-width="3"/>
          ${uchwyt("raczka")}
        </svg></div>
        <p class="podpis">Przeciągaj czarny punkt: do obu cylindrów dostarczasz tyle samo ciepła. Przesunięcie tłoka jest powiększone.</p>
        <div class="suwaki">${suwak("Q", "Dostarczone ciepło <i>Q</i>", ...ZAKRES, 5)}</div>
        ${slupki([["s0", dol("ΔT", 1)], ["s1", dol("ΔT", 2)], ["s2", dol("ΔU", 1)], ["s3", dol("ΔU", 2)]])}
        <ul class="wartosci"><li id="li0"></li><li id="li1"></li></ul>
        ${PRZYCISKI}`;
      let Q, czas = 2;
      const dT = (q, p) => fizyka.przyrost(q, dane.n, dane.cv, p);
      for (const [i, p] of [[1, false], [2, true]]) {
        $("l" + i).setAttribute("d", `M${u.X(0)} ${Y0}L${u.X(310)} ${u.Y(dT(310, p))}`);
        $("n" + i).setAttribute("x", p ? u.X(196) : u.X(172));
        $("n" + i).setAttribute("y", p ? u.Y(5.4) : u.Y(16.4));
      }
      function ustaw(_, w) {
        Q = Math.round(ogranicz(w, ...ZAKRES) / 5) * 5;
        opisz();
      }
      function wroc() {
        Q = dane.Q;
        opisz();
      }
      function opisz() {
        const [a, b] = [dT(Q, false), dT(Q, true)];
        $("Q").value = Q;
        $("wQ").textContent = Q + " J";
        $("raczka").setAttribute("transform", `translate(${u.X(Q)} ${Y0})`);
        $("linie").setAttribute("d", `M${u.X(Q)} ${Y0 - 12}V${u.Y(a)}H78M${u.X(Q)} ${u.Y(b)}H78`);
        slupek(element, "s0", [[a, BARWY.T]], 25, liczba(a, 1) + " K");
        slupek(element, "s1", [[b, BARWY.T]], 25, liczba(b, 1) + " K");
        slupek(element, "s2", [[a, BARWY.U]], 25);
        slupek(element, "s3", [[b, BARWY.U]], 25);
        $("li0").innerHTML = "Tłok zablokowany: gaz nie wykonuje pracy, więc <b>całe ciepło</b> zwiększa energię wewnętrzną";
        $("li1").innerHTML = "Tłok swobodny: gaz go wypycha, więc część ciepła idzie na pracę, a energia wewnętrzna i temperatura <b>rosną mniej</b>";
      }
      chwytanie($("scena"), $("raczka"), (q) => ustaw("Q", u.zX(q.x)));
      const stan = sterowanie(element, ["Q"], ustaw, wroc);
      wroc();
      petla((dt) => {
        if (stan.stoi) dt = 0;
        czas = (czas + dt) % OBIEG;
        const q = Q * wKolko(czas);
        const [a, b] = [dT(q, false), dT(q, true)];
        const grzeje = czas < 4 ? 1 : 0;
        c.lewy.rysuj(element, { s: 110, T: 0.2 + a / 32, F: 34 + 1.2 * a, Q: grzeje, dt });
        c.prawy.rysuj(element, { s: 110 + 5 * b, T: 0.2 + b / 32, F: 34, Q: grzeje, dt });
        [[1, a], [2, b]].forEach(([i, t]) => {
          $("k" + i).setAttribute("cx", u.X(q));
          $("k" + i).setAttribute("cy", u.Y(t));
        });
      });
    }

    // 6.3: praca pod stałym ciśnieniem jako pole prostokąta p·ΔV.
    function praca() {
      const [X0, Y0, WYS, TP] = [212, 410, 446, 300];
      const u = uklad({ x: X0, y: Y0, szer: 372, wys: 236, xmax: 1.32, ymax: 3300 });
      const cyl = cylinder("k", { x: 40, y: 12, dlugosc: 556 });
      const ZAKRES = { Q: [20, 300], p: [1000, 3000] };
      element.innerHTML = `
        <div class="scena"><svg id="scena" class="gaz" viewBox="0 0 640 ${WYS}" role="img" aria-label="Cylinder ze swobodnym tłokiem nad wykresem ciśnienia od przyrostu objętości">
          <rect width="640" height="${WYS}" fill="#fff"/>
          <path id="pion" stroke="#64748b" stroke-width="2" stroke-dasharray="3 5"/>${cyl.svg}
          <path id="pole" fill="${BARWY.W}" opacity="0.3"/>
          ${u.osie([0.4, 0.8, 1.2].map((v) => [v, liczba(v, 1)]), [1000, 2000, 3000].map((p) => [p, p]), "", "p, hPa")}
          <text x="636" y="${Y0 - 12}" text-anchor="end">ΔV, dm³</text>
          <path id="izobara" stroke="#334155" stroke-width="4"/>
          
          <text id="napis" text-anchor="middle">W</text>
          <circle id="punkt" r="8" fill="${BARWY.T}" stroke="#fff" stroke-width="3"/>
          ${uchwyt("raczka")}
        </svg></div>
        <p class="podpis" id="podpis"></p>
        <div class="suwaki">${suwak("Q", `Dostarczone ciepło ${dol("Q", 2)}`, ...ZAKRES.Q, 5)}${suwak("p", "Ciśnienie gazu <i>p</i>", ...ZAKRES.p, 50)}</div>
        <button id="gaz1">Gaz jednoatomowy</button><button id="gaz2">Gaz dwuatomowy</button>
        ${slupki([["s0", `Ciepło ${dol("Q", 2)}`], ["s1", dol("ΔU", 2)], ["s2", `Praca ${dol("W", 2)}`]])}
        <ul class="wartosci"><li id="li0"></li><li id="li1"></li></ul>
        ${PRZYCISKI}`;
      let Q, p, cv, czas = 2.4;
      const dV = (q) => (fizyka.praca(q, cv) / (p * 100)) * 1e3; // dm³
      function ustaw(nazwa, w) {
        if (nazwa === "Q") Q = Math.round(ogranicz(w, ...ZAKRES.Q) / 5) * 5;
        if (nazwa === "p") p = Math.round(ogranicz(w, ...ZAKRES.p) / 50) * 50;
        opisz();
      }
      function wroc() {
        ({ Q, cv } = dane);
        p = dane.p;
        opisz();
      }
      function opisz() {
        const [W, dT] = [fizyka.praca(Q, cv), fizyka.przyrost(Q, dane.n, cv, true)];
        const V0 = (dane.n * R * TP * 1000) / (p * 100);
        $("Q").value = Q;
        $("p").value = p;
        $("wQ").textContent = Q + " J";
        $("wp").textContent = p + " hPa";
        $("gaz1").setAttribute("aria-pressed", cv === 1.5);
        $("gaz2").setAttribute("aria-pressed", cv === 2.5);
        const [x, y] = [u.X(dV(Q)), u.Y(p)];
        $("raczka").setAttribute("transform", `translate(${x} ${y})`);
        $("izobara").setAttribute("d", `M${X0} ${y}H${x}`);
        $("pole").setAttribute("d", `M${X0} ${Y0}V${y}H${x}V${Y0}Z`);
        $("napis").setAttribute("x", (X0 + x) / 2);
        $("napis").setAttribute("y", (y + Y0) / 2 + 6);
        slupek(element, "s0", [[Q - W, BARWY.U], [W, BARWY.W]], 300, Q + " J");
        slupek(element, "s1", [[Q - W, BARWY.U]], 300, krotko(Q - W, 1) + " J");
        slupek(element, "s2", [[W, BARWY.W]], 300, krotko(W, 1) + " J");
        $("podpis").innerHTML = `Przeciągaj punkt na końcu odcinka. Zadanie nie podaje ciśnienia ani temperatury początkowej; przyjęliśmy 300 K, więc objętość rośnie z ${liczba(V0, 1)} do ${liczba(V0 + dV(Q), 1)} dm³. Przesunięcie tłoka jest powiększone.`;
        const cp = krotko(cv + 1, 1);
        $("li0").innerHTML = `Δ<i>T</i><sub>2</sub> = <i>Q</i><sub>2</sub> / (<i>n</i> · ${cp}<i>R</i>) = ${Q} J / (${cp} · 8,31 J/K) = <b>${liczba(dT)} K</b>`;
        $("li1").innerHTML = `<i>W</i><sub>2</sub> = <i>p</i>Δ<i>V</i> = <i>nR</i>Δ<i>T</i><sub>2</sub> = 1/${cp} · <i>Q</i><sub>2</sub> = <b>${krotko(W, 1)} J</b>, przy każdym ciśnieniu tyle samo`;
      }
      const gaz = (wartosc) => () => {
        cv = wartosc;
        opisz();
      };
      $("gaz1").addEventListener("click", gaz(1.5));
      $("gaz2").addEventListener("click", gaz(2.5));
      chwytanie($("scena"), $("raczka"), (q) => {
        ustaw("p", u.zY(q.y));
        ustaw("Q", (Math.max(0, u.zX(q.x)) * p * 100 * (cv + 1)) / 1000);
      });
      const stan = sterowanie(element, ["Q", "p"], ustaw, wroc);
      wroc();
      petla((dt) => {
        if (stan.stoi) dt = 0;
        czas = (czas + dt) % OBIEG;
        const q = Q * wKolko(czas);
        const x = u.X(dV(q));
        cyl.rysuj(element, { s: x - 40, T: 0.35 + (0.04 * q) / (cv + 1) / 8, F: Math.min(626 - x - 14, 20 + p / 60), Q: czas < 4 ? 1 : 0, dt });
        $("punkt").setAttribute("cx", x);
        $("punkt").setAttribute("cy", u.Y(p));
        $("pion").setAttribute("d", `M${x} 96V${u.Y(p) - 8}`);
      });
    }
  },
};
