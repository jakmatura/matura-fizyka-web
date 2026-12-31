// Walce staczające się z równi bez poślizgu. Moment bezwładności I = kmR²; w to promień otworu podzielony przez R.
const fizyka = {
  // Jednorodny walec z osiowym otworem o promieniu r: I = ½m(R² + r²).
  k: (w) => (1 + w * w) / 2,
  przyspieszenie: (beta, k) => (G * Math.sin(beta)) / (1 + k),
  tarcie: (m, beta, k) => k * m * fizyka.przyspieszenie(beta, k),
  predkosc: (beta, k, x) => Math.sqrt(2 * x * fizyka.przyspieszenie(beta, k)),
  // Jaka część energii kinetycznej przypada na ruch obrotowy.
  udzialObrotowy: (k) => k / (1 + k),
};

const RAD = Math.PI / 180;
const DROGA = 2; // droga walca po równi w metrach
const ZWOLNIENIE = 2;
const KOLOR = { W1: "#5b7fb5", W2: "#e0912f", post: "#2f6fd0", obr: "#d64f42", zapas: "#cbd5e1", Q: "#475569", T: "#0f766e" };
const K = (n) => dol("k", n);

// Kąt, który zakreśla suwak albo uchwyt na końcu równi.
const katRowni = (p, OX, OY) => Math.atan2(OY - p.y, Math.max(1, p.x - OX)) / RAD;

// Tarcza walca: otwór i promień, po którym widać obrót.
const tarcza = (id, R, barwa) => `<circle r="${R}" fill="${barwa}" stroke="#1d2733" stroke-width="1.5"/><circle id="${id}otwor" fill="#fff" stroke="#1d2733" stroke-width="1.5"/><path id="${id}znak" stroke="#1d2733" stroke-width="4"/>`;

function ustawTarcze($, id, R, w, obrot) {
  $(id + "otwor").setAttribute("r", w * R);
  const [c, s] = [Math.cos(obrot), Math.sin(obrot)];
  $(id + "znak").setAttribute("d", `M${w * R * c} ${w * R * s}L${R * c} ${R * s}`);
}

