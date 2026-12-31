// Lina przerzucona przez ciężki bloczek: z jednej strony ciężarek, z drugiej siła F pod kątem α (maj 2026, zadanie 3).
const fizyka = {
  // Przyspieszenie ciężarka w dół przy danej sile F: mc·g − F = (mc + ½mw)·a.
  przyspieszenie: (mc, mw, F) => (mc * G - F) / (mc + mw / 2),
  // Napięcie liny z ciężarkiem i siła F potrzebna do ruchu z przyspieszeniem a w dół.
  napiecie: (mc, a) => mc * (G - a),
  sila: (mc, mw, a) => fizyka.napiecie(mc, a) - (mw * a) / 2,
};

const ZWOLNIENIE = 4;

function start(element, dane) {
  const rownowaga = dane.widok === "rownowaga";
  const [CX, CY, R, PX, SILA, WYS] = [230, 132, 70, 230, 1.5, 470];
  const [LINA, UCHWYT] = [rownowaga ? 130 : 185, 60]; // długość liny od bloczka do siły F na starcie; miejsce uchwytu
  const [YC, DROGA] = rownowaga ? [280, 0.26] : [232, 0.5];
  const masy = { mc: ["Masa ciężarka", 1, 5, 0.5], mw: ["Masa bloczka", 1, 5, 0.5] };
  const suwaki = { alfa: ["Kąt <i>α</i>", 10, 80, 1], ...(rownowaga ? { q: [`Siła <i>F</i> / ${dol("F", "g")}`, 0.5, 1.5, 0.05] } : { p: ["Przyspieszenie <i>a</i> / <i>g</i>", 0, 1, 0.05] }), ...masy };
  const nazwy = Object.keys(suwaki);
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Bloczek z liną, ciężarkiem i siłą F">
      <defs><pattern id="kreskowanie" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#fff"/><path d="M0 0V12" stroke="#64748b" stroke-width="7"/></pattern></defs>
      <rect width="640" height="${WYS}" fill="#fff"/>
      <rect x="${CX - 110}" y="6" width="220" height="26" fill="url(#kreskowanie)" stroke="#64748b" stroke-width="1.5"/>
      <g transform="translate(${CX} ${CY})">${tarcza("W", R, "#dbe4f0")}</g>
      <rect x="${CX - 6}" y="32" width="12" height="${CY - 32}" fill="#cbd5e1" stroke="#64748b" stroke-width="1.5"/>
      <path id="ramiona" stroke="${KOLOR.post}" stroke-width="2.5" stroke-dasharray="6 4"/>
      <text x="${CX - R / 2}" y="${CY + 22}" text-anchor="middle" font-style="italic" style="fill:${KOLOR.post}">R</text><circle cx="${CX}" cy="${CY}" r="5" fill="#1d2733"/>
      <path id="poziom" stroke="#64748b" stroke-width="1.5" stroke-dasharray="6 5"/><path id="luk" fill="none" stroke="#1d2733" stroke-width="2"/><text id="opisA"></text>
      <path id="lina" fill="none" stroke="#64748b" stroke-width="3"/>
      <rect id="C" fill="${KOLOR.W2}" stroke="#1d2733" stroke-width="1.5"/>
      ${wektor("Fn", KOLOR.T, ind("F", "n"))}${wektor("Fg", KOLOR.Q, ind("F", "g"))}${wektor("F", KOLOR.obr, "F")}
      ${uchwyt("uchwyt")}
    </svg></div>
    <p class="podpis">Przeciągnij linę, żeby zmienić kąt. ${dol("F", "g")} to ciężar, ${dol("F", "n")} to siła, którą lina ciągnie ciężarek. ${rownowaga ? "Zmień <i>F</i>, a układ ruszy." : `W zadaniu <i>a</i> = ½<i>g</i>.`} Zadanie jest na symbolach, dlatego masy ${dane.mc} kg i ${dane.mw} kg przyjęliśmy sami, a kąt odczytaliśmy z rysunku. Ruch jest zwolniony ${ZWOLNIENIE} razy.</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${slupki([["s1", `Ciężar ${dol("F", "g")}`], ["s2", `Lina ${dol("F", "n")}`], ["s3", "Siła <i>F</i>"]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, ruch, t = 0; // ruch: przyspieszenie, siła F i napięcie Fn
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    if (nazwa !== "alfa") t = 0; // kąt nie zmienia ruchu, pozostałe dane tak
    opisz();
    rysuj();
  }
  function wroc() {
    s = { ...dane };
    t = 0;
    opisz();
    rysuj();
  }
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    for (const n of ["mc", "mw"]) $("w" + n).textContent = `${liczba(s[n], 1)} kg`;
    $("walfa").textContent = `${s.alfa}°`;
    const Fg = s.mc * G;
    const [mc, mw, Fn] = [dol("m", "c"), dol("m", "w"), dol("F", "n")];
    if (rownowaga) {
      const F = s.q === 1 ? Fg : s.q * Fg;
      const a = s.q === 1 ? 0 : fizyka.przyspieszenie(s.mc, s.mw, F);
      ruch = { a, F, Fn: fizyka.napiecie(s.mc, a) };
      $("wq").textContent = liczba(s.q);
      const stoi = a === 0;
      $("li0").innerHTML = stoi
        ? `Ciężarek spoczywa, więc lina ciągnie go w górę siłą równą ciężarowi: ${Fn} = ${mc}<i>g</i>`
        : `Siła <i>F</i> jest <b>za ${a > 0 ? "mała" : "duża"}</b>: ciężarek przyspiesza w ${a > 0 ? "dół" : "górę"}. Spoczynek jest tylko przy <i>F</i> = ${mc}<i>g</i>`;
      $("li1").innerHTML = stoi
        ? `Bloczek się nie obraca, więc momenty sił są równe: <i>R</i>${Fn} = <i>RF</i>. Stąd <b><i>F</i> = ${mc}<i>g</i> = ${liczba(Fg, 1)} N</b>`
        : `Momenty sił nie są równe: <i>R</i>${Fn} ${a > 0 ? "&gt;" : "&lt;"} <i>RF</i>, dlatego bloczek się rozkręca`;
      $("li2").innerHTML = "Lina jest zawsze styczna do bloczka, czyli prostopadła do promienia. Ramię siły <i>F</i> to <i>R</i> przy każdym kącie, więc kąt <b>nie ma znaczenia</b>";
      $("li3").innerHTML = "Masa bloczka też nie wpływa na równowagę: jego ciężar działa na oś i nie próbuje go obrócić";
    } else {
      const a = s.p * G;
      const F = fizyka.sila(s.mc, s.mw, a);
      const najw = fizyka.przyspieszenie(s.mc, s.mw, 0);
      const mozna = F > -1e-9;
      ruch = mozna ? { a, F: Math.max(0, F), Fn: fizyka.napiecie(s.mc, a) } : { a: najw, F: 0, Fn: fizyka.napiecie(s.mc, najw) };
      $("wp").textContent = liczba(s.p);
      const pol = s.p === 0.5;
      const p = pol ? "½" : liczba(s.p);
      $("li0").innerHTML = `Ciężarek: ${mc}<i>a</i> = ${mc}<i>g</i> − ${Fn}`;
      $("li1").innerHTML = `Bloczek: ½${mw}<i>R</i><sup>2</sup> · <i>a</i>/<i>R</i> = <i>R</i>${Fn} − <i>RF</i>, więc ½${mw}<i>a</i> = ${Fn} − <i>F</i>. Rozkręcenie bloczka wymaga, żeby ${Fn} było większe od <i>F</i>`;
      $("li2").innerHTML = `Po dodaniu równań: <i>F</i> = ${mc}<i>g</i> − ${mc}<i>a</i> − ½${mw}<i>a</i>. Dla <i>a</i> = ${p}<i>g</i>: <b><i>F</i> = ${pol ? `½<i>g</i>(${mc} − ½${mw})` : `<i>g</i>(${liczba(1 - s.p)}${mc} − ${liczba(s.p / 2, 3)}${mw})`}</b>`;
      $("li3").innerHTML = mozna
        ? `Tutaj <i>F</i> = <b>${liczba(Math.max(0, F), 1)} N</b>. Kąt <i>α</i> nie ma wpływu, bo ramię siły to zawsze <i>R</i>`
        : `Takie przyspieszenie jest <b>niemożliwe</b>: wzór daje <i>F</i> &lt; 0, a lina nie może pchać. Nawet przy puszczonej linie <i>a</i> = ${liczba(najw / G)}<i>g</i> i taki ruch pokazuje rysunek`;
    }
    for (const [id, w, barwa] of [["s1", Fg, KOLOR.Q], ["s2", ruch.Fn, KOLOR.T], ["s3", ruch.F, KOLOR.obr]]) slupek(element, id, [[w, barwa]], 75, `${liczba(w, 1)} N`);
  }
  const przesuniecie = () => ogranicz((ruch.a * t * t) / 2, -DROGA, DROGA) * PX; // w dół dodatnie
  function rysuj() {
    const y = przesuniecie();
    const kat = s.alfa * RAD;
    const [c, n] = [Math.cos(kat), Math.sin(kat)];
    const [tx, ty] = [CX + R * n, CY - R * c]; // punkt styczności liny z siłą F
    ustawTarcze($, "W", R, 0, -y / R + Math.PI / 2);
    $("ramiona").setAttribute("d", `M${CX} ${CY}H${CX - R}M${CX} ${CY}L${tx} ${ty}`);
    $("poziom").setAttribute("d", `M${tx} ${ty}h150`);
    $("luk").setAttribute("d", `M${tx + 40} ${ty}A40 40 0 0 1 ${tx + 40 * c} ${ty + 40 * n}`);
    ustawTekst($("opisA"), tx + 76, ty - 10);
    $("opisA").textContent = `α = ${s.alfa}°`;
    const L = LINA - y;
    const [kx, ky] = [tx + L * c, ty + L * n];
    const yc = YC + y;
    const bok = 28 + 4 * s.mc;
    $("lina").setAttribute("d", `M${CX - R} ${yc}V${CY}A${R} ${R} 0 0 1 ${tx} ${ty}L${kx} ${ky}`);
    for (const [a, w] of [["x", CX - R - bok / 2], ["y", yc], ["width", bok], ["height", bok]]) $("C").setAttribute(a, w);
    $("uchwyt").setAttribute("transform", `translate(${tx + UCHWYT * c} ${ty + UCHWYT * n})`);
    rysujWektor(element, "F", kx, ky, SILA * ruch.F * c, SILA * ruch.F * n);
    rysujWektor(element, "Fn", CX - R, yc, 0, -SILA * ruch.Fn, true);
    rysujWektor(element, "Fg", CX - R, yc + bok / 2, 0, SILA * s.mc * G);
  }
  chwytanie($("scena"), $("uchwyt"), (p) => ustaw("alfa", (Math.atan2(p.y - CY, p.x - CX) + Math.atan2(R, UCHWYT)) / RAD));
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt || !ruch.a) return;
    t += dt / ZWOLNIENIE;
    if (t > Math.sqrt((2 * DROGA) / Math.abs(ruch.a)) + 0.25) t = 0;
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
