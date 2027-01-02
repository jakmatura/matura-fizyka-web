// Pole długiego prostego przewodnika z prądem (maj 2025, zadanie 8). Indukcja w kratkach z rysunku, odległość w r1.
const fizyka = {
  indukcja: (B1, r) => B1 / r, // B = μ0·I/(2πr)
  // Zwrot pola w punkcie (x, y) układu z osią y w górę; strona = −1, gdy prąd płynie za płaszczyznę.
  kierunek: (x, y, strona) => [(-strona * y) / Math.hypot(x, y), (strona * x) / Math.hypot(x, y)],
};

function start(element, dane) {
  const [CX, CY, R1, K, WYS] = [256, 244, 56, 20, 488]; // środek, promień r1 i bok kratki w pikselach
  const suwaki = { I: ["Natężenie prądu", 2, 10, 1], r: ["Odległość punktu <i>P</i><sub>2</sub>", 1.5, 4, 0.1] };
  const nazwy = Object.keys(suwaki);
  const [P1, P2, B1, B2, r1, r2] = [dol("P", "1"), dol("P", "2"), dol("B", "1"), dol("B", "2"), dol("r", "1"), dol("r", "2")];
  const kratki = (x, y, n, pion) => Array.from({ length: n + 1 }, (_, i) => (pion ? `M${x - K} ${y + i * K}h${2 * K}` : `M${x + i * K} ${y - K}v${2 * K}`)).join("") + [-K, 0, K].map((p) => (pion ? `M${x + p} ${y}v${n * K}` : `M${x} ${y + p}h${n * K}`)).join("");
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Linie pola magnetycznego wokół przewodnika z prądem">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path d="${kratki(CX - 10 * K, CY + R1, 20, false)}" stroke="#c3ccd6" stroke-width="1.5"/><path id="kratka2" stroke="#c3ccd6" stroke-width="1.5"/>
      <circle cx="${CX}" cy="${CY}" r="${R1}" fill="none" stroke="#7a6a9c" stroke-width="2.5"/><circle id="linia2" cx="${CX}" cy="${CY}" fill="none" stroke="#7a6a9c" stroke-width="2.5"/>
      <g id="groty" fill="#7a6a9c"></g>
      <circle cx="${CX}" cy="${CY}" r="17" fill="#fff" stroke="#1d2733" stroke-width="3"/><path id="krzyz" d="M${CX - 11} ${CY - 11}l22 22M${CX + 11} ${CY - 11}l-22 22" stroke="#1d2733" stroke-width="3"/><circle id="kropka" cx="${CX}" cy="${CY}" r="6" fill="#1d2733"/>
      ${wektor("rB1", SILY.v, ind("B", "1"))}${wektor("rB2", SILY.s, ind("B", "2"))}
      <circle cx="${CX}" cy="${CY + R1}" r="5" fill="#1d2733"/><text x="${CX + 22}" y="${CY + R1 + 22}" text-anchor="middle" font-style="italic">${ind("P", "1")}</text>
      ${uchwyt("punkt2")}<text id="nP2" text-anchor="middle" font-style="italic">${ind("P", "2")}</text>
    </svg></div>
    <button id="za">Prąd za płaszczyznę</button><button id="przed">Prąd przed płaszczyznę</button>
    ${legendaBarw([[SILY.v, `indukcja ${B1}`], [SILY.s, `indukcja ${B2}`], ["#7a6a9c", "linie pola"]])}
    <p class="podpis">Jedna kratka to jedna umowna jednostka indukcji. Natężenie prądu dobraliśmy tak, żeby liczba na suwaku była równa długości wektora ${B1} w kratkach. Punkt ${P2} możesz też przeciągnąć. Groty krążą tylko po to, żeby pokazać zwrot linii pola.</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${slupki([["s1", B1], ["s2", B2]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, strona, faza;
  const ile = (x) => { const n = krotko(x); return `${n} ${n.includes(",") ? "kratki" : x === 1 ? "kratka" : [2, 3, 4].includes(x) ? "kratki" : "kratek"}`; };
  function odnow() {
    opisz();
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    odnow();
  }
  function wroc() {
    s = { I: dane.B1, r: dane.r };
    [strona, faza] = [-1, 0];
    odnow();
  }
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    const b = fizyka.indukcja(s.I, s.r);
    const razy = `${krotko(s.r)} ${Number.isInteger(s.r) ? "razy" : "raza"}`;
    $("wI").textContent = s.I;
    $("wr").innerHTML = `${krotko(s.r)} ${r1}`;
    $("za").setAttribute("aria-pressed", strona < 0);
    $("przed").setAttribute("aria-pressed", strona > 0);
    $("krzyz").setAttribute("visibility", strona < 0 ? "visible" : "hidden");
    $("kropka").setAttribute("visibility", strona > 0 ? "visible" : "hidden");
    const x2 = CX + R1 * s.r;
    $("linia2").setAttribute("r", R1 * s.r);
    $("kratka2").setAttribute("d", kratki(x2, CY - 8 * K, 16, true));
    $("punkt2").setAttribute("transform", `translate(${x2} ${CY})`);
    ustawTekst($("nP2"), x2 + 34, CY + 6);
    const [k1, k2] = [fizyka.kierunek(0, -1, strona), fizyka.kierunek(1, 0, strona)];
    rysujWektor(element, "rB1", CX, CY + R1, K * s.I * k1[0], -K * s.I * k1[1], true);
    rysujWektor(element, "rB2", x2, CY, K * b * k2[0], -K * b * k2[1]);
    $("nrB1").setAttribute("x", CX + k1[0] * Math.max(K * s.I - 16, 52));
    $("nrB1").setAttribute("y", CY + R1 + 38);
    $("nrB1").setAttribute("visibility", "visible");
    ustawTekst($("nrB2"), x2 - 26, CY - K * b * k2[1] * 0.6 + 6 - k2[1] * 12);
    slupek(element, "s1", [[s.I, SILY.v]], 10, ile(s.I));
    slupek(element, "s2", [[b, SILY.s]], 10, ile(b));
    $("li0").innerHTML = `Prąd płynie <b>${strona < 0 ? "za" : "przed"} płaszczyznę</b>, więc linie pola są zwrócone <b>${strona < 0 ? "zgodnie" : "przeciwnie"}</b> ${strona < 0 ? "z ruchem" : "do ruchu"} wskazówek zegara. To reguła prawej dłoni: kciuk pokazuje prąd, a zgięte palce zwrot pola`;
    $("li1").innerHTML = `Na rysunku w zadaniu linie pola biegną zgodnie z ruchem wskazówek zegara, więc prąd płynie <b>za płaszczyznę</b>: wpisujemy symbol ⊗`;
    $("li2").innerHTML = `Wektor indukcji jest styczny do linii pola. W punkcie ${P2} jest pionowy i zwrócony w <b>${strona < 0 ? "dół" : "górę"}</b>`;
    $("li3").innerHTML = `<i>B</i> = <i>μ</i><sub>0</sub><i>I</i>/(2π<i>r</i>): ${razy} dalej to ${razy} słabsze pole. ${B2} = ${ile(s.I).replace(/ .*/, "")}/${krotko(s.r)} ${Math.abs(b * 100 - Math.round(b * 100)) < 1e-6 ? "=" : "≈"} <b>${ile(b)}</b>`;
  }
  function rysuj() {
    // Na każdej linii cztery groty krążą z prędkością malejącą z odległością.
    $("groty").innerHTML = [1, s.r].flatMap((r) => [0, 1, 2, 3].map((i) => {
      const q = Math.PI / 2 + (i * Math.PI) / 2 + (strona * faza) / r;
      const [x, y] = [CX + R1 * r * Math.cos(q), CY - R1 * r * Math.sin(q)];
      return `<path d="M-9 -8L9 0L-9 8Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((-q - (strona * Math.PI) / 2) / RAD).toFixed(1)})"/>`;
    })).join("");
  }
  for (const [id, z] of [["za", -1], ["przed", 1]]) $(id).addEventListener("click", () => { strona = z; odnow(); });
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  chwytanie($("scena"), $("punkt2"), (q) => ustaw("r", (q.x - CX) / R1));
  petla((dt) => {
    if (stan.stoi || !dt) return;
    faza += 0.08 * s.I * dt;
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
