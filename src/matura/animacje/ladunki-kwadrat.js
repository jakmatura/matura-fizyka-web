// Trzy ładunki w wierzchołkach kwadratu (maj 2024, zadanie 6 i maj 2026, zadanie 7). Jednostki: bok a = 1, ładunek q = 1, k = 1.
const fizyka = {
  // Natężenie pola ładunku Q z punktu (x, y) w punkcie (px, py); oś y w górę.
  natezenie(Q, [x, y], [px, py]) {
    const [dx, dy] = [px - x, py - y];
    const r = Math.hypot(dx, dy);
    return [(Q * dx) / r ** 3, (Q * dy) / r ** 3];
  },
  suma: (wektory) => wektory.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]),
  dlugosc: ([x, y]) => Math.hypot(x, y),
};

// Układy z zadań: położenia ładunków, badany punkt, lewy dolny róg, bok i skala wektorów w pikselach.
const UKLADY = {
  srodek: { Q: [[0, 0], [1, 0], [1, 1]], punkt: [0.5, 0.5], rog: [190, 335], bok: 240, skala: 22, zakres: [2, 2, 2], l: "q", napisy: ["lewo", "prawo", "prawo"] },
  sila: { Q: [[0, 0], [0, 1], [1, 1]], punkt: [1, 1], rog: [190, 366], bok: 200, skala: 70, zakres: [2, 2, 1], l: "Q", napisy: ["lewo", "lewo", "dół"] },
  pole: { Q: [[0, 0], [0, 1], [1, 1]], punkt: [1, 0], rog: [200, 234], bok: 170, skala: 72, zakres: [2, 2, 2], l: "Q", napisy: ["lewo", "lewo", "prawo"] },
};

