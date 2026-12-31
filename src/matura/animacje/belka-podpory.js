// Belka przymocowana do podpór A (na lewym końcu) i B (w odległości d od A); czerwiec 2024, zadanie 2.
const fizyka = {
  // Siły podpór działające na belkę, dodatnie w górę: równowaga momentów względem A i równowaga sił.
  sily(m, l, d, g) {
    const Q = m * g;
    const B = (Q * l) / 2 / d;
    return { A: Q - B, B, Q };
  },
  // Przyspieszenie kątowe belki odczepionej od A i obróconej o kąt θ w prawo; oś obrotu w B.
  obrot: (l, d, g, kat) => (g * (l / 2 - d) * Math.cos(kat)) / (l ** 2 / 12 + (l / 2 - d) ** 2),
};

const ZWOLNIENIE = 3;

function start(element, dane) {
  const relacje = dane.widok === "sily";
  const [XA, Y, PX, PODLOGA, SILA, WYS] = [66, 194, 186, 324, 0.048, 432];
  const suwaki = { d: ["Odległość |<i>AB</i>|", 0.7, 2.8, 0.05], m: ["Masa belki", 60, 160, 10] };
  const nazwy = Object.keys(suwaki);
  const l = dane.l;
  const X = (x) => XA + x * PX;
  const slup = (id, n) => `<g id="${id}"><rect x="-6" y="${Y}" width="12" height="${PODLOGA - Y}" fill="#dbe1e8" stroke="#94a3b8" stroke-width="1.5"/><text x="12" y="${PODLOGA - 18}">${ind("P", n)}</text></g>`;
  const sworzen = (id) => `<circle id="${id}" cy="${Y}" r="8" fill="#fff" stroke="#1d2733" stroke-width="4"/>`;
  const wymiar = (n) => `<path id="r${n}" stroke="#64748b" stroke-width="2"/><text id="or${n}" text-anchor="middle"></text>`;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Belka na dwóch podporach i działające na nią siły">
      <defs><pattern id="kreskowanie" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#fff"/><path d="M0 0V12" stroke="#94a3b8" stroke-width="5"/></pattern></defs>
      <rect width="640" height="${WYS}" fill="#fff"/>
      <rect x="20" y="${PODLOGA}" width="600" height="14" fill="url(#kreskowanie)" stroke="#64748b" stroke-width="1.5"/>
      ${slup("slupA", "A")}${slup("slupB", "B")}
      <rect id="belka" x="${X(0)}" y="${Y - 7}" width="${l * PX}" height="14" fill="#c5ccd5" stroke="#64748b" stroke-width="1.5"/>
      ${sworzen("A")}${sworzen("B")}<circle id="C" r="5" fill="#1d2733"/>
      <circle id="os" r="17" fill="none" stroke="${KOLOR.post}" stroke-width="3" stroke-dasharray="5 4"/>
      <g font-style="italic"><text x="${XA - 30}" y="${Y - 14}">A</text><text id="nB" y="${Y - 14}">B</text><text id="nC">C</text></g>
      ${wektor("FC", KOLOR.Q, ind("F", "C"))}${wektor("FA", KOLOR.T, ind("F", "A"))}${wektor("FB", KOLOR.obr, ind("F", "B"))}
      ${wymiar(1)}${wymiar(2)}
      ${uchwyt("uchwyt")}
    </svg></div>
    <p class="podpis">Przeciągnij podporę B. ${dol("F", "C")} to ciężar belki, a ${dol("F", "A")} i ${dol("F", "B")} to siły, z jakimi podpory działają na belkę. ${relacje ? `Odczep belkę w A, a zobaczysz, po co jest ta podpora. Ruch jest zwolniony ${ZWOLNIENIE} razy, a wysokość podpór odczytaliśmy z rysunku.` : `Jak w zadaniu, <i>g</i> = ${liczba(dane.g, 1)} m/s<sup>2</sup>. Wybierz punkt, względem którego liczysz momenty sił; na rysunku otacza go niebieski okrąg.`}</p>
    ${relacje ? '<button id="odczep" aria-pressed="false"></button>' : ["A", "B", "C"].map((p) => `<button id="os${p}">Punkt ${p}</button>`).join("")}
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${relacje ? "" : slupki([["s1", `Ciężar ${dol("F", "C")}`], ["s2", `Siła ${dol("F", "A")}`], ["s3", `Siła ${dol("F", "B")}`], ["s4", "W prawo ↻"], ["s5", "W lewo ↺"]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${relacje ? PRZYCISKI : PRZYCISKI.replace('id="stop"', 'id="stop" hidden')}`;
  const $ = (id) => element.querySelector("#" + id);
  const [FA, FB, FC] = ["A", "B", "C"].map((p) => dol("F", p));
  let s, F, kat, omega;
  const spada = () => s.odczep && s.d < l / 2 - 1e-9;
  function odnow() {
    [kat, omega] = [0, 0];
    F = fizyka.sily(s.m, l, s.d, dane.g);
    opisz();
    sklejJednostki(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    odnow();
  }
  function wroc() {
    s = { ...dane, odczep: false };
    odnow();
  }
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    $("wd").textContent = `${liczba(s.d)} m`;
    $("wm").textContent = `${s.m} kg`;
    const r = l / 2 - s.d; // dodatnie, gdy środek masy jest na prawo od B
    const strona = Math.abs(r) < 1e-9 ? 0 : Math.sign(r);
    if (relacje) {
      $("odczep").textContent = s.odczep ? "Przyczep belkę w A" : "Odczep belkę w A";
      $("odczep").setAttribute("aria-pressed", s.odczep);
      $("li0").innerHTML = strona > 0
        ? `Środek masy <i>C</i> jest na prawo od B. Ciężar próbuje obrócić belkę wokół B w prawo, więc jej lewy koniec idzie w górę. Podpora A musi go ciągnąć <b>w dół</b>`
        : strona < 0 ? `Środek masy <i>C</i> jest między podporami, więc obie podtrzymują belkę: ${FA} jest zwrócona <b>w górę</b>`
        : `Środek masy <i>C</i> jest dokładnie nad podporą B, więc ciężar nie obraca belki i <b>${FA} = 0</b>`;
      $("li1").innerHTML = strona > 0 ? `Siły w górę i w dół się równoważą: ${FB} = ${FC} + ${FA}. Dlatego <b>${FB} jest największa</b>, większa nawet od ciężaru`
        : strona < 0 ? `Siły w górę i w dół się równoważą: ${FA} + ${FB} = ${FC}. Teraz to <b>ciężar jest największy</b>`
        : `Cały ciężar belki przejmuje podpora B: <b>${FB} = ${FC}</b>`;
      const [ab, bc] = [s.d, Math.abs(r)];
      const rowne = Math.abs(ab - bc) < 1e-9;
      $("li2").innerHTML = strona ? `Momenty względem B: ${FA} · |<i>AB</i>| = ${FC} · |<i>BC</i>|. Ramię |<i>AB</i>| jest ${rowne ? "równe" : "dłuższe niż"} |<i>BC</i>|, więc <b>${FA} ${rowne ? "=" : "&lt;"} ${FC}</b>` : `Momenty względem B: ${FA} · |<i>AB</i>| = 0, bo ramię ciężaru jest równe zero`;
      $("li3").innerHTML = !s.odczep ? ""
        : strona > 0 ? "Belka odczepiona w A <b>przewraca się</b> w prawo. Rysunek pokazuje wtedy tylko ciężar"
        : "Belka odczepiona w A <b>nadal leży</b> na podporach, bo nic nie podnosi jej lewego końca";
      if (spada()) $("li1").innerHTML = $("li2").innerHTML = ""; // te równania dotyczą belki w spoczynku
      return;
    }
    const x = { A: 0, B: s.d, C: l / 2 };
    const sila = { A: F.A, B: F.B, C: -F.Q };
    const barwa = { A: KOLOR.T, B: KOLOR.obr, C: KOLOR.Q };
    const W = { A: Math.abs(F.A), B: F.B, C: F.Q };
    for (const p of ["A", "B", "C"]) $("os" + p).setAttribute("aria-pressed", p === s.os);
    ["C", "A", "B"].forEach((p, i) => slupek(element, `s${i + 1}`, [[W[p], barwa[p]]], 3200, `${liczba(W[p], 1)} N`));
    // Momenty względem wybranej osi: w lewo dodatnie. W równowadze oba kierunki dają tyle samo.
    const momenty = ["A", "B", "C"].filter((p) => p !== s.os).map((p) => [p, (x[p] - x[s.os]) * sila[p]]);
    for (const [id, znak] of [["s4", -1], ["s5", 1]]) {
      const czesci = momenty.filter(([, M]) => znak * M > 1e-6).map(([p, M]) => [Math.abs(M), barwa[p]]);
      slupek(element, id, czesci, 2250, `${liczba(czesci.reduce((a, [M]) => a + M, 0), 0)} N·m`);
    }
    const ramie = (p) => `|<i>${[p, s.os].sort().join("")}</i>|`;
    const ile = (p) => `${liczba(Math.abs(x[p] - x[s.os]))} m`;
    const [p1, p2] = momenty.map(([p]) => p);
    $("li0").innerHTML = `Belka się nie obraca, więc momenty sił względem ${s.os} są równe: ${dol("F", p1)} · ${ramie(p1)} = ${dol("F", p2)} · ${ramie(p2)}. Siła ${dol("F", s.os)} ma ramię równe zero i znika z równania`;
    const bilans = strona > 0 ? `${FB} = ${FC} + ${FA}` : `${FA} + ${FB} = ${FC}`;
    $("li1").innerHTML = `Belka się nie przesuwa, więc siły też się równoważą: ${bilans}`;
    const N = (p) => `${liczba(W[p], 1)} N`;
    $("li2").innerHTML = s.os === "C"
      ? `Podstawiamy: ${FA} · ${ile("A")} = ${FB} · ${ile("B")}. Razem z równaniem sił daje to <b>${FA} = ${N("A")}</b> i <b>${FB} = ${N("B")}</b>`
      : `Podstawiamy: ${dol("F", p1)} · ${ile(p1)} = ${N("C")} · ${ile("C")}, więc <b>${dol("F", p1)} = ${N(p1)}</b>. Z równania sił <b>${dol("F", s.os)} = ${N(s.os)}</b>`;
    $("li3").innerHTML = `Zmień punkt, względem którego liczysz: równania są inne, a <b>wynik taki sam</b>. Siła ${FA} jest teraz ${strona > 0 ? "zwrócona w dół" : strona < 0 ? "zwrócona w górę" : "równa zero"}`;
  }
  function rysuj() {
    const xb = X(s.d);
    const [c, n] = [Math.cos(kat), Math.sin(kat)];
    const r = X(l / 2) - xb;
    const [xc, yc] = [xb + r * c, Y + r * n];
    $("belka").setAttribute("transform", `rotate(${kat / RAD} ${xb} ${Y})`);
    $("slupA").setAttribute("transform", `translate(${XA} 0)`);
    $("slupB").setAttribute("transform", `translate(${xb} 0)`);
    $("A").setAttribute("cx", XA);
    $("B").setAttribute("cx", xb);
    $("C").setAttribute("cx", xc);
    $("C").setAttribute("cy", yc);
    $("nB").setAttribute("x", xb - 28);
    ustawTekst($("nC"), xc + 12, yc + 28);
    const os = relacje ? "B" : s.os;
    $("os").setAttribute("cx", { A: XA, B: xb, C: xc }[os]);
    $("os").setAttribute("cy", os === "C" ? yc : Y);
    $("os").setAttribute("visibility", relacje ? "hidden" : "visible");
    rysujWektor(element, "FC", xc, yc, 0, SILA * F.Q);
    rysujWektor(element, "FA", XA, Y, 0, spada() ? 0 : -SILA * F.A);
    if (F.A < 0) ustawTekst($("nFA"), XA - 28, Y + 34);
    rysujWektor(element, "FB", xb, Y, 0, spada() ? 0 : -SILA * F.B);
    const x = { A: 0, B: s.d, C: l / 2 };
    ["A", "B", "C"].filter((p) => p !== os).forEach((p, i) => {
      const y = PODLOGA + 50 + 38 * i;
      const [x1, x2] = [x[p], x[os]].sort((a, b) => a - b).map(X);
      $(`r${i + 1}`).setAttribute("d", `M${x1} ${y}H${x2}M${x1} ${y - 7}v14M${x2} ${y - 7}v14`);
      $(`or${i + 1}`).textContent = `|${[p, os].sort().join("")}| = ${liczba(Math.abs(x[p] - x[os]))} m`;
      const krotki = x2 - x1 < 130; // napis nie mieści się nad odcinkiem, więc trafia obok
      ustawTekst($(`or${i + 1}`), krotki ? x2 + 74 : (x1 + x2) / 2, krotki ? y + 6 : y - 8);
    });
    $("uchwyt").setAttribute("transform", `translate(${xb} ${PODLOGA})`);
  }
  chwytanie($("scena"), $("uchwyt"), (p) => ustaw("d", (p.x - XA) / PX));
  if (relacje) $("odczep").addEventListener("click", () => { s.odczep = !s.odczep; odnow(); });
  else for (const p of ["A", "B", "C"]) $("os" + p).addEventListener("click", () => { s.os = p; odnow(); });
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt || !spada()) return;
    const koniec = Math.asin((PODLOGA - Y - 7) / PX / (l - s.d)); // prawy koniec dotyka podłoża
    if (kat >= koniec) return;
    omega += (fizyka.obrot(l, s.d, dane.g, kat) * dt) / ZWOLNIENIE;
    kat = Math.min(koniec, kat + (omega * dt) / ZWOLNIENIE);
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
