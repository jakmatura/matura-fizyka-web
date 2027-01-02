// Dwa polaryzatory liniowe (maj 2025, zadanie 9). Amplituda E1 = 1, natężenie światła niespolaryzowanego I = 1.
const fizyka = {
  amplituda: (alfa) => Math.cos(alfa), // rzut E1 na oś drugiego polaryzatora
  natezenia: (alfa) => [1, 0.5, 0.5 * Math.cos(alfa) ** 2],
};

function start(element, dane) {
  const wektorE = dane.widok === "wektor";
  const [OX, OY, L] = [384, 336, 196]; // początek wektorów i długość E1
  const [P1, P2] = [[112, 120], [226, 166]];
  const suwaki = { alfa: ["Kąt <i>α</i> między osiami", 0, 90, 1] };
  const [E1, E2, I1, I2] = [dol("E", "1"), dol("E", "2"), dol("I", "1"), dol("I", "2")];
  const tarczaP = ([x, y], n) => `<ellipse cx="${x - 6}" cy="${y}" rx="34" ry="64" fill="#1d2733"/><ellipse cx="${x}" cy="${y}" rx="34" ry="64" fill="#cbd2db" stroke="#1d2733" stroke-width="2"/><text x="${x}" y="${y - 74}" text-anchor="middle" font-style="italic">${ind("P", n)}</text>`;
  const $ = rama(element, {
    wys: 380,
    opis: "Światło przechodzące przez dwa polaryzatory",
    svg: `<path id="wiazka3" stroke="${SILY.v}"/>${tarczaP(P2, "2")}<path id="os2m" stroke="#1d2733" stroke-width="3.5"/><path id="wiazka2" stroke="${SILY.v}"/>${tarczaP(P1, "1")}<path d="M${P1[0]} ${P1[1] - 62}v124" stroke="#1d2733" stroke-width="3.5"/><path id="wiazka1" stroke="${SILY.v}"/>
      <path d="${Array.from({ length: 6 }, (_, i) => { const q = (i * Math.PI) / 6; return `M${krok2(36, 89, q, 26).map(przytnij)}L${krok2(36, 89, q, -26).map(przytnij)}`; }).join("")}" stroke="${SILY.g}" stroke-width="2.5"/>
      <path id="drg1" stroke="${SILY.g}" stroke-width="4"/><path id="drg2" stroke="${SILY.s}" stroke-width="4"/><circle id="plamka" cx="330" cy="208" r="13" stroke="#94a3b8"/>
      <path d="M${OX} ${OY + 22}V52" stroke="#64748b" stroke-width="2.5"/><path id="osO2" stroke="#64748b" stroke-width="2.5"/><text x="${OX + 20}" y="62" font-style="italic" text-anchor="middle">${ind("O", "1")}</text><text id="nO2" text-anchor="middle" font-style="italic">${ind("O", "2")}</text>
      <path id="rzut" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/><path id="lukA" fill="none" stroke="#1d2733" stroke-width="2"/><text id="nalfa" text-anchor="middle" font-style="italic">α</text>
      ${wektor("rE1", SILY.g)}<text x="${OX - 22}" y="${OY - L + 20}" text-anchor="middle" style="fill:${SILY.g};font-style:italic">${ind("E", "1")}</text>${wektor("rE2", SILY.s)}<text id="nE2" text-anchor="middle" style="fill:${SILY.s};font-style:italic">${ind("E", "2")}</text>${uchwyt("koniecO2")}`,
    legenda: [[SILY.g, `${E1}, po pierwszym polaryzatorze`], [SILY.s, `${E2}, po drugim`]],
    podpis: `Przeciągnij ciemny punkt na osi ${dol("O", "2")} albo użyj suwaka. Po lewej widać bieg światła, a po prawej osie i wektory widziane wzdłuż wiązki. Grubość wiązki i jasność plamki zależą od natężenia światła.`,
    suwaki,
    slupki: wektorE ? [["s1", E1], ["s2", E2]] : [["s1", "<i>I</i>"], ["s2", I1], ["s3", I2]],
    ruch: false,
  });
  const { ustaw } = prowadz(element, {
    suwaki,
    dane,
    opisz(s) {
      const a = s.alfa * RAD;
      const e = Math.max(0, fizyka.amplituda(a));
      const [, i1, i2] = fizyka.natezenia(a);
      const q = a - Math.PI / 2; // kierunek osi O2 na ekranie
      $("walfa").textContent = `${s.alfa}°`;
      for (const [id, x1, y1, x2, y2, i] of [["wiazka1", 62, 100, 106, 117.5, 1], ["wiazka2", 118, 122.5, 220, 163.5, i1], ["wiazka3", 226, 166, 318, 203, i2]]) {
        $(id).setAttribute("d", `M${x1} ${y1}L${x2} ${y2}`);
        $(id).setAttribute("stroke-width", 11 * i);
      }
      $("plamka").setAttribute("fill", `rgba(47,111,208,${(2 * i2).toFixed(3)})`);
      const elipsa = (d) => [34 * d * Math.sin(a), -64 * d * Math.cos(a)];
      const [ex, ey] = elipsa(0.97);
      $("os2m").setAttribute("d", `M${P2[0] - ex} ${P2[1] - ey}L${P2[0] + ex} ${P2[1] + ey}`);
      $("drg1").setAttribute("d", `M168 100v84`);
      const [dx, dy] = elipsa(0.62 * e);
      $("drg2").setAttribute("d", `M${284 - dx} ${190 - dy}L${284 + dx} ${190 + dy}`);
      $("osO2").setAttribute("d", `M${krok2(OX, OY, q, -24)}L${krok2(OX, OY, q, 214)}`);
      $("koniecO2").setAttribute("transform", `translate(${krok2(OX, OY, q, 214)})`);
      const n = krok2(OX, OY, q + 0.13, 206);
      ustawTekst($("nO2"), n[0], n[1] + 8);
      rysujWektor(element, "rE1", OX, OY, 0, -L);
      rysujWektor(element, "rE2", OX, OY, L * e * Math.cos(q), L * e * Math.sin(q));
      const F = krok2(OX, OY, q, L * e);
      $("rzut").setAttribute("d", s.alfa ? `M${OX} ${OY - L}L${F}${s.alfa > 8 && s.alfa < 82 ? prosty(...F, q, q - Math.PI / 2) : ""}` : "");
      $("lukA").setAttribute("d", luk(OX, OY, 46, -Math.PI / 2, q));
      const m = krok2(OX, OY, -Math.PI / 2 + a / 2, 64);
      $("nalfa").setAttribute("x", m[0]);
      $("nalfa").setAttribute("y", m[1] + 6);
      $("nalfa").setAttribute("visibility", s.alfa < 18 ? "hidden" : "visible");
      const m2 = krok2(OX, OY, q + Math.min(0.5, 26 / (L * e * 0.6 + 1)), L * e * 0.62);
      $("nE2").setAttribute("x", m2[0]);
      $("nE2").setAttribute("y", m2[1] + 6);
      $("nE2").setAttribute("visibility", e < 0.2 ? "hidden" : "visible");
      if (wektorE) {
        slupek(element, "s1", [[1, SILY.g]], 1, "100%");
        slupek(element, "s2", [[e, SILY.s]], 1, `${Math.round(100 * e)}%`);
        $("li0").innerHTML = s.alfa === 0 ? `Osie są równoległe: drugi polaryzator przepuszcza całe światło, ${E2} = ${E1}` : s.alfa === 90 ? `Osie są prostopadłe: drugi polaryzator <b>nie przepuszcza nic</b>, ${E2} = 0` : `Przy kącie ${s.alfa}° wektor ${E2} ma <b>${Math.round(100 * e)}%</b> długości ${E1}`;
        $("li1").innerHTML = `Polaryzator przepuszcza tylko tę część drgań, która jest równoległa do jego osi. Wektor ${E2} leży więc na osi ${dol("O", "2")}`;
        $("li2").innerHTML = `Jego długość to rzut: z końca wektora ${E1} prowadzimy prostopadłą do osi ${dol("O", "2")}. Stąd <b>${E2} = ${E1} cos <i>α</i></b>`;
        $("li3").innerHTML = `Oba wektory zaczynają się w tym samym punkcie, a zwrot ${E2} wynika ze zwrotu ${E1}`;
        return;
      }
      slupek(element, "s1", [[1, "#94a3b8"]], 1, "100%");
      slupek(element, "s2", [[i1, SILY.g]], 1, "50%");
      slupek(element, "s3", [[i2, SILY.s]], 1, `${krotko(100 * i2, 1)}%`);
      $("li0").innerHTML = s.alfa === 45 ? `Kąt 45°, jak w zadaniu. Do końca dociera <b>25%</b> światła` : `Kąt ${s.alfa}° <b>jest inny niż w zadaniu</b>. Do końca dociera ${krotko(100 * i2, 1)}% światła`;
      $("li1").innerHTML = `Dla 45°: ${E2} = ${E1} cos 45° = ${E1}/√2, więc ${E1} = √2${E2}. Zależność 1. jest <b>prawdziwa</b>`;
      $("li2").innerHTML = `Natężenie jest proporcjonalne do kwadratu amplitudy: ${I1}/${I2} = (${E1}/${E2})<sup>2</sup> = 2, więc ${I1} = 2${I2}. Zależność 2. jest <b>prawdziwa</b>`;
      $("li3").innerHTML = `Pierwszy polaryzator zostawia połowę światła: <i>I</i> = 2${I1} = 4${I2}. Zależność 3. jest <b>prawdziwa</b>`;
    },
  });
  chwytanie($("scena"), $("koniecO2"), (p) => ustaw("alfa", Math.atan2(p.x - OX, OY - p.y) / RAD));
}

const ANIMACJA = { fizyka, start };