function start(element, dane) {
  const { widok } = dane;
  const [srodek, sila] = [widok === "srodek", widok === "sila"];
  const u = UKLADY[widok];
  const WYS = 450;
  const X = ([x, y]) => [u.rog[0] + u.bok * x, u.rog[1] - u.bok * y];
  const BARWY_Q = [SILY.v, PRAD, SILY.g];
  const suwaki = Object.fromEntries(u.zakres.map((z, i) => [`Q${i + 1}`, [`Ładunek ${dol("Q", i + 1)}`, -z, z, 0.5]]));
  const nazwy = Object.keys(suwaki);
  const litera = sila ? "F" : "E";
  const zrodla = sila ? [0, 1] : [0, 1, 2]; // na ładunek Q3 nie działa jego własne pole
  const wyp = srodek ? dol("E", "S") : sila ? "<i>F</i>" : dol("E", "P");
  const wypSvg = srodek ? ind("E", "S") : sila ? "F" : ind("E", "P");
  const jednostka = sila ? "<i>kQ</i><sup>2</sup>/<i>a</i><sup>2</sup>" : `<i>k${u.l}</i>/<i>a</i><sup>2</sup>`;
  const [x0, y0] = X([0, 1]);
  const [p, q] = X(u.punkt);
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Trzy ładunki w wierzchołkach kwadratu">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path id="mapa" stroke="#c3ccd6" stroke-width="1.8" fill="none"/>
      <rect x="${x0}" y="${y0}" width="${u.bok}" height="${u.bok}" fill="none" stroke="#64748b" stroke-width="2"/>
      ${srodek ? `<path d="M${x0} ${y0}l${u.bok} ${u.bok}M${x0} ${y0 + u.bok}l${u.bok} -${u.bok}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>` : ""}
      <text x="${x0 - 14}" y="${y0 + u.bok / 2 + 6}" text-anchor="middle" font-style="italic">a</text>
      <path id="pomoc" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/>
      <g id="ladunki"></g>
      ${u.Q.map((w, i) => { const [a, b] = X(w); const t = u.napisy[i]; return `<text id="nQ${i + 1}" x="${t === "lewo" ? a - 30 : a + 26}" y="${t === "dół" ? b + 42 : b + (srodek && i === 1 ? 20 : 6)}" text-anchor="${t === "lewo" ? "end" : "start"}"></text>`; }).join("")}
      <g id="suma" opacity="0.55">${wektor("rw", SILY.s)}</g>
      ${zrodla.map((i) => wektor(`r${i + 1}`, BARWY_Q[i], ind(litera, i + 1))).join("")}
      ${sila ? "" : `<circle cx="${p}" cy="${q}" r="5" fill="#1d2733"/><text x="${srodek ? p : p - 16}" y="${srodek ? q - 14 : q + 24}" text-anchor="middle" font-style="italic">${srodek ? "S" : "P"}</text>`}
      <text id="nw" text-anchor="middle" style="fill:${SILY.s};font-style:italic">${wypSvg}</text>
    </svg></div>
    ${legendaBarw([...zrodla.map((i) => [BARWY_Q[i], `${sila ? "siła od" : "pole od"} ${dol("Q", i + 1)}`]), [SILY.s, sila ? "siła wypadkowa" : "pole wypadkowe"]])}
    <p class="podpis">Czerwone kółka to ładunki dodatnie, a niebieskie ujemne. Szare strzałki w tle pokazują kierunek i zwrot pola${sila ? ` ładunków ${dol("Q", 1)} i ${dol("Q", 2)}` : ""} w różnych miejscach. Długości kolorowych strzałek są proporcjonalne do wartości ${sila ? "sił" : "natężeń"}. Liczby przy słupkach są w jednostkach ${jednostka}.</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${slupki([...zrodla.map((i) => [`s${i + 1}`, dol(litera, i + 1)]), ["sw", wyp]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    <button id="powrot">Dane z zadania</button>`;
  const $ = (id) => element.querySelector("#" + id);
  const N = (x) => krotko(Math.abs(x) < 1e-9 ? 0 : x);
  const ladunek = (x) => (x === 0 ? "0" : `${x > 0 ? "+" : "−"}${Math.abs(x) === 1 ? "" : krotko(Math.abs(x), 1)}<i>${u.l}</i>`);
  let s;
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    opisz();
  }
  function wroc() {
    s = { Q1: dane.Q[0], Q2: dane.Q[1], Q3: dane.Q[2] };
    opisz();
  }
  function mapa(Q) {
    const czesci = [];
    for (let a = 20; a < 640; a += 40) {
      for (let b = 25; b < WYS; b += 40) {
        const w = [(a - u.rog[0]) / u.bok, (u.rog[1] - b) / u.bok];
        if (u.Q.some((z) => Math.hypot(...X(z).map((c, k) => c - [a, b][k])) < 34)) continue;
        const E = fizyka.suma(zrodla.map((i) => fizyka.natezenie(Q[i], u.Q[i], w)));
        const d = fizyka.dlugosc(E);
        if (d < 0.05) continue;
        const [c, z] = [(8 * E[0]) / d, (-8 * E[1]) / d];
        czesci.push(`M${(a - c).toFixed(1)} ${(b - z).toFixed(1)}L${(a + c).toFixed(1)} ${(b + z).toFixed(1)}M${(a + 0.2 * c - 0.5 * z).toFixed(1)} ${(b + 0.2 * z + 0.5 * c).toFixed(1)}L${(a + c).toFixed(1)} ${(b + z).toFixed(1)}L${(a + 0.2 * c + 0.5 * z).toFixed(1)} ${(b + 0.2 * z - 0.5 * c).toFixed(1)}`);
      }
    }
    return czesci.join("");
  }
  function opisz() {
    const Q = nazwy.map((n) => s[n]);
    nazwy.forEach((n, i) => {
      $(n).value = Q[i];
      $("w" + n).innerHTML = ladunek(Q[i]);
      $("n" + n).innerHTML = `<tspan font-style="italic">Q</tspan><tspan dy="5" style="font-size:72%">${i + 1}</tspan><tspan dy="-5"> = ${ladunek(Q[i]).replace("<i>", '<tspan font-style="italic">').replace("</i>", "</tspan>")}</tspan>`;
    });
    $("ladunki").innerHTML = u.Q.map((w, i) => {
      const [a, b] = X(w);
      return `<circle cx="${a}" cy="${b}" r="${11 + 3 * Math.abs(Q[i])}" fill="${Q[i] > 0 ? SILY.s : Q[i] < 0 ? SILY.v : "#cbd5e1"}" stroke="#fff" stroke-width="2"/>${Q[i] ? `<path d="M${a - 6} ${b}h12${Q[i] > 0 ? `M${a} ${b - 6}v12` : ""}" stroke="#fff" stroke-width="3"/>` : ""}`;
    }).join("");
    $("mapa").setAttribute("d", mapa(Q));
    const wkt = zrodla.map((i) => fizyka.natezenie(Q[i], u.Q[i], u.punkt).map((c) => c * (sila ? Q[2] : 1)));
    const R = fizyka.suma(wkt);
    const px = (w) => [u.skala * w[0], -u.skala * w[1]];
    zrodla.forEach((i, k) => {
      rysujWektor(element, `r${i + 1}`, p, q, ...px(wkt[k]));
      slupek(element, `s${i + 1}`, [[fizyka.dlugosc(wkt[k]), BARWY_Q[i]]], sila ? 2.9 : srodek ? 9 : 3.9, N(fizyka.dlugosc(wkt[k])));
    });
    const W = fizyka.dlugosc(R);
    slupek(element, "sw", [[W, SILY.s]], sila ? 2.9 : srodek ? 9 : 3.9, N(W));
    rysujWektor(element, "rw", p, q, ...px(R));
    $("rw").setAttribute("stroke-width", 11);
    // Podpisy strzałek: każdy trafia w pierwsze wolne miejsce przy grocie albo obok strzałki, więc nie nachodzą na siebie, gdy strzałki się pokrywają.
    const zajete = sila ? [] : [[srodek ? p : p - 16, srodek ? q - 20 : q + 18]];
    zajete.push([x0 - 14, y0 + u.bok / 2]);
    for (const n of nazwy) {
      const [x, y] = ["x", "y"].map((k) => +$("n" + n).getAttribute(k));
      const strona = $("n" + n).getAttribute("text-anchor") === "end" ? -1 : 1;
      for (const k of [10, 45, 80]) zajete.push([x + strona * k, y - 6]);
    }
    const podpisz = (id, [a, b], miejsca) => {
      const d = Math.hypot(a, b);
      $(id).setAttribute("visibility", d < 12 ? "hidden" : "visible");
      if (d < 12) return;
      const [c, z] = [a / d, b / d];
      const gdzie = miejsca.map(([wzdluz, bok]) => [ogranicz(p + c * (d + wzdluz) - z * bok, 16, 624), ogranicz(q + z * (d + wzdluz) + c * bok, 14, WYS - 14)]);
      const [x, y] = gdzie.find((m) => zajete.every((n) => Math.abs(m[0] - n[0]) > 30 || Math.abs(m[1] - n[1]) > 24)) ?? gdzie[0];
      zajete.push([x, y]);
      $(id).setAttribute("x", x);
      $(id).setAttribute("y", y + 6);
    };
    zrodla.forEach((i, k) => podpisz(`nr${i + 1}`, px(wkt[k]), [[16, 0], [-6, 28], [-6, -28], [-40, 28], [-40, -28]]));
    podpisz("nw", px(R), [[-16, 28], [-16, -28], [18, 0], [-50, 28], [-50, -28], [-80, 28], [-80, -28]]);
    // Równoległobok: dla trzech pól najpierw suma pól ładunków Q1 i Q3.
    const [A, B] = (sila ? [wkt[0], wkt[1]] : [wkt[0], wkt[2]]).map(px);
    const ukosny = Math.abs(A[0] * B[1] - A[1] * B[0]) > 1;
    $("pomoc").setAttribute("d", ukosny ? `M${p + A[0]} ${q + A[1]}l${B[0]} ${B[1]}L${p + B[0]} ${q + B[1]}${sila ? "" : `M${p} ${q}l${A[0] + B[0]} ${A[1] + B[1]}`}` : "");
    const jak = Q.every((x, i) => x === dane.Q[i]);
    const roz = jak ? "" : "<b>Rozwiązanie zadania:</b> ";
    // Podpis ładunku Q3 w zadaniu o sile stoi po tej stronie, na którą nie wychodzą strzałki.
    if (sila) $("nQ3").setAttribute("y", q + (Q[0] * Q[2] < 0 ? -22 : 42));
    const inne = jak ? "" : "<b>To inne ładunki niż w zadaniu.</b> ";
    if (srodek) {
      $("li0").innerHTML = `${inne}Teraz ${wyp} = <b>${N(W)} ${jednostka}</b>. ${Q[0] === Q[2] ? `Pola ładunków ${dol("Q", 1)} i ${dol("Q", 3)} się znoszą` : `Pola ładunków ${dol("Q", 1)} i ${dol("Q", 3)} się nie znoszą, bo ładunki są różne`}`;
      $("li1").innerHTML = `${roz}Punkt <i>S</i> leży tak samo daleko od ${dol("Q", 1)} i ${dol("Q", 3)}, a te ładunki są równe. Ich natężenia mają równe wartości i przeciwne zwroty, więc ich suma to zero`;
      $("li2").innerHTML = `Zostaje pole ładunku ${dol("Q", 2)}. Ładunek jest ujemny, więc wektor ${wyp} leży na przekątnej i jest zwrócony <b>do ${dol("Q", 2)}</b>`;
      $("li3").innerHTML = `Odległość to połowa przekątnej, <i>a</i>√2/2, a jej kwadrat to <i>a</i><sup>2</sup>/2. Dlatego ${wyp} = <i>kq</i>/(<i>a</i><sup>2</sup>/2) = <b>2<i>kq</i>/<i>a</i><sup>2</sup></b>`;
    } else if (sila) {
      const zwrot = (i, n) => (wkt[i].every((c) => Math.abs(c) < 1e-9) ? `${dol("Q", n)} nie działa` : Q[i] * Q[2] > 0 ? `${dol("Q", n)} odpycha` : `${dol("Q", n)} przyciąga`);
      $("li0").innerHTML = `${inne}Teraz: ${zwrot(0, 1)}, ${zwrot(1, 2)}. Siła wypadkowa ma wartość <b>${N(W)} ${jednostka}</b>`;
      $("li1").innerHTML = `${roz}Ładunek ${dol("Q", 2)} ma znak przeciwny do ${dol("Q", 3)}, więc przyciąga go siłą ${dol("F", 2)} w lewo, wzdłuż boku. Ładunek ${dol("Q", 1)} ma ten sam znak, więc odpycha go siłą ${dol("F", 1)} wzdłuż przekątnej na zewnątrz`;
      $("li2").innerHTML = `Przekątna jest √2 razy dłuższa od boku, więc siła ${dol("F", 1)} jest dwa razy mniejsza od ${dol("F", 2)}`;
      $("li3").innerHTML = `Suma tych sił jest zwrócona w lewo i trochę w górę. Tak jest na <b>rysunku A</b>`;
    } else {
      $("li0").innerHTML = `${inne}Teraz ${wyp} = <b>${N(W)} ${jednostka}</b>`;
      $("li1").innerHTML = `${roz}Boki kwadratu dają ${dol("E", 1)} = ${dol("E", 3)} = <i>kQ</i>/<i>a</i><sup>2</sup>. Te wektory są prostopadłe, więc ich suma to ${dol("E", 13)} = √2<i>kQ</i>/<i>a</i><sup>2</sup>, wzdłuż przekątnej na zewnątrz`;
      $("li2").innerHTML = `Ładunek ${dol("Q", 2)} jest dalej, w odległości <i>a</i>√2, i jest ujemny. Jego pole ${dol("E", 2)} = <i>kQ</i>/(2<i>a</i><sup>2</sup>) ma przeciwny zwrot, do ${dol("Q", 2)}`;
      $("li3").innerHTML = `${wyp} = ${dol("E", 13)} − ${dol("E", 2)} = <b>(√2 − ½)<i>kQ</i>/<i>a</i><sup>2</sup></b> ≈ 0,91 <i>kQ</i>/<i>a</i><sup>2</sup>`;
    }
  }
  for (const n of nazwy) $(n).addEventListener("input", (z) => ustaw(n, +z.target.value));
  $("powrot").addEventListener("click", wroc);
  wroc();
}

const ANIMACJA = { fizyka, start };
