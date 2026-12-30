// Telefon na poziomej desce rozdzielczej hamującego samochodu. Prędkości w m/s, x w metrach.
const fizyka = {
  opoznienieGraniczne: (mu) => mu * G,
  drogaHamowania: (v0, a) => (v0 * v0) / (2 * a),
  // Prędkość względem samochodu, z jaką telefon uderza w szybę; null, gdy do niej nie dojedzie.
  uderzenie(a, mu, v0, x) {
    const am = mu * G;
    if (a <= am) return null;
    const doZatrzymania = ((a - am) * (v0 / a) ** 2) / 2;
    if (doZatrzymania >= x) return Math.sqrt(2 * (a - am) * x);
    const v2 = (v0 - (am * v0) / a) ** 2 - 2 * am * (x - doZatrzymania);
    return v2 > 0 ? Math.sqrt(v2) : null;
  },
  // Stan: prędkość samochodu i telefonu względem jezdni, przesunięcie telefonu po desce.
  krok({ vs, vt, x }, a, mu, xSzyby, dt) {
    const am = mu * G;
    const hamuje = vs > 0 ? a : 0;
    const razem = x >= xSzyby || (vt - vs < 1e-9 && hamuje <= am);
    const nvs = Math.max(0, vs - hamuje * dt);
    const nvt = razem ? nvs : Math.max(nvs, vt - am * dt);
    return { vs: nvs, vt: nvt, x: Math.min(xSzyby, x + ((vt - vs + nvt - nvs) / 2) * dt) };
  },
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const ZWOLNIENIE = 3;
    const [TEL, SZYBA] = [125, 625]; // długość telefonu i położenie szyby w px
    const PX = 330 / dane.x;
    const X0 = SZYBA - TEL - 330;
    const ZAKRES = { a: [1, 10], mu: [0.1, 0.9], v0: [30, 120] };
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 330" role="img" aria-label="Telefon na desce rozdzielczej hamującego samochodu">
        <rect width="640" height="330" fill="#eaf2f8"/><rect y="150" width="640" height="180" fill="#dbe7d3"/><g id="slupki"></g>
        <path d="M0 330V232H${SZYBA + 6}L640 262V330Z" fill="#475569"/><path d="M0 232H${SZYBA + 6}" stroke="#1e293b" stroke-width="4"/>
        <path d="M${SZYBA + 6} 232L455 0" stroke="#64748b" stroke-width="7"/>
        <rect x="8" y="8" width="150" height="196" rx="8" fill="#fff" opacity="0.88"/><path d="M44 60V176" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/><text x="16" y="34">hamulec</text>
        <g id="raczka" class="chwyt"><circle r="30" fill="transparent"/><rect x="-26" y="-13" width="52" height="26" rx="6" fill="#b91c1c"/><path d="M0 -8v16M-4 -4l4 -4l4 4M-4 4l4 4l4 -4" fill="none" stroke="#fff" stroke-width="2"/></g>
        <text id="opisH" x="80"></text>
        <text x="220" y="34" id="opisVs"></text><text x="220" y="58" id="opisVt" style="fill:#0f766e"></text>
        <g id="telefon"><rect y="215" width="${TEL}" height="15" rx="5" fill="#0f172a"/><rect x="8" y="215" width="${TEL - 16}" height="4" rx="2" fill="#7dd3fc"/>
          <path id="tarcie" stroke="#5eead4" fill="#5eead4" stroke-width="5"/><text id="opisT" x="${TEL / 2}" y="276" text-anchor="middle" style="fill:#fff"></text></g>
      </svg></div>
      <p class="podpis">Przeciągaj hamulec w dół lub w górę. Przejazd powtarza się sam, w tempie ${ZWOLNIENIE} razy wolniejszym. Jazda w prawo.</p>
      <div class="suwaki">${suwak("a", "Opóźnienie samochodu <i>a</i>", 1, 10, 0.1)}${suwak("mu", "Tarcie <i>μ</i>", 0.1, 0.9, 0.01)}${suwak("v0", "Prędkość <i>v</i><sub>0</sub>", 30, 120, 5)}</div>
      <svg viewBox="0 0 640 108" role="img" aria-label="Porównanie opóźnienia samochodu i największego opóźnienia telefonu">
        <text id="opisS" y="16"></text><rect id="pasS" y="23" height="20" rx="3" fill="#b91c1c"/>
        <text id="opisM" y="70"></text><rect id="pasM" y="77" height="20" rx="3" fill="#0f766e"/></svg>
      <ul class="wartosci">
        <li><i>a</i><sub>m</sub> = <i>μg</i> = <b id="am"></b></li>
        <li><i>d</i> = <i>v</i><sub>0</sub><sup>2</sup>/(2<i>μg</i>) = <b id="d"></b></li>
        <li id="u"></li>
      </ul>
      <p class="podpis">Prędkość względem jezdni: samochód (czerwona) i telefon (zielona)</p>
      <svg viewBox="0 0 640 140" role="img" aria-label="Wykres prędkości samochodu i telefonu">
        <path d="M2 4V132H640" fill="none" stroke="#5b6877" stroke-width="2"/>
        <path id="sladT" fill="none" stroke="#0f766e" stroke-width="7" opacity="0.5"/><path id="sladS" fill="none" stroke="#b91c1c" stroke-width="2.5"/></svg>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);

    let a, mu, v0, s, faza, droga = 0, historia;

    function odNowa() {
      s = { vs: v0 / 3.6, vt: v0 / 3.6, x: 0 };
      [faza, historia] = [-0.3, []];
    }
    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "a") a = w;
      if (nazwa === "mu") mu = w;
      if (nazwa === "v0") {
        v0 = w;
        odNowa();
      }
      opisz();
    }
    function wroc() {
      ({ a, mu, v0 } = dane);
      odNowa();
      opisz();
    }
    function opisz() {
      const am = fizyka.opoznienieGraniczne(mu);
      [$("a").value, $("mu").value, $("v0").value] = [a, mu, v0];
      $("wa").textContent = liczba(a, 1) + " m/s²";
      $("wmu").textContent = liczba(mu);
      $("wv0").textContent = liczba(v0, 0) + " km/h";
      $("am").textContent = liczba(am) + " m/s²";
      $("d").textContent = liczba(fizyka.drogaHamowania(v0 / 3.6, am), 1) + " m";
      const u = fizyka.uderzenie(a, mu, v0 / 3.6, dane.x);
      $("u").innerHTML =
        a <= am ? "<b>Telefon się nie ślizga:</b> <i>a</i> ≤ <i>μg</i>"
        : u === null ? "<b>Telefon się ślizga,</b> ale nie dojedzie do szyby"
        : `Uderzenie w szybę: <i>u</i> = √(2(<i>a</i> − <i>μg</i>)<i>x</i>) = <b>${liczba(u)} m/s</b>`;
      $("opisS").textContent = `Samochód zwalnia z opóźnieniem a = ${liczba(a)} m/s²`;
      $("opisM").textContent = `Tarcie może nadać telefonowi najwyżej μg = ${liczba(am)} m/s²`;
      $("pasS").setAttribute("width", a * 62);
      $("pasM").setAttribute("width", am * 62);
      const y = 60 + ((a - 1) / 9) * 116;
      $("raczka").setAttribute("transform", `translate(44 ${y})`);
      $("opisH").setAttribute("y", y + 6);
      $("opisH").textContent = liczba(a, 1) + " m/s²";
    }
    function rysuj() {
      $("telefon").setAttribute("transform", `translate(${X0 + s.x * PX} 0)`);
      $("opisVs").textContent = `samochód ${liczba(s.vs * 3.6, 0)} km/h`;
      $("opisVt").textContent = `telefon ${liczba(s.vt * 3.6, 0)} km/h`;
      const am = mu * G;
      const slizga = s.vt - s.vs > 1e-9;
      const t = faza < 0 ? 0 : slizga ? am : s.vs > 0 ? Math.min(a, am) : 0;
      strzalka($("tarcie"), TEL / 2, 250, -t * 16, 0);
      $("opisT").textContent = t ? "tarcie" : "";
      let slupki = "";
      for (let x = -(droga % 160); x < 640; x += 160)
        slupki += `<rect x="${x}" y="96" width="9" height="74" fill="#94a3b8"/><rect x="${x}" y="104" width="9" height="12" fill="#c2410c"/>`;
      $("slupki").innerHTML = slupki;
      const koniec = Math.max(1, historia.length ? historia[historia.length - 1][0] : 0, (v0 / 3.6 / Math.min(a, am)) * 1.05);
      const slad = (i) => historia.map((h, j) => `${j ? "L" : "M"}${(2 + (h[0] / koniec) * 630).toFixed(1)} ${(132 - (h[i] / (v0 / 3.6)) * 120).toFixed(1)}`).join("");
      $("sladS").setAttribute("d", slad(1));
      $("sladT").setAttribute("d", slad(2));
    }

    chwytanie($("scena"), $("raczka"), (p) => ustaw("a", 1 + ((p.y - 60) / 116) * 9));
    const stan = sterowanie(element, ["a", "mu", "v0"], ustaw, wroc);
    let postoj = 0;
    wroc();
    petla((klatka) => {
      if (!stan.stoi) {
        const dt = klatka / ZWOLNIENIE;
        faza += dt;
        if (faza > 0) {
          for (let i = 0; i < 20; i++) s = fizyka.krok(s, a, mu, dane.x, dt / 20);
          if (s.vs > 0 || s.vt > 0) {
            postoj = 0;
            historia.push([faza, s.vs, s.vt]);
          } else if ((postoj += klatka) > 1.2) {
            postoj = 0;
            odNowa();
          }
        }
        droga += s.vs * dt * 60;
      }
      rysuj();
    });
  },
};
