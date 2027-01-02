// Wyznaczanie siły elektromotorycznej i oporu wewnętrznego baterii (czerwiec 2024, zadanie 9). I w A, U w V.
const fizyka = {
  // Prosta najmniejszych kwadratów: [wyraz wolny, nachylenie].
  dopasowanie(I, U) {
    const sr = (t) => t.reduce((a, b) => a + b) / t.length;
    const [i, u] = [sr(I), sr(U)];
    const a = I.reduce((s, x, k) => s + (x - i) * (U[k] - u), 0) / I.reduce((s, x) => s + (x - i) ** 2, 0);
    return [u - a * i, a];
  },
  // Które odcinki niepewności przecina prosta U = b + aI.
  przecina: (b, a, I, U, dU) => I.map((x, k) => Math.abs(b + a * x - U[k]) <= dU + 1e-9),
  // Opór wewnętrzny i siła elektromotoryczna z dwóch punktów wykresu.
  bateria(I1, U1, I2, U2) {
    const r = (U1 - U2) / (I2 - I1);
    return [r, U1 + I1 * r];
  },
  prad: (E, r, R) => E / (R + r),
};

function start(element, dane) {
  const prosta = dane.widok === "prosta";
  const { I, U, dU } = dane;
  const [XL, XP] = [0.5, 11.5]; // końce rysowanej prostej
  const suwaki = prosta ? { l: ["Lewy koniec prostej", 8, 9.6, 0.05], p: ["Prawy koniec prostej", 5, 6.6, 0.05] }
    : { R: ["Opór opornika", 0.6, 4, 0.1], U1: [`Napięcie ${dol("U", "1")}`, 7, 8, 0.1], U2: [`Napięcie ${dol("U", "2")}`, 5, 6.5, 0.1] };
  const nazwy = Object.keys(suwaki);
  const WYS = 560;
  // W zadaniu 9.1 oś napięcia zaczyna się od 5 V, tak jak w arkuszu.
  const [Y0, Y1] = prosta ? [5, 9.6] : [0, 11.5];
  const [GX, GY, GW, GH] = [64, 508, 520, 280];
  const X = (i) => GX + (i / 12.4) * GW;
  const Y = (u) => GY - ((u - Y0) / (Y1 - Y0)) * GH;
  const podzialka = prosta ? [5, 6, 7, 8, 9] : [0, 2, 4, 6, 8, 10];
  const [XO, GO, DO, SR] = [320, 84, 152, 30]; // obwód: opornik, górny i dolny przewód, woltomierz
  const trasa = [[306, DO], [110, DO], [110, GO], [530, GO], [530, DO], [326, DO]];
  const sem = '<tspan class="sem">ℰ</tspan>';
  const SEM = '<span class="sem">ℰ</span>';
  const r = dol("r", "w");
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Obwód z baterią i wykres napięcia od natężenia prądu">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path d="${przewod(trasa)}M240 ${GO}V${SR}H400V${GO}" fill="none" stroke="#1d2733" stroke-width="2.5"/>
      <path d="M306 ${DO - 24}v48" stroke="#1d2733" stroke-width="3"/><path d="M322 ${DO - 12}v24" stroke="#1d2733" stroke-width="8"/>
      <g id="kropki" fill="${PRAD}"></g><circle cx="240" cy="${GO}" r="5" fill="#1d2733"/><circle cx="400" cy="${GO}" r="5" fill="#1d2733"/>
      ${opornikObwodu("opornik", XO, GO)}<text id="nR" x="${XO}" y="${GO + 7}" text-anchor="middle" font-style="italic"></text>
      ${miernik(170, GO, "A")}${miernik(XO, SR, "V")}
      <text id="nI" x="170" y="${GO - 30}" text-anchor="middle"></text><text id="nU" x="414" y="${SR + 6}"></text><text x="340" y="${DO + 30}"><tspan font-style="italic">${sem}</tspan>, ${ind("r", "w")}</text>
      <path d="${[2, 4, 6, 8, 10, 12].map((i) => `M${X(i)} ${GY}V${GY - GH}`).join("")}${podzialka.map((u) => `M${GX} ${Y(u)}h${GW}`).join("")}" stroke="#d5dbe2"/>
      <path d="M${GX} ${GY}V${GY - GH - 12}M${GX} ${GY}H${GX + GW + 12}" stroke="#1d2733" stroke-width="2.5"/>
      ${[0, 2, 4, 6, 8, 10, 12].map((i) => `<text x="${X(i)}" y="${GY + 24}" text-anchor="middle">${i}</text>`).join("")}${podzialka.map((u) => `<text x="${GX - 10}" y="${Y(u) + 6}" text-anchor="end">${u}</text>`).join("")}
      <text x="${GX - 12}" y="${GY - GH - 20}"><tspan font-style="italic">U</tspan>, V</text><text x="632" y="${GY + 46}" text-anchor="end"><tspan font-style="italic">I</tspan>, A</text>
      <path id="prosta" stroke="${SILY.w}" stroke-width="3.5"/>
      ${prosta ? `${I.map((i, k) => `<path id="b${k}" d="M${X(i)} ${Y(U[k] - dU)}V${Y(U[k] + dU)}M${X(i) - 7} ${Y(U[k] - dU)}h14M${X(i) - 7} ${Y(U[k] + dU)}h14" stroke-width="3"/><circle id="p${k}" cx="${X(i)}" cy="${Y(U[k])}" fill="#1d2733"/>`).join("")}${uchwyt("lewy", SILY.w)}${uchwyt("prawy", SILY.w)}`
      : `<path id="odczyt" fill="none" stroke="${SILY.s}" stroke-width="2.5" stroke-dasharray="6 5"/><path id="spadek" stroke="${SILY.g}" stroke-width="5"/>
      <circle id="sem0" r="8" fill="${SILY.w}" stroke="#fff" stroke-width="2"/><text id="nE" font-style="italic">${sem}</text>
      <circle id="P1" r="7" fill="#1d2733"/><text id="nP1" font-style="italic">${ind("P", "1")}</text><circle id="P2" r="7" fill="#1d2733"/><text id="nP2" font-style="italic">${ind("P", "2")}</text><circle id="stan" r="8" fill="${SILY.s}" stroke="#fff" stroke-width="2"/>`}
    </svg></div>
    ${prosta ? '<button id="najlepsza">Najlepsze dopasowanie</button>' : ""}
    ${legendaBarw(prosta ? [["#1d2733", "odcinek przecięty przez prostą"], [SILY.s, "odcinek ominięty"], [SILY.w, "prosta"]] : [[SILY.s, "stan obwodu"], [SILY.g, `spadek napięcia <i>I</i>${r}`], [SILY.w, "wykres <i>U</i>(<i>I</i>)"]])}
    <p class="podpis">${prosta ? `Obwód pokazuje po kolei pięć pomiarów z tabeli. Przeciągnij końce prostej albo użyj suwaków. Pionowe odcinki to niepewność ±${liczba(dU, 1)}\u00a0V. Oś napięcia zaczyna się od 5\u00a0V, tak jak w arkuszu.` : `Suwak <i>R</i> zmienia opornik w obwodzie. Suwaki ${dol("U", "1")} i ${dol("U", "2")} przesuwają punkty z wykresu ucznia, czyli zmieniają baterię. Wartość <i>R</i> na początku dobraliśmy sami: daje punkt ${dol("P", "1")}.`}</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${prosta ? "" : slupki([["s1", `SEM ${SEM}`], ["s2", `<i>U</i> + <i>I</i>${r}`]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, t = 0, faza = 0;
  const ab = () => [s.l - (XL * (s.p - s.l)) / (XP - XL), (s.p - s.l) / (XP - XL)];
  const bateria = () => fizyka.bateria(dane.I1, s.U1, dane.I2, s.U2);
  const prad = () => { const [rw, E] = bateria(); return fizyka.prad(E, rw, s.R); };
  const pomiar = () => Math.floor(t / 2.5) % I.length;
  function odnow() {
    opisz();
    sklejMagnes(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    odnow();
  }
  function najlepsza() {
    const [b, a] = fizyka.dopasowanie(I, U);
    Object.assign(s, { l: naZakres(suwaki.l, b + a * XL), p: naZakres(suwaki.p, b + a * XP) });
  }
  function wroc() {
    s = { R: dane.R, U1: dane.U1, U2: dane.U2 };
    if (prosta) najlepsza();
    t = 0;
    odnow();
  }
  const punkt = (id, i, u) => { $(id).setAttribute("cx", X(i)); $(id).setAttribute("cy", Y(u)); };
  const napis = (id, x, y) => { $(id).setAttribute("x", x); $(id).setAttribute("y", y); };
  function opisz() {
    for (const n of nazwy) $(n).value = s[n];
    if (prosta) {
      const [b, a] = ab();
      const tak = fizyka.przecina(b, a, I, U, dU);
      const ile = tak.filter(Boolean).length;
      $("wl").textContent = `${liczba(s.l)} V`;
      $("wp").textContent = `${liczba(s.p)} V`;
      $("prosta").setAttribute("d", `M${X(XL)} ${Y(s.l)}L${X(XP)} ${Y(s.p)}`);
      $("lewy").setAttribute("transform", `translate(${X(XL)} ${Y(s.l)})`);
      $("prawy").setAttribute("transform", `translate(${X(XP)} ${Y(s.p)})`);
      tak.forEach((x, k) => $("b" + k).setAttribute("stroke", x ? "#1d2733" : SILY.s));
      const [b0, a0] = fizyka.dopasowanie(I, U);
      $("najlepsza").setAttribute("aria-pressed", Math.abs(b0 + a0 * XL - s.l) < 0.026 && Math.abs(b0 + a0 * XP - s.p) < 0.026);
      const nad = I.filter((i, k) => U[k] > b + a * i + 1e-9).length;
      $("li1").innerHTML = `Prosta przecina <b>${ile} z 5</b> odcinków niepewności. ${ile === 5 ? "To dobra odpowiedź: kryterium wymaga przecięcia wszystkich pięciu" : "W dobrej odpowiedzi musi przeciąć wszystkie pięć"}`;
      $("li2").innerHTML = `Nad prostą: ${nad}, pod prostą: ${5 - nad}. Najlepiej dopasowana prosta przechodzi między punktami. <b>Nie musi</b> trafiać w żaden z nich`;
      $("li3").innerHTML = `Nie łączymy punktów łamaną i nie prowadzimy prostej na siłę przez pierwszy i ostatni punkt`;
      return;
    }
    const [rw, E] = bateria();
    const i = prad();
    const u = i * s.R;
    $("wR").textContent = `${liczba(s.R, 1)} Ω`;
    $("wU1").textContent = `${liczba(s.U1, 1)} V`;
    $("wU2").textContent = `${liczba(s.U2, 1)} V`;
    $("nR").textContent = `${liczba(s.R, 1)} Ω`;
    $("prosta").setAttribute("d", `M${X(0)} ${Y(E)}L${X(12)} ${Y(E - 12 * rw)}`);
    punkt("sem0", 0, E);
    napis("nE", X(0) + 14, Y(E) - 8);
    punkt("P1", dane.I1, s.U1);
    napis("nP1", X(dane.I1) + 8, Y(s.U1) - 14);
    punkt("P2", dane.I2, s.U2);
    napis("nP2", X(dane.I2) + 8, Y(s.U2) - 14);
    punkt("stan", i, u);
    $("odczyt").setAttribute("d", `M${X(0)} ${Y(u)}H${X(i)}V${Y(0)}`);
    $("spadek").setAttribute("d", `M${X(i)} ${Y(u) - 8}V${Math.min(Y(u) - 8, Y(E))}`);
    slupek(element, "s1", [[E, SILY.w]], 11.5, `${liczba(E, 1)} V`);
    slupek(element, "s2", [[u, SILY.s], [i * rw, SILY.g]], 11.5, `${liczba(u, 1)} + ${liczba(i * rw, 1)} V`);
    $("li0").innerHTML = `Teraz <i>I</i> = ${SEM}/(<i>R</i> + ${r}) = <b>${liczba(i, 1)} A</b>, <i>U</i> = <i>IR</i> = <b>${liczba(u, 1)} V</b>. Im większy prąd, tym więcej napięcia zostaje w baterii`;
    $("li1").innerHTML = `Z II prawa Kirchhoffa ${SEM} = <i>I</i>${r} + <i>U</i>, więc <i>U</i> = ${SEM} − ${r}<i>I</i>. To prosta: ${SEM} odczytujemy dla <i>I</i> = 0, a ${r} to jej nachylenie`;
    $("li2").innerHTML = `${r} = (${dol("U", "1")} − ${dol("U", "2")})/(${dol("I", "2")} − ${dol("I", "1")}) = (${liczba(s.U1, 1)} − ${liczba(s.U2, 1)}) V/(10,0 − 5,0) A = <b>${krotko(rw)} Ω</b>`;
    $("li3").innerHTML = `${SEM} = ${dol("U", "1")} + ${dol("I", "1")}${r} = ${liczba(s.U1, 1)} V + 5,0 A · ${krotko(rw)} Ω = <b>${liczba(E, 1)} V</b>`;
  }
  function rysuj() {
    $("kropki").innerHTML = kropkiNaTrasie(trasa, faza);
    if (!prosta) {
      const i = prad();
      $("nI").textContent = `${liczba(i, 1)} A`;
      $("nU").textContent = `${liczba(i * s.R, 1)} V`;
      return;
    }
    const k = pomiar();
    $("nR").innerHTML = ind("R", k + 1);
    $("nI").textContent = `${liczba(I[k], 1)} A`;
    $("nU").textContent = `${liczba(U[k], 1)} V`;
    I.forEach((_, j) => $("p" + j).setAttribute("r", j === k ? 9 : 5));
    $("li0").innerHTML = `Pomiar ${k + 1}: <i>I</i> = <b>${liczba(I[k], 1)}\u00a0A</b>, <i>U</i> = <b>${liczba(U[k], 1)}\u00a0V</b>, więc odcinek niepewności sięga od ${liczba(U[k] - dU, 1)}\u00a0V do ${liczba(U[k] + dU, 1)}\u00a0V`;
  }
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  if (prosta) {
    $("najlepsza").addEventListener("click", () => { najlepsza(); odnow(); });
    for (const [id, n] of [["lewy", "l"], ["prawy", "p"]]) chwytanie($("scena"), $(id), (q) => ustaw(n, Y0 + ((GY - q.y) / GH) * (Y1 - Y0)));
  }
  petla((dt) => {
    if (stan.stoi || !dt) return;
    t += dt;
    faza += 9 * (prosta ? I[pomiar()] : prad()) * dt;
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
