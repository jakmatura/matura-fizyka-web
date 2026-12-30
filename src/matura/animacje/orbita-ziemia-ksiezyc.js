// Ziemia i Księżyc: wspólny środek masy oraz punkt, w którym siły grawitacji się równoważą. Odległości w tys. km.
const fizyka = {
  // Odległości Ziemi i Księżyca od środka masy, gdy ciała dzieli odległość d, a stosunek mas M_Z/M_K wynosi k.
  odSrodkaMasy: (d, k) => [d / (k + 1), (d * k) / (k + 1)],
  // Odległość od środka Ziemi do punktu, w którym siły od Ziemi i Księżyca mają równe wartości.
  punktRownowagi: (d, k) => (d * Math.sqrt(k)) / (Math.sqrt(k) + 1),
  // Siły na kilogram w mN w odległości x od Ziemi (GM_Z = 398600 km³/s²).
  sily: (x, d, k) => [398600 / x ** 2, 398600 / k / (d - x) ** 2],
};

const SREDNIA = 384.4;
const R_Z = 6.371;
const stosunek = (k) => krotko(k, 2);

const WIDOKI = {
  // Zadanie 5.1: ruch wokół środka masy i siły wzajemnego oddziaływania.
  srodek(element, dane) {
    const [CX, CY, WYS, SKALA] = [236, 226, 452, 168 / SREDNIA];
    const [LX, LY, LR, LUPA] = [540, 112, 88, 6.4]; // powiększenie okolic Ziemi: piksele na tys. km
    const suwaki = { k: [`Stosunek mas ${dol("M", "Z")} / ${dol("M", "K")}`, 1, 100, 1], e: [`Wahania odległości |<i>ZK</i>|`, 0, 20, 0.5] };
    const nazwy = Object.keys(suwaki);
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Ziemia i Księżyc krążące wokół środka masy">
        <defs><clipPath id="kolo"><circle cx="${LX}" cy="${LY}" r="${LR}"/></clipPath></defs>
        <rect width="640" height="${WYS}" fill="#fff"/>
        <ellipse id="torK" fill="none" stroke="#94a3b8" stroke-width="2"/><ellipse id="torZ" fill="none" stroke="${BARWY.Ziemia}" stroke-width="2"/>
        <path id="odcinek" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 5"/>
        <circle id="Z" r="13" fill="#9db7d6"/>
        ${wektor("FZ", BARWY.F, "F")}${wektor("FK", BARWY.F, "F")}
        <circle cx="${CX}" cy="${CY}" r="4" fill="#1d2733"/>
        <text id="nS" x="${CX}" y="${CY + 34}" text-anchor="middle" font-style="italic">S</text>
        <text id="nZ" text-anchor="middle" font-style="italic">Z</text><text id="nK" text-anchor="middle" font-style="italic">K</text>
        <g id="cialo" class="chwyt"><circle r="28" fill="transparent"/><circle r="8" fill="#64748b" stroke="#fff" stroke-width="2"/></g>
        <g id="lupa">
          <circle cx="${LX}" cy="${LY}" r="${LR}" fill="#fff"/>
          <g clip-path="url(#kolo)"><circle id="lZ" r="${R_Z * LUPA}" fill="#9db7d6"/><path id="lOdcinek" stroke="#64748b" stroke-width="2" stroke-dasharray="4 5"/><circle id="lSrodek" r="4" fill="${BARWY.Ziemia}"/></g>
          <circle cx="${LX}" cy="${LY}" r="4" fill="#1d2733"/><text x="${LX + 10}" y="${LY - 8}" font-style="italic">S</text>
          <circle cx="${LX}" cy="${LY}" r="${LR}" fill="none" stroke="#334155" stroke-width="2.5"/>
          <text x="${LX}" y="${LY + LR + 24}" text-anchor="middle">Ziemia w zbliżeniu</text>
        </g>
      </svg></div>
      <p class="podpis">Przeciągaj Księżyc albo zmieniaj stosunek mas i wahania odległości. Kule są narysowane za duże, prawdziwe proporcje ma zbliżenie. Średnią odległość 384 400 km i jej wahania o 5,5% przyjęliśmy z tablic. Słupki pokazują bieżącą chwilę.</p>
      <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
      ${slupki([["s1", "Siła na <i>K</i>"], ["s2", "Siła na <i>Z</i>"], ["s3", "|<i>ZK</i>|, tys. km"]])}
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li></ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let s, o, faza = 0.12, trzyma = false;
    function ustaw(nazwa, wartosc) {
      const [, od, do_, krok] = suwaki[nazwa];
      s[nazwa] = ogranicz(Math.round(wartosc / krok) * krok, od, do_);
      opisz();
    }
    function wroc() {
      s = { k: dane.k, e: dane.e };
      opisz();
    }
    function opisz() {
      for (const n of nazwy) $(n).value = s[n];
      $("wk").textContent = stosunek(s.k);
      $("we").textContent = `± ${krotko(s.e, 1)}%`;
      const [bliz, dal] = [SREDNIA * (1 - s.e / 100), SREDNIA * (1 + s.e / 100)];
      o = orbita(bliz, dal);
      const [cz, ck] = fizyka.odSrodkaMasy(1, s.k);
      for (const [id, u, znak] of [["torK", ck, 1], ["torZ", cz, -1]]) {
        $(id).setAttribute("cx", CX + znak * (dal - o.a) * u * SKALA);
        $(id).setAttribute("cy", CY);
        $(id).setAttribute("rx", o.a * u * SKALA);
        $(id).setAttribute("ry", o.b * u * SKALA);
      }
      const wSrodku = fizyka.odSrodkaMasy(SREDNIA, s.k)[0] < R_Z * 2;
      $("lupa").setAttribute("visibility", wSrodku ? "visible" : "hidden");
      $("li0").innerHTML = "Ziemia i Księżyc przyciągają się siłami akcji i reakcji, więc ich wartości są <b>zawsze równe</b>";
      $("li1").innerHTML = `Środek masy leży bliżej cięższego ciała: |<i>ZS</i>| / |<i>SK</i>| = ${dol("M", "K")} / ${dol("M", "Z")} = <b>1 / ${stosunek(s.k)}</b>`;
      $("li2").innerHTML = s.e
        ? `Odległość zmienia się od ${liczba(bliz, 0)} do ${liczba(dal, 0)} tys. km, więc siła <b>nie jest stała</b>: najdalej ma ${liczba(100 * (bliz / dal) ** 2, 0)}% największej wartości`
        : "Gdyby odległość się nie zmieniała, siła miałaby <b>stałą wartość</b>";
    }
    function rysuj() {
      const p = o.stan(faza);
      const [cz, ck] = fizyka.odSrodkaMasy(1, s.k);
      const [kx, ky] = [CX + p.x * ck * SKALA, CY - p.y * ck * SKALA];
      const [zx, zy] = [CX - p.x * cz * SKALA, CY + p.y * cz * SKALA];
      const [ux, uy] = [p.x / p.r, -p.y / p.r]; // od Ziemi do Księżyca
      $("cialo").setAttribute("transform", `translate(${kx} ${ky})`);
      $("Z").setAttribute("cx", zx);
      $("Z").setAttribute("cy", zy);
      $("odcinek").setAttribute("d", `M${zx} ${zy}L${kx} ${ky}`);
      const bliz = o.a * (1 - o.e);
      const F = 56 * (bliz / p.r) ** 2;
      rysujWektor(element, "FK", kx, ky, -ux * F, -uy * F, true);
      rysujWektor(element, "FZ", zx, zy, ux * F, uy * F, true);
      ustawTekst($("nK"), kx + ux * 22, ky + uy * 22 + 6);
      ustawTekst($("nZ"), zx - ux * 26, zy - uy * 26 + 6);
      $("nS").setAttribute("visibility", Math.hypot(zx - CX, zy - CY) < 45 ? "hidden" : "visible");
      const zs = p.r * cz * LUPA;
      $("lZ").setAttribute("cx", LX - ux * zs);
      $("lZ").setAttribute("cy", LY - uy * zs);
      $("lSrodek").setAttribute("cx", LX - ux * zs);
      $("lSrodek").setAttribute("cy", LY - uy * zs);
      $("lOdcinek").setAttribute("d", `M${LX - ux * zs} ${LY - uy * zs}L${LX + ux * LR} ${LY + uy * LR}`);
      const proc = 100 * (bliz / p.r) ** 2;
      for (const id of ["s1", "s2"]) slupek(element, id, [[proc, BARWY.F]], 100, `${liczba(proc, 0)}%`);
      slupek(element, "s3", [[p.r, "#64748b"]], 470, liczba(p.r, 0));
    }
    chwytanie($("scena"), $("cialo"), (q) => {
      trzyma = true;
      const ck = fizyka.odSrodkaMasy(1, s.k)[1];
      faza = o.faza((q.x - CX) / SKALA / ck, (CY - q.y) / SKALA / ck);
    }, () => (trzyma = false));
    const stan = sterowanie(element, nazwy, ustaw, wroc);
    wroc();
    petla((dt) => {
      if (!stan.stoi && !trzyma) faza = ulamek(faza + dt / 9);
      rysuj();
    });
  },

  // Zadanie 5.2: punkt, w którym wypadkowa siła jest równa zero.
  zero(element, dane) {
    const [X0, SKALA, CY, WYS] = [44, 1.38, 74, 430];
    const u = uklad({ x: X0, y: 392, szer: 420 * SKALA, wys: 196, xmax: 420, ymax: 12 });
    const suwaki = { x: ["Położenie <i>x</i>", 180, 395, 1], d: ["|<i>ZK</i>|", 356, 410, 0.1], k: [`${dol("M", "Z")} / ${dol("M", "K")}`, 4, 100, 1] };
    const nazwy = Object.keys(suwaki);
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Ciało między Ziemią a Księżycem i wykres sił">
        <rect width="640" height="${WYS}" fill="#fff"/>
        <path id="odcinek" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 5"/><path id="pion" stroke="#64748b" stroke-width="2" stroke-dasharray="3 5"/>
        <circle cx="${X0}" cy="${CY}" r="22" fill="#9db7d6"/><text x="${X0}" y="${CY + 7}" text-anchor="middle" font-style="italic">Z</text>
        <circle id="K" cy="${CY}" r="12" fill="#cbd5e1"/><text id="nK" y="${CY + 38}" text-anchor="middle" font-style="italic">K</text>
        ${wektor("FZ", BARWY.Ziemia)}${wektor("FK", "#64748b")}${wektor("Fw", BARWY.F)}
        <text id="nP" y="${CY - 44}" text-anchor="middle" font-style="italic">P</text><path id="znakP" stroke="${BARWY.a}" stroke-width="3"/>
        ${u.osie([100, 200, 300, 400].map((v) => [v, v]), [2, 4, 6, 8, 10, 12].map((v) => [v, v % 4 ? "" : v]), "", "siła na 1 kg, mN")}
        <text x="636" y="${392 - 10}" text-anchor="end">x, tys. km</text>
        <path id="wZ" fill="none" stroke="${BARWY.Ziemia}" stroke-width="4"/><path id="wK" fill="none" stroke="#64748b" stroke-width="4"/>
        <circle id="ptZ" r="7" fill="${BARWY.Ziemia}" stroke="#fff" stroke-width="2.5"/><circle id="ptK" r="7" fill="#64748b" stroke="#fff" stroke-width="2.5"/>
        <text id="oZ" style="fill:${BARWY.Ziemia}">od Ziemi</text><text id="oK" x="${u.X(150)}" y="${392 - 14}" style="fill:#64748b">od Księżyca</text>
        <g id="cialo" class="chwyt"><circle r="30" fill="transparent"/><circle r="9" fill="#e08a1e" stroke="#fff" stroke-width="2"/></g>
      </svg></div>
      <p class="podpis">Ciało samo wędruje między Ziemią a Księżycem. Przeciągnij je, a zostanie na miejscu. Niebieska strzałka to siła od Ziemi, szara od Księżyca, a czerwona to siła wypadkowa.</p>
      <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
      ${slupki([["s1", "Od Ziemi"], ["s2", "Od Księżyca"], ["s3", "Wypadkowa"]])}
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li></ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let s, kierunek = 1, postoj = 1.5;
    const zakresX = () => [180, s.d - 15];
    function ustaw(nazwa, wartosc) {
      const [, od, do_, krok] = suwaki[nazwa];
      s[nazwa] = +ogranicz(Math.round(wartosc / krok) * krok, od, do_).toFixed(1);
      if (nazwa === "x" && !stan.stoi) $("stop").click();
      s.x = ogranicz(s.x, ...zakresX());
      opisz();
    }
    function wroc() {
      s = { d: dane.d, k: dane.k, x: fizyka.punktRownowagi(dane.d, dane.k) };
      [kierunek, postoj] = [1, 1.5];
      opisz();
    }
    function opisz() {
      const X = (x) => X0 + x * SKALA;
      const P = fizyka.punktRownowagi(s.d, s.k);
      for (const n of nazwy) $(n).value = s[n];
      $("wx").textContent = `${liczba(s.x, 0)} tys. km`;
      $("wd").textContent = `${liczba(s.d, 1)} tys. km`;
      $("wk").textContent = stosunek(s.k);
      $("K").setAttribute("cx", X(s.d));
      $("nK").setAttribute("x", X(s.d));
      $("odcinek").setAttribute("d", `M${X0} ${CY}H${X(s.d)}`);
      const [FZ, FK] = fizyka.sily(s.x, s.d, s.k);
      const x = X(s.x);
      $("cialo").setAttribute("transform", `translate(${x} ${CY})`);
      $("pion").setAttribute("d", `M${x} ${CY + 10}V392`);
      const dl = (F) => Math.min(150, 13 * F);
      strzalka($("FZ"), x, CY - 14, -dl(FZ), 0);
      strzalka($("FK"), x, CY - 14, dl(FK), 0);
      strzalka($("Fw"), x, CY + 22, Math.sign(FK - FZ) * dl(Math.abs(FK - FZ)), 0);
      $("nP").setAttribute("x", X(P));
      $("znakP").setAttribute("d", `M${X(P)} ${CY - 36}V${CY - 24}`);
      const wykresSily = (i) => [...Array(121).keys()].map((n) => 60 + ((s.d - 61) * n) / 120).map((a) => [a, fizyka.sily(a, s.d, s.k)[i]]).filter(([, F]) => F <= 12);
      ["wZ", "wK"].forEach((id, i) => $(id).setAttribute("d", wykresSily(i).map(([a, F], n) => `${n ? "L" : "M"}${u.X(a)} ${u.Y(F)}`).join("")));
      ustawTekst($("oZ"), u.X(205), u.Y(10.4));
      for (const [id, F] of [["ptZ", FZ], ["ptK", FK]]) {
        $(id).setAttribute("cx", x);
        $(id).setAttribute("cy", u.Y(Math.min(12, F)));
      }
      slupek(element, "s1", [[FZ, BARWY.Ziemia]], 13, `${liczba(FZ)} mN`);
      slupek(element, "s2", [[FK, "#64748b"]], 13, `${liczba(FK)} mN`);
      slupek(element, "s3", [[FK - FZ, BARWY.F]], 13, `${liczba(Math.abs(FK - FZ))} mN`);
      $("li0").innerHTML = `Siły się równoważą, gdy ${dol("M", "Z")} / <i>x</i><sup>2</sup> = ${dol("M", "K")} / (<i>d</i> − <i>x</i>)<sup>2</sup>, czyli <i>x</i> / (<i>d</i> − <i>x</i>) = √${stosunek(s.k)} = <b>${liczba(Math.sqrt(s.k))}</b>`;
      $("li1").innerHTML = `Punkt <i>P</i> jest w odległości <i>x</i> = ${krotko(s.d, 1)} tys. km · ${liczba(Math.sqrt(s.k))} / ${liczba(Math.sqrt(s.k) + 1)} = <b>${liczba(P, 0)} 000 km</b> od środka Ziemi`;
    }
    chwytanie($("scena"), $("cialo"), (q) => {
      const [x, P] = [(q.x - X0) / SKALA, fizyka.punktRownowagi(s.d, s.k)];
      ustaw("x", x);
      if (Math.abs(x - P) < 2.5) s.x = P; // przyskakuje do punktu równowagi
      opisz();
    });
    const stan = sterowanie(element, nazwy, ustaw, wroc);
    wroc();
    petla((dt) => {
      if (stan.stoi || !dt) return;
      if (postoj > 0) return void (postoj -= dt);
      const [od, do_] = zakresX();
      const [P, bylo] = [fizyka.punktRownowagi(s.d, s.k), s.x];
      s.x = ogranicz(s.x + kierunek * 24 * dt, od, do_);
      if (s.x === od || s.x === do_) kierunek = -kierunek;
      if ((bylo - P) * (s.x - P) < 0) [s.x, postoj] = [P + kierunek * 1e-6, 1.5]; // chwila postoju w punkcie P
      opisz();
    });
  },
};

const ANIMACJA = { fizyka, start: (element, dane) => WIDOKI[dane.widok](element, dane) };
