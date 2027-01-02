// Promień światła w szklanym krążku (maj 2023, zadanie 9). Kąty w radianach, długości w cm, prędkość w 10⁸ m/s.
const fizyka = {
  zalamanie: (alfa, n) => Math.asin(Math.sin(alfa) / n), // z powietrza do szkła
  wyjscie: (gamma, n) => Math.asin(n * Math.sin(gamma)), // ze szkła do powietrza
  odcinki: (alfa, n, d, beta = fizyka.zalamanie(alfa, n)) => ({ AC: d * Math.cos(alfa), BC: d * Math.sin(alfa), AD: d * Math.cos(beta), BD: d * Math.sin(beta) }),
  predkosc: (BC, BD) => (3 * BD) / BC,
};

function start(element, dane) {
  const odbicie = dane.widok === "odbicie";
  const [OX, OY, R] = [230, 262, 132];
  const [AX, AY, KIER] = [OX, OY - R, Math.PI];
  const suwaki = { alfa: ["Kąt padania <i>α</i>", 25, 75, 1], n: [odbicie ? "Załamywanie w szkle" : "Współczynnik załamania", 1.3, 1.9, 0.025] };
  const g = (b) => `<i>γ</i><sub>${b}</sub>`;
  const $ = rama(element, {
    wys: 460,
    opis: "Promień lasera przechodzący przez szklany krążek",
    svg: `<defs><clipPath id="kadr"><rect width="640" height="460"/></clipPath></defs><circle cx="${OX}" cy="${OY}" r="${R}" fill="#e6eef6" stroke="#7b8794" stroke-width="2"/>
      <path id="pomoc" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/><path id="trojkaty" fill="${SILY.g}" fill-opacity="0.14"/><path id="boki" fill="none" stroke-width="4"/><path id="bok2" fill="none" stroke="${SILY.w}" stroke-width="4"/>
      <path id="laser" stroke="#475569" stroke-width="15"/>
      <g clip-path="url(#kadr)"><path id="bieg" fill="none" stroke="${SILY.v}" stroke-width="3.5"/><path id="odbity" fill="none" stroke="${SILY.g}" stroke-width="3.5"/><path id="wyszedl" fill="none" stroke="${SILY.s}" stroke-width="3.5"/></g>
      <path id="luki" fill="none" stroke="#1d2733" stroke-width="2"/>
      ${(odbicie ? ["A", "B", "D", "O"] : ["A", "B", "C", "D", "O"]).map((x) => `<text id="n${x}" text-anchor="middle" font-style="italic">${x}</text>`).join("")}
      ${[["ka", "α"], ["kb", "β"], ["kp", ind("γ", "pad")], ["ko", ind("γ", "odb")], ["kz", ind("γ", "zał")]].map(([id, t]) => `<text id="${id}" text-anchor="middle" font-style="italic">${t}</text>`).join("")}
      <circle cx="${OX}" cy="${OY}" r="4" fill="#1d2733"/><g id="impulsy" fill="#f5b301" stroke="#1d2733" stroke-width="1.5"></g>
      ${odbicie ? [["r1", "pad", "odb", "="], ["r2", "pad", "zał", "&lt;"]].map(([id, a, b, z], i) => `<text x="540" y="${300 + 44 * i}" text-anchor="middle" style="font-size:27px"><tspan font-style="italic">γ</tspan><tspan dy="6" style="font-size:18px">${a}</tspan><tspan dy="-6"> ${z} </tspan><tspan font-style="italic">γ</tspan><tspan dy="6" style="font-size:18px">${b}</tspan></text>`).join("") + '<text x="540" y="388" text-anchor="middle" style="font-size:27px"><tspan font-style="italic">γ</tspan><tspan dy="6" style="font-size:18px">zał</tspan><tspan dy="-6"> = </tspan><tspan font-style="italic">α</tspan></text>' : ""}`,
    legenda: odbicie ? [[SILY.v, "promień padający"], [SILY.g, "promień odbity w <i>D</i>"], [SILY.s, "promień załamany w <i>D</i>"]] : [[SILY.v, "promień światła"], [SILY.g, "odcinek <i>BC</i>"], [SILY.w, "odcinek <i>BD</i>"]],
    podpis: odbicie ? "Żółte kropki to błyski światła: w szkle biegną wolniej niż w powietrzu. Zmień kąt albo rodzaj szkła i sprawdź, że relacje między kątami zostają takie same. Promień odbity w punkcie <i>A</i> pominęliśmy, tak jak w arkuszu." : "Żółta kropka to błysk światła: w szkle biegnie wolniej niż w powietrzu. Dwa zacieniowane trójkąty są prostokątne, bo ich wspólny bok <i>AB</i> jest średnicą krążka. Współczynnik na początku wynika z długości podanych w zadaniu.",
    suwaki,
    slupki: odbicie ? [["s1", g("pad")], ["s2", g("odb")], ["s3", g("zał")], ["s4", "<i>α</i>"]] : [["s1", "|<i>BC</i>|"], ["s2", "|<i>BD</i>|"]],
  });
  let odcinki = [];
  let t = 0;
  const napis = (id, [x, y]) => { $(id).setAttribute("x", x); $(id).setAttribute("y", y + 6); };
  prowadz(element, {
    suwaki,
    dane,
    powrot: () => { t = 0; },
    opisz(s) {
      const a = s.alfa * RAD;
      const b = fizyka.zalamanie(a, s.n);
      const L0 = Math.min(130, (AY - 54) / Math.cos(a));
      const [LX, LY] = krok2(AX, AY, wDol(KIER + a), L0);
      const D = krok2(AX, AY, wDol(b), 2 * R * Math.cos(b));
      const C = krok2(AX, AY, wDol(a), 2 * R * Math.cos(a));
      const B = [OX, OY + R];
      const Z = krok2(...D, wDol(2 * b - a), Math.min(150, (446 - D[1]) / Math.cos(2 * b - a)));
      const E = krok2(...D, wDol(KIER + 3 * b), 2 * R * Math.cos(b));
      const P = krok2(...D, wDol(2 * b), 105);
      $("walfa").textContent = `${s.alfa}°`;
      $("wn").textContent = odbicie ? (s.n === dane.n ? "jak w zadaniu" : s.n < dane.n ? "słabsze" : "mocniejsze") : krotko(s.n, 3);
      $("laser").setAttribute("d", `M${krok2(LX, LY, wDol(KIER + a), -4)}L${krok2(LX, LY, wDol(KIER + a), 46)}`);
      $("bieg").setAttribute("d", promien(LX, LY, AX, AY) + promien(AX, AY, ...D));
      napis("nA", [AX + 22, AY - 12]);
      napis("nB", [B[0], B[1] + 20]);
      napis("nD", krok2(...D, wDol(2 * b + 0.16), odbicie ? 26 : 22));
      napis("nO", [OX - 16, OY]);
      napis("ka", krok2(AX, AY, wDol(KIER + a / 2), 48));
      napis("kb", krok2(AX, AY, wDol(b / 2), 66));
      if (odbicie) {
        $("pomoc").setAttribute("d", `M${AX} ${AY - 74}V${B[1]}M${OX} ${OY}L${P}`);
        $("odbity").setAttribute("d", promien(...D, ...E));
        $("wyszedl").setAttribute("d", promien(...D, ...Z));
        $("luki").setAttribute("d", luk(AX, AY, 32, wDol(KIER), wDol(KIER + a)) + luk(AX, AY, 48, wDol(0), wDol(b)) + luk(...D, 44, wDol(KIER + b), wDol(KIER + 2 * b)) + luk(...D, 52, wDol(KIER + 2 * b), wDol(KIER + 3 * b)) + luk(...D, 44, wDol(2 * b), wDol(2 * b - a)));
        const waski = b < 0.5; // przy małych kątach podpisy stoją po zewnętrznej stronie promieni
        napis("kp", krok2(...D, wDol(KIER + (waski ? b - 0.42 : 1.5 * b)), 68));
        napis("ko", krok2(...D, wDol(KIER + (waski ? 3 * b + 0.42 : 2.5 * b)), waski ? 68 : 78));
        napis("kz", krok2(...D, wDol(2 * b - a / 2), 66));
        [["s1", b, SILY.v], ["s2", b, SILY.g], ["s3", a, SILY.s], ["s4", a, "#94a3b8"]].forEach(([id, k, barwa]) => slupek(element, id, [[k, barwa]], 80 * RAD));
        $("li0").innerHTML = `Światło wraca do szkła pod takim samym kątem, pod jakim padło. To prawo odbicia: <b>${g("pad")} = ${g("odb")}</b>`;
        $("li1").innerHTML = `Przy wyjściu ze szkła do powietrza światło przyspiesza i odchyla się od prostopadłej: <b>${g("pad")} &lt; ${g("zał")}</b>`;
        $("li2").innerHTML = `Odcinki <i>OA</i> i <i>OD</i> to promienie krążka, więc trójkąt <i>AOD</i> jest równoramienny i ${g("pad")} = <i>β</i>`;
        $("li3").innerHTML = `W punkcie <i>D</i> światło załamuje się więc dokładnie odwrotnie niż w punkcie <i>A</i>: <b>${g("zał")} = <i>α</i></b>`;
      } else {
        const o = fizyka.odcinki(a, s.n, dane.d);
        $("pomoc").setAttribute("d", `M${AX} ${AY - 74}V${B[1]}M${AX} ${AY}L${C}`);
        $("trojkaty").setAttribute("d", `M${AX} ${AY}L${C}L${B}ZM${AX} ${AY}L${D}L${B}Z`);
        $("boki").setAttribute("d", `M${B}L${C}`);
        $("boki").setAttribute("stroke", SILY.g);
        $("bok2").setAttribute("d", `M${B}L${D}`);
        const q = (X, Y) => Math.atan2(Y[1] - X[1], Y[0] - X[0]);
        $("luki").setAttribute("d", luk(AX, AY, 32, wDol(KIER), wDol(KIER + a)) + luk(AX, AY, 48, wDol(0), wDol(b)) + prosty(...C, q(C, [AX, AY]), q(C, B)) + prosty(...D, q(D, [AX, AY]), q(D, B)));
        napis("nC", krok2(...C, wDol(2 * a), 20));
        for (const id of ["kp", "ko", "kz"]) $(id).setAttribute("visibility", "hidden");
        slupek(element, "s1", [[o.BC, SILY.g]], 9, `${liczba(o.BC, 1)} cm`);
        slupek(element, "s2", [[o.BD, SILY.w]], 9, `${liczba(o.BD, 1)} cm`);
        $("li0").innerHTML = `Zmień kąt <i>α</i>: oba odcinki się zmienią, ale ich iloraz ${liczba(o.BC / o.BD, 2)} zostanie taki sam, bo zależy tylko od szkła`;
        $("li1").innerHTML = `Prawo załamania: sin <i>α</i>/sin <i>β</i> = <i>c</i>/<i>v</i>, gdzie <i>v</i> to prędkość światła w szkle`;
        $("li2").innerHTML = `W trójkątach prostokątnych <i>ABC</i> i <i>ABD</i>: sin <i>α</i> = |<i>BC</i>|/|<i>AB</i>|, sin <i>β</i> = |<i>BD</i>|/|<i>AB</i>|. Bok |<i>AB</i>| się upraszcza`;
        $("li3").innerHTML = `<i>v</i> = <i>c</i>|<i>BD</i>|/|<i>BC</i>| = 3 · 10<sup>8</sup> m/s · ${liczba(o.BD, 1)}/${liczba(o.BC, 1)} ≈ <b>${liczba(fizyka.predkosc(o.BC, o.BD), 1)} · 10<sup>8</sup> m/s</b>`;
      }
      odcinki = [[[LX, LY], [AX, AY], 1], [[AX, AY], D, s.n], [D, Z, 1], ...(odbicie ? [[D, E, s.n]] : [])];
    },
    rysuj() {
      // Czas na odcinku jest proporcjonalny do długości i współczynnika załamania.
      const czas = odcinki.map(([p, q, n]) => (Math.hypot(q[0] - p[0], q[1] - p[1]) * n) / 130);
      const poczatek = [0, czas[0], czas[0] + czas[1], czas[0] + czas[1]];
      $("impulsy").innerHTML = odcinki.map(([p, q], i) => {
        const f = (t - poczatek[i]) / czas[i];
        if (f < 0 || f >= 1 || (!odbicie && i > 1)) return "";
        return `<circle cx="${przytnij(p[0] + f * (q[0] - p[0]))}" cy="${przytnij(p[1] + f * (q[1] - p[1]))}" r="7"/>`;
      }).join("");
      if (t > poczatek[2] + (odbicie ? Math.max(czas[2], czas[3]) : 0) + 0.5) t = 0;
    },
    krok: (dt) => { t += dt; },
  });
}

const ANIMACJA = { fizyka, start };
