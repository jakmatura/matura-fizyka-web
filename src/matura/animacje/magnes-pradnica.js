// Ramka prądnicy w jednorodnym polu (grudzień 2024, zadanie 6). Napięcie w V, opór w Ω, ``w`` to prędkość kątowa w π rad/s.
const fizyka = {
  amplituda: (Usk) => Math.SQRT2 * Usk,
  okres: (w) => 2 / w,
  // Kąt obrotu a liczony od położenia równoległego do linii pola: napięcie jest wtedy największe.
  chwilowe: (max, w, t, a0 = 0) => max * Math.cos(w * Math.PI * t + a0),
  skuteczne: (U1, w1, w2, pole = 1) => (U1 * pole * w2) / w1, // U = NBSω/√2
  // Zwrot prądu w boku AB: +1 od A do B. Siła na ładunek dodatni to v × B; bok AB ma pionową składową prędkości v·cos a.
  zwrot: (a, obrot, pole) => Math.sign(+(Math.cos(a) * obrot * pole).toFixed(9)),
};

function start(element, dane) {
  const { widok } = dane;
  const [kierunek, wykres] = [widok === "kierunek", widok === "wykres"];
  const WYS = kierunek ? 340 : 330;
  const TMAX = 0.04;
  const suwaki = kierunek ? { a: ["Obrót ramki od chwili 0", 0, 360, 5] }
    : wykres ? { U: ["Napięcie skuteczne", 10, 28, 1], R: ["Opór <i>R</i>", 10, 20, 1], a0: ["Kąt w chwili 0", 0, 180, 15] }
    : { w: ["Prędkość kątowa", 50, 140, 10], p: ["Indukcja pola", 80, 120, 5] };
  const nazwy = Object.keys(suwaki);
  const [O, GL, PR] = [[170, 214], [112, -112], 84]; // oś ramki z przodu, przesunięcie w głąb, połowa szerokości
  const [CX, CY, RB] = [122, 166, 78]; // widok z boku
  const g = kierunek ? null : wykresCzasu({ x: 318, y: 166, szer: 262, wys: 124, tmax: TMAX, kt: 0.01, mt: 2, mw: 0, ...(wykres ? { max: 4, kw: 1, opis: '<tspan font-style="italic">I</tspan>, A' } : { max: 60, kw: 20, opis: '<tspan font-style="italic">U</tspan>, V' }) });
  const LINIE = kierunek ? [[250, 20, 330], [165, 60, 380], [80, 100, 390]] : [60, 113, 166, 219, 272].map((y) => [y, 16, 228]);
  const [Um, Im, Us] = [`<i>U</i><sub>max</sub>`, `<i>I</i><sub>max</sub>`, `<i>U</i><sub>sk</sub>`];
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Ramka prądnicy obracająca się w polu magnetycznym">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path d="${LINIE.map(([y, a, b]) => `M${a} ${y}H${b}`).join("")}" stroke="#a3b1c2" stroke-width="2"/><path id="groty" fill="#a3b1c2"/>
      <text id="nB" x="${kierunek ? 400 : 242}" y="${kierunek ? 171 : 172}" font-style="italic">B</text>
      ${kierunek ? `<path d="M${O[0] - 90} ${O[1] + 90}L${O[0] + GL[0] + 36} ${O[1] + GL[1] - 36}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="7 5"/>
      <path id="ramka" fill="#5b7fb5" fill-opacity="0.12" stroke="#475569" stroke-width="5" stroke-linejoin="round"/><path id="wyprowadzenia" fill="none" stroke="#475569" stroke-width="4"/>
      <circle cx="${O[0] - 40}" cy="${O[1] + 40}" r="9" fill="#fff" stroke="#1d2733" stroke-width="3"/><circle cx="${O[0] - 74}" cy="${O[1] + 74}" r="13" fill="#fff" stroke="#1d2733" stroke-width="3"/>
      <text x="${O[0] - 64}" y="${O[1] + 44}" text-anchor="middle">Y</text><text x="${O[0] - 100}" y="${O[1] + 82}" text-anchor="middle">X</text>
      ${["A", "B", "C", "D"].map((n) => `<text id="n${n}w" text-anchor="middle">${n}</text>`).join("")}
      ${wektor("rv", SILY.v, "v")}${wektor("iAB", PRAD)}${wektor("iCD", PRAD)}
      <path d="M490 236H430V120H480M560 120H612V236H550" fill="none" stroke="#1d2733" stroke-width="2.5"/><rect x="480" y="105" width="80" height="30" fill="#f1f4f8" stroke="#1d2733" stroke-width="2.5"/><text x="520" y="96" text-anchor="middle" font-style="italic">R</text>
      <circle cx="497" cy="236" r="7" fill="#fff" stroke="#1d2733" stroke-width="2.5"/><circle cx="543" cy="236" r="7" fill="#fff" stroke="#1d2733" stroke-width="2.5"/>
      <text x="497" y="266" text-anchor="middle">X</text><text x="543" y="266" text-anchor="middle">Y</text>
      <text id="zX" x="494" y="220" text-anchor="middle" style="font-size:32px;font-weight:700"></text><text id="zY" x="546" y="220" text-anchor="middle" style="font-size:32px;font-weight:700"></text>${wektor("iR", PRAD)}`
      : `<circle cx="${CX}" cy="${CY}" r="${RB}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/><path id="ramka" stroke="#475569" stroke-width="6"/><circle cx="${CX}" cy="${CY}" r="7" fill="#fff" stroke="#1d2733" stroke-width="3"/>
      <text id="nAw" text-anchor="middle">A</text><text id="nDw" text-anchor="middle">D</text>${wektor("rv", SILY.v, "v")}${wektor("rp", SILY.w)}
      ${g.osie}<path id="tlo" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6 5"/><path id="krzywa" fill="none" stroke="${SILY.s}" stroke-width="3.5"/><circle id="punkt" r="8" fill="${SILY.s}" stroke="#fff" stroke-width="2"/>`}
    </svg></div>
    ${kierunek ? '<button id="chwila">Chwila 0</button><button id="ruszaj">Obracaj</button><button id="obrot">Odwróć obrót</button><button id="pole">Odwróć pole</button>' : ""}
    ${legendaBarw(kierunek ? [[PRAD, "prąd"], [SILY.v, "prędkość boku <i>AB</i>"]] : [[SILY.v, "prędkość boku <i>AB</i>"], [SILY.w, "jej część prostopadła do pola"], [SILY.s, wykres ? "natężenie prądu" : "napięcie"], ...(wykres ? [] : [["#94a3b8", "przed zmianą"]])])}
    <p class="podpis">${kierunek ? "Długość pomarańczowych strzałek pokazuje natężenie prądu. Pierścienie X i Y łączą obracającą się ramkę z obwodem po prawej. Obrót jest bardzo zwolniony." : wykres ? "Widok od strony boku <i>AD</i>, jak na rysunku 3. Kąt w chwili 0 to kąt między ramką a liniami pola: w zadaniu 0°. Obrót jest zwolniony 200 razy." : "Widok od strony boku <i>AD</i>, jak na rysunku 3. Indukcja 100% to pole z zadania. Obrót jest zwolniony 200 razy."}</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${!kierunek && !wykres ? slupki([["s1", `${Us} przedtem`], ["s2", `${Us} teraz`]]) : ""}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, t, a, obrot, zwrotPola, stan;
  const pauza = (stoi) => { if (stan.stoi !== stoi) $("stop").click(); };
  const W = () => (kierunek || wykres ? dane.w : s.w);
  const max = () => (wykres ? fizyka.amplituda(s.U) / s.R : fizyka.amplituda(fizyka.skuteczne(dane.U, dane.w, s.w, s.p / 100)));
  function odnow() {
    opisz();
    sklejMagnes(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    if (nazwa === "a") { a = s.a * RAD; pauza(true); }
    if (nazwa === "w") t = 0;
    odnow();
  }
  function wroc() {
    s = { a: 0, U: dane.U, R: dane.R, a0: 0, w: dane.w2, p: 100 };
    [t, a, obrot, zwrotPola] = [0, 0, 1, 1];
    pauza(kierunek);
    odnow();
  }
  function opisz() {
    $("groty").setAttribute("d", LINIE.map(([y, x1, x2]) => (zwrotPola > 0 ? `M${x2 - 4} ${y - 7}l14 7l-14 7Z` : `M${x1 + 4} ${y - 7}l-14 7l14 7Z`)).join(""));
    if (kierunek) {
      $("li1").innerHTML = `W chwili 0 bok <i>AB</i> jedzie w górę, a pole jest zwrócone w prawo. Siła Lorentza popycha ładunki dodatnie w głąb rysunku, więc prąd płynie <b>od <i>A</i> do <i>B</i></b>`;
      $("li2").innerHTML = `W prądnicy prąd płynie dalej przez <i>C</i> i <i>D</i> do pierścienia X. Stamtąd wypływa do opornika i wraca przez Y`;
      $("li3").innerHTML = `Zacisk, z którego prąd wypływa do obwodu zewnętrznego, jest dodatni. W chwili 0: <b>X to plus, Y to minus</b>`;
      return;
    }
    for (const n of nazwy) $(n).value = s[n];
    const a0 = wykres ? s.a0 * RAD : 0;
    $("krzywa").setAttribute("d", g.krzywa((c) => fizyka.chwilowe(max(), W(), c, a0)));
    if (wykres) {
      const U = fizyka.amplituda(s.U);
      $("wU").textContent = `${s.U} V`;
      $("wR").textContent = `${s.R} Ω`;
      $("wa0").textContent = `${s.a0}°`;
      $("li1").innerHTML = `${Um} = √2 · ${Us} = √2 · ${s.U} V ≈ ${liczba(U, 1)} V, więc ${Im} = ${Um}/<i>R</i> ≈ ${liczba(U, 1)} V / ${s.R} Ω ≈ <b>${liczba(U / s.R, 1)} A</b>`;
      $("li2").innerHTML = `<i>T</i> = 2π/<i>ω</i> = 2π/(100π rad/s) = <b>0,02 s</b>. W czasie 0,04 s mieszczą się dwa okresy`;
      $("li3").innerHTML = s.a0 === 0 ? `W chwili 0 ramka jest równoległa do linii pola, a bok <i>AB</i> porusza się prostopadle do nich. Napięcie jest największe: <b><i>I</i>(0) = ${Im}</b>` : `Gdyby w chwili 0 ramka była ustawiona pod kątem ${s.a0}°, wykres zaczynałby się od ${liczba(fizyka.chwilowe(max(), 1, 0, a0), 1)} A. Kształt, amplituda i okres zostają takie same`;
      return;
    }
    const U2 = fizyka.skuteczne(dane.U, dane.w, s.w, s.p / 100);
    $("tlo").setAttribute("d", g.krzywa((c) => fizyka.chwilowe(fizyka.amplituda(dane.U), dane.w, c)));
    $("ww").textContent = `${s.w}π rad/s`;
    $("wp").textContent = `${s.p}%`;
    slupek(element, "s1", [[dane.U, "#94a3b8"]], 42, `${liczba(dane.U, 1)} V`);
    slupek(element, "s2", [[U2, SILY.s]], 42, `${liczba(U2, 1)} V`);
    $("li1").innerHTML = `Ze wzorów na egzamin: ${Um} = <i>NBSω</i>. Napięcie skuteczne jest √2 razy mniejsze, więc też jest proporcjonalne do <i>ω</i>`;
    $("li2").innerHTML = s.p === 100 ? `Liczba zwojów, pole i powierzchnia się nie zmieniają, więc napięcia mają się do siebie jak prędkości kątowe: ${s.w}π/${dane.w}π = ${krotko(s.w / dane.w)}` : `Zmieniły się prędkość kątowa (× ${krotko(s.w / dane.w)}) i pole (× ${krotko(s.p / 100)}). W zadaniu pole się nie zmienia`;
    $("li3").innerHTML = `${Us} = ${krotko(s.w / dane.w)}${s.p === 100 ? "" : ` · ${krotko(s.p / 100)}`} · ${dane.U} V = <b>${liczba(U2, 1)} V</b>. Szybszy obrót to także krótszy okres na wykresie`;
  }
  function rysuj() {
    if (!kierunek) {
      a = W() * Math.PI * t + (wykres ? s.a0 * RAD : 0);
      const [c, z] = [Math.cos(a), Math.sin(a)];
      const [xa, ya] = [CX - RB * c, CY - RB * z];
      $("ramka").setAttribute("d", `M${xa} ${ya}L${2 * CX - xa} ${2 * CY - ya}`);
      ustawTekst($("nAw"), CX - (RB + 18) * c, CY - (RB + 18) * z + 6);
      ustawTekst($("nDw"), CX + (RB + 18) * c, CY + (RB + 18) * z + 6);
      const dl = (46 * W()) / 100;
      rysujWektor(element, "rv", xa, ya, dl * z, -dl * c);
      rysujWektor(element, "rp", xa, ya, 0, -dl * c);
      const y = fizyka.chwilowe(max(), 1, 0, a);
      $("punkt").setAttribute("cx", g.X(t));
      $("punkt").setAttribute("cy", g.Y(y));
      $("li0").innerHTML = `Chwila ${liczba(t, 3)}\u00a0s: ${wykres ? "<i>I</i>" : "<i>U</i>"} = <b>${liczba(Math.abs(y) < 0.05 ? 0 : y, 1)}\u00a0${wykres ? "A" : "V"}</b>. ${Math.abs(c) > 0.95 ? "Ramka jest prawie równoległa do pola, a bok <i>AB</i> przecina linie pola najszybciej" : Math.abs(c) < 0.25 ? "Ramka jest prawie prostopadła do pola, a bok <i>AB</i> ślizga się wzdłuż linii pola" : "Liczy się tylko część prędkości prostopadła do pola"}`;
      return;
    }
    const [c, z] = [Math.cos(a), Math.sin(a)];
    const [dx, dy] = [PR * c, PR * z];
    const A = [O[0] - dx, O[1] - dy];
    const D = [O[0] + dx, O[1] + dy];
    const B = [A[0] + GL[0], A[1] + GL[1]];
    const C = [D[0] + GL[0], D[1] + GL[1]];
    const blisko = (k) => `${O[0] + 0.12 * k * dx} ${O[1] + 0.12 * k * dy}`;
    $("ramka").setAttribute("d", `M${blisko(-1)}L${A}L${B}L${C}L${D}L${blisko(1)}`);
    $("wyprowadzenia").setAttribute("d", `M${blisko(-1)}L${O[0] - 34} ${O[1] + 34}M${blisko(1)}L${O[0] - 65} ${O[1] + 65}`);
    for (const [n, [x, y], k] of [["A", A, -1], ["B", B, -1], ["C", C, 1], ["D", D, 1]]) ustawTekst($(`n${n}w`), x + k * 17 * c, y + k * 17 * z + 6);
    rysujWektor(element, "rv", A[0] + GL[0] / 2, A[1] + GL[1] / 2, 48 * obrot * z, -48 * obrot * c);
    const zw = fizyka.zwrot(a, obrot, zwrotPola);
    const dl = zw ? zw * (0.25 + 0.5 * Math.abs(c)) : 0;
    for (const [id, [x, y], k] of [["iAB", A, 1], ["iCD", D, -1]]) rysujWektor(element, id, x + GL[0] * (0.5 - (k * dl) / 2) + 8 * k, y + GL[1] * (0.5 - (k * dl) / 2) + 8 * k, k * dl * GL[0], k * dl * GL[1]);
    rysujWektor(element, "iR", 520 - 40 * dl, 120, 80 * dl, 0);
    $("zX").textContent = zw > 0 ? "+" : zw < 0 ? "−" : "";
    $("zY").textContent = zw > 0 ? "−" : zw < 0 ? "+" : "";
    for (const [id, k] of [["zX", 1], ["zY", -1]]) $(id).style.fill = zw * k > 0 ? SILY.s : SILY.v;
    const stopnie = ((Math.round(a / RAD) % 360) + 360) % 360;
    $("a").value = stopnie;
    $("wa").textContent = `${stopnie}°`;
    $("ruszaj").setAttribute("aria-pressed", !stan.stoi);
    $("chwila").setAttribute("aria-pressed", stan.stoi && stopnie === 0);
    $("obrot").setAttribute("aria-pressed", obrot < 0);
    $("pole").setAttribute("aria-pressed", zwrotPola < 0);
    $("li0").innerHTML = zw ? `Teraz prąd w boku <i>AB</i> płynie <b>od <i>${zw > 0 ? "A</i> do <i>B" : "B</i> do <i>A"}</i></b>, a plus jest na zacisku <b>${zw > 0 ? "X" : "Y"}</b>` : "Bok <i>AB</i> porusza się wzdłuż linii pola, więc <b>prąd nie płynie</b>";
  }
  if (kierunek) {
    $("chwila").addEventListener("click", () => ustaw("a", 0));
    $("ruszaj").addEventListener("click", () => pauza(false));
    $("obrot").addEventListener("click", () => { obrot = -obrot; odnow(); });
    $("pole").addEventListener("click", () => { zwrotPola = -zwrotPola; odnow(); });
  }
  stan = sterowanie(element, nazwy, ustaw, wroc);
  $("stop").addEventListener("click", () => s && rysuj());
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    if (kierunek) a += obrot * dt;
    else t = (t + dt / 200) % caleOkresy(fizyka.okres(W()), TMAX);
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