const WIDOKI = {
  // Zadanie 2.1: wyścig obu walców i podział energii.
  wyscig(element, dane) {
    const [OX, OY, DL, R, PX, D0, WYS] = [60, 430, 540, 24, 240, 14, 480];
    const [GX, GY] = [-30, -110]; // szerokość równi na rysunku; tor W1 leży dalej, tor W2 bliżej
    const TOR = { W1: 0.66, W2: 0.12 };
    const [LR, LY, LX1, LX2] = [52, 64, 76, 216]; // przekroje w lewym górnym rogu
    const suwaki = { w: [`Otwór W2: <i>r</i> / <i>R</i>`, 0, 0.9, 0.01], beta: ["Kąt równi <i>β</i>", 5, 30, 1] };
    const nazwy = Object.keys(suwaki);
    // Bok walca, czyli tarcza przesunięta w głąb rysunku.
    const [bx, by] = [GX * 0.12, GY * 0.12];
    const b = Math.hypot(bx, by);
    const [nx, ny] = [(-by / b) * R, (bx / b) * R];
    const bok = `<path d="M${nx} ${ny}l${bx} ${by}A${R} ${R} 0 0 0 ${-nx + bx} ${-ny + by}L${-nx} ${-ny}Z" fill="#334155" stroke="#1d2733" stroke-width="2"/>`;
    const walec = (n) => `<g id="${n}">${bok}${tarcza(n, R, KOLOR[n])}<text x="${R + 9}" y="6">${n}</text></g>`;
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Dwa walce staczające się z równi: pełny W1 i wydrążony W2">
        <rect width="640" height="${WYS}" fill="#fff"/>
        <path id="wierzch" fill="#e8edf3" stroke="#64748b" stroke-width="2"/><path id="przod" fill="#cfd8e3" stroke="#64748b" stroke-width="2"/>
        <path id="tory" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 6"/>
        <path id="luk" fill="none" stroke="#1d2733" stroke-width="2"/><text id="opisB" x="${OX + 84}" y="${OY + 26}"></text>
        ${walec("W1")}<circle id="slad" r="${R}" fill="none" stroke="${KOLOR.W2}" stroke-width="3" stroke-dasharray="5 4"/>${walec("W2")}
        <g transform="translate(${LX1} ${LY})">${tarcza("P1", LR, KOLOR.W1)}</g><text id="k1" x="${LX1}" y="${LY + LR + 24}" text-anchor="middle"></text>
        <g transform="translate(${LX2} ${LY})">${tarcza("P2", LR, KOLOR.W2)}</g><text id="k2" x="${LX2}" y="${LY + LR + 24}" text-anchor="middle"></text>
        ${uchwyt("otwor")}${uchwyt("koniec")}
      </svg></div>
      <p class="podpis">Przeciągnij brzeg otworu w walcu W2 albo koniec równi. Przerywane kółko pokazuje, gdzie był W2, gdy W1 dotarł na dół. Ruch jest zwolniony ${ZWOLNIENIE} razy. Zadanie nie podaje liczb: przyjęliśmy drogę ${DROGA} m, a kąt i wielkość otworu odczytaliśmy z rysunku.</p>
      <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
      <p class="podpis">${[[KOLOR.post, "energia ruchu postępowego"], [KOLOR.obr, "energia ruchu obrotowego"], [KOLOR.zapas, "energia potencjalna"]]
        .map(([barwa, opis]) => `<span style="white-space:nowrap;margin-right:14px"><span style="display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;background:${barwa}"></span> ${opis}</span>`)
        .join(" ")}</p>
      ${slupki([["s1", "Energia W1"], ["s2", "Energia W2"]])}
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li></ul>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let s, t = 0;
    const a = (w) => fizyka.przyspieszenie(s.beta * RAD, fizyka.k(w));
    function ustaw(nazwa, wartosc) {
      const [, od, do_, krok] = suwaki[nazwa];
      const przed = a(0);
      s[nazwa] = +ogranicz(Math.round(wartosc / krok) * krok, od, do_).toFixed(2);
      t *= Math.sqrt(przed / a(0)); // W1 zostaje na miejscu, a W2 od razu przechodzi tam, gdzie byłby przy nowych danych
      opisz();
      rysuj();
    }
    function wroc() {
      s = { w: dane.w, beta: dane.beta };
      t = 0;
      opisz();
      rysuj();
    }
    function opisz() {
      for (const n of nazwy) $(n).value = s[n];
      $("ww").textContent = liczba(s.w);
      $("wbeta").textContent = `${s.beta}°`;
      const [k1, k2] = [fizyka.k(0), fizyka.k(s.w)];
      const [v1, v2] = [k1, k2].map((k) => fizyka.predkosc(s.beta * RAD, k, DROGA));
      const [o1, o2] = [k1, k2].map((k) => liczba(100 * fizyka.udzialObrotowy(k), 0) + "%");
      $("k1").innerHTML = `k${ind("", 1)}<tspan dy="-5"> = ${liczba(k1)}</tspan>`;
      $("k2").innerHTML = `k${ind("", 2)}<tspan dy="-5"> = ${liczba(k2)}</tspan>`;
      const rozne = liczba(k1) !== liczba(k2);
      $("li0").innerHTML = rozne
        ? `Masa W2 leży średnio dalej od osi niż masa W1, więc <b>${K(2)} > ${K(1)}</b>: tutaj ${liczba(k2)} > ${liczba(k1)}`
        : `Bez otworu (albo z bardzo małym) W2 jest taki sam jak W1: ${K(2)} = ${K(1)} = <b>${liczba(k1)}</b>`;
      $("li1").innerHTML = "U podnóża całkowite energie kinetyczne są <b>równe</b>: oba walce zamieniły tę samą energię potencjalną <i>mgh</i>, bo tarcie statyczne nie zmienia energii mechanicznej";
      $("li2").innerHTML = rozne
        ? `Na obrót idzie ${o1} energii W1 i ${o2} energii W2. Dla ruchu postępowego W1 zostaje więcej, więc W1 jest na dole <b>szybszy</b>: ${liczba(v1)} m/s, a W2 ${liczba(v2)} m/s`
        : `Na obrót idzie w obu walcach ${o1} energii, więc na dole są <b>tak samo szybkie</b>: ${liczba(v1)} m/s`;
      const [c, n] = [Math.cos(s.beta * RAD), Math.sin(s.beta * RAD)];
      const [ex, ey] = [OX + DL * c, OY - DL * n];
      $("przod").setAttribute("d", `M${OX} ${OY}L${ex} ${ey}V${OY}Z`);
      $("wierzch").setAttribute("d", `M${OX} ${OY}L${ex} ${ey}l${GX} ${GY}L${OX + GX} ${OY + GY}Z`);
      $("tory").setAttribute("d", [D0, D0 + DROGA * PX].map((d) => `M${OX + d * c} ${OY - d * n}l${GX} ${GY}`).join(""));
      $("luk").setAttribute("d", `M${OX + 74} ${OY}A74 74 0 0 0 ${OX + 74 * c} ${OY - 74 * n}`);
      $("opisB").textContent = `β = ${s.beta}°`;
      $("koniec").setAttribute("transform", `translate(${ex} ${ey})`);
      $("otwor").setAttribute("transform", `translate(${LX2 + s.w * LR} ${LY})`);
      ustawTarcze($, "P1", LR, 0, Math.PI);
      ustawTarcze($, "P2", LR, s.w, Math.PI);
    }
    // Środek tarczy walca, który przebył drogę x.
    function srodek(n, x) {
      const [c, sn] = [Math.cos(s.beta * RAD), Math.sin(s.beta * RAD)];
      const d = D0 + (DROGA - x) * PX;
      return [OX + d * c - R * sn + TOR[n] * GX, OY - d * sn - R * c + TOR[n] * GY];
    }
    function rysuj() {
      for (const [n, w, id] of [["W1", 0, "s1"], ["W2", s.w, "s2"]]) {
        const x = Math.min(DROGA, (a(w) * t * t) / 2);
        $(n).setAttribute("transform", `translate(${srodek(n, x)})`);
        ustawTarcze($, n, R, w, (-x * PX) / R - Math.PI / 2);
        const [E, o] = [(100 * x) / DROGA, fizyka.udzialObrotowy(fizyka.k(w))];
        slupek(element, id, [[E * (1 - o), KOLOR.post], [E * o, KOLOR.obr], [100 - E, KOLOR.zapas]], 100, `${liczba(fizyka.predkosc(s.beta * RAD, fizyka.k(w), x))} m/s`);
      }
      const x1 = (a(0) * t * t) / 2;
      $("slad").setAttribute("visibility", x1 >= DROGA ? "visible" : "hidden");
      $("slad").setAttribute("transform", `translate(${srodek("W2", (DROGA * a(s.w)) / a(0))})`);
    }
    chwytanie($("scena"), $("otwor"), (p) => ustaw("w", (p.x - LX2) / LR));
    chwytanie($("scena"), $("koniec"), (p) => ustaw("beta", katRowni(p, OX, OY)));
    const stan = sterowanie(element, nazwy, ustaw, wroc);
    wroc();
    petla((dt) => {
      if (stan.stoi || !dt) return;
      t += dt / ZWOLNIENIE;
      if (t > Math.sqrt((2 * DROGA) / a(s.w)) + 1) t = 0;
      rysuj();
    });
  },

  // Zadanie 2.2: siły działające na W2 i przyspieszenie.
  przyspieszenie(element, dane) {
    const [OX, OY, DL, R, PX, D0, WYS] = [60, 345, 530, 40, 215, 40, 454];
    const SILA = 90 / G; // piksele na niuton
    const u = uklad({ x: 50, y: 196, szer: 540, wys: 150, xmax: 3.2, ymax: 5 });
    const suwaki = { w: [`Otwór: <i>r</i> / <i>R</i>`, 0, 0.9, 0.01], beta: ["Kąt równi <i>β</i>", 5, 30, 1], m: ["Masa <i>m</i>", 0.5, 1.5, 0.1] };
    const nazwy = Object.keys(suwaki);
    element.innerHTML = `
      <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Siły działające na walec W2 na równi">
        <rect width="640" height="${WYS}" fill="#fff"/>
        <path id="przod" fill="#e8edf3" stroke="#64748b" stroke-width="2"/>
        <path id="luk" fill="none" stroke="#1d2733" stroke-width="2"/><text id="opisB" x="${OX + 84}" y="${OY + 26}"></text>
        <g id="W2">${tarcza("W2", R, KOLOR.W2)}</g>
        ${wektor("Q", KOLOR.Q, "Q")}${wektor("Fr", "#94a3b8", ind("F", "r"))}${wektor("Qr", KOLOR.post, ind("Q", "s"))}${wektor("T", KOLOR.T, "T")}
        ${uchwyt("koniec")}
      </svg></div>
      <p class="podpis">Przeciągnij koniec równi albo zmień otwór i masę. <i>Q</i><sub>s</sub> = <i>mg</i> sin <i>β</i> to składowa ciężaru <i>Q</i> wzdłuż równi, <i>F</i><sub>r</sub> to siła reakcji równi, a <i>T</i> to tarcie statyczne. Ruch jest zwolniony ${ZWOLNIENIE} razy. Zadanie jest na symbolach: przyjęliśmy drogę ${DROGA} m i masę ${krotko(dane.m)} kg, a kąt i otwór odczytaliśmy z rysunku.</p>
      <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
      ${slupki([["s1", `<i>mg</i> sin <i>β</i>`], ["s2", "Tarcie <i>T</i>"], ["s3", "Różnica <i>ma</i>"]])}
      <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
      <p class="podpis">Prędkość walca od czasu. Linia przerywana: ciało zsuwające się z tej samej równi bez tarcia.</p>
      <svg class="orbita" viewBox="0 0 640 236" role="img" aria-label="Wykres prędkości od czasu">
        ${u.osie([1, 2, 3].map((v) => [v, v]), [1, 2, 3, 4].map((v) => [v, v]), "", "v, m/s")}<text x="636" y="${196 - 12}" text-anchor="end">t, s</text>
        <path id="bez" stroke="${KOLOR.post}" stroke-width="3" stroke-dasharray="7 6"/><path id="z" stroke="${KOLOR.W2}" stroke-width="4"/><circle id="pt" r="7" fill="${KOLOR.W2}" stroke="#fff" stroke-width="2.5"/></svg>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let s, t = 0;
    const a = () => fizyka.przyspieszenie(s.beta * RAD, fizyka.k(s.w));
    function ustaw(nazwa, wartosc) {
      const [, od, do_, krok] = suwaki[nazwa];
      const przed = a();
      s[nazwa] = +ogranicz(Math.round(wartosc / krok) * krok, od, do_).toFixed(2);
      t *= Math.sqrt(przed / a()); // walec zostaje na miejscu
      opisz();
      rysuj();
    }
    function wroc() {
      s = { w: dane.w, beta: dane.beta, m: dane.m };
      t = 0;
      opisz();
      rysuj();
    }
    function opisz() {
      for (const n of nazwy) $(n).value = s[n];
      const [kat, k] = [s.beta * RAD, fizyka.k(s.w)];
      $("ww").textContent = liczba(s.w);
      $("wbeta").textContent = `${s.beta}°`;
      $("wm").textContent = `${liczba(s.m, 1)} kg`;
      const [F, T] = [s.m * G * Math.sin(kat), fizyka.tarcie(s.m, kat, k)];
      for (const [id, w, barwa] of [["s1", F, KOLOR.post], ["s2", T, KOLOR.T], ["s3", F - T, KOLOR.W2]]) slupek(element, id, [[w, barwa]], 7.5, `${liczba(w)} N`);
      $("li0").innerHTML = `Ruch postępowy: <b><i>ma</i> = <i>mg</i> sin <i>β</i> − <i>T</i></b>`;
      $("li1").innerHTML = `Ruch obrotowy: ${K(2)}<i>mR</i><sup>2</sup> · <i>a</i>/<i>R</i> = <i>RT</i>, więc <b><i>T</i> = ${K(2)}<i>ma</i></b>. Tarcie nie osiąga największej wartości, dlatego nie wolno wpisać <i>T</i> = <i>μmg</i> cos <i>β</i>`;
      $("li2").innerHTML = `Po połączeniu: <i>a</i> + ${K(2)}<i>a</i> = <i>g</i> sin <i>β</i>, czyli <b><i>a</i> = <i>g</i> sin <i>β</i> / (1 + ${K(2)})</b>`;
      $("li3").innerHTML = `Tutaj ${K(2)} = ${liczba(k)}, więc <i>a</i> = 9,81 · ${liczba(Math.sin(kat), 3)} / ${liczba(1 + k)} = <b>${liczba(a())} m/s²</b>, niezależnie od masy i promienia. Bez tarcia byłoby ${liczba(G * Math.sin(kat))} m/s²`;
      const [ex, ey] = [OX + DL * Math.cos(kat), OY - DL * Math.sin(kat)];
      $("przod").setAttribute("d", `M${OX} ${OY}L${ex} ${ey}V${OY}Z`);
      $("luk").setAttribute("d", `M${OX + 74} ${OY}A74 74 0 0 0 ${OX + 74 * Math.cos(kat)} ${OY - 74 * Math.sin(kat)}`);
      $("opisB").textContent = `β = ${s.beta}°`;
      $("koniec").setAttribute("transform", `translate(${ex} ${ey})`);
      for (const [id, p] of [["bez", G * Math.sin(kat)], ["z", a()]]) {
        const tk = Math.sqrt((2 * DROGA) / p);
        $(id).setAttribute("d", `M${u.X(0)} ${u.Y(0)}L${u.X(tk)} ${u.Y(p * tk)}`);
      }
    }
    function rysuj() {
      const kat = s.beta * RAD;
      const [c, n] = [Math.cos(kat), Math.sin(kat)];
      const x = Math.min(DROGA, (a() * t * t) / 2);
      const d = D0 + (DROGA - x) * PX;
      const [px, py] = [OX + d * c, OY - d * n]; // punkt styczności
      const [sx, sy] = [px - R * n, py - R * c];
      $("W2").setAttribute("transform", `translate(${sx} ${sy})`);
      ustawTarcze($, "W2", R, s.w, (-x * PX) / R - Math.PI / 2);
      const [Q, T] = [SILA * s.m * G, SILA * fizyka.tarcie(s.m, kat, fizyka.k(s.w))];
      rysujWektor(element, "Q", sx, sy, 0, Q);
      rysujWektor(element, "Qr", sx, sy, -Q * n * c, Q * n * n);
      rysujWektor(element, "Fr", px, py, -Q * c * n, -Q * c * c);
      rysujWektor(element, "T", px, py, T * c, -T * n);
      const v = fizyka.predkosc(kat, fizyka.k(s.w), x);
      $("pt").setAttribute("cx", u.X(v / a()));
      $("pt").setAttribute("cy", u.Y(v));
    }
    chwytanie($("scena"), $("koniec"), (p) => ustaw("beta", katRowni(p, OX, OY)));
    const stan = sterowanie(element, nazwy, ustaw, wroc);
    wroc();
    petla((dt) => {
      if (stan.stoi || !dt) return;
      t += dt / ZWOLNIENIE;
      if (t > Math.sqrt((2 * DROGA) / a()) + 0.6) t = 0;
      rysuj();
    });
  },
};

const ANIMACJA = { fizyka, start: (element, dane) => WIDOKI[dane.widok](element, dane) };
