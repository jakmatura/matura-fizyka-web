// Fala na granicy dwóch ośrodków (maj 2025, zadanie 3 i maj 2026, zadanie 4.4). Prędkości w m/s, częstotliwość w kHz, kąty w radianach.
const fizyka = {
  dlugosc: (v, f) => v / f, // w milimetrach
  zalamanie: (kat, v1, v2) => Math.asin((Math.sin(kat) * v2) / v1), // NaN oznacza całkowite odbicie
  graniczny: (v1, v2) => Math.asin(v1 / v2),
};
const WODA = "#cfe3f5";

// Maj 2025, 3.1: fala przechodzi prostopadle z powietrza do wody.
function dlugoscFali(element, dane) {
  const [XG, Y, MM, AMP] = [250, 150, 4.7, 54]; // granica, oś fali, piksele na milimetr, amplituda
  const suwaki = { f: ["Częstotliwość", 20, 60, 5], v2: ["Prędkość w drugim ośrodku", 340, 1500, 10] };
  const PUNKTY = [110, 420];
  let faza = 0; // liczba okresów
  const $ = rama(element, {
    wys: 290,
    opis: "Fala dźwiękowa przechodząca z powietrza do wody",
    svg: `<rect width="${XG}" height="290" fill="#f3f5f8"/><rect id="drugi" x="${XG}" width="${640 - XG}" height="290" fill="${WODA}"/><path d="M${XG} 0V290" stroke="#64748b" stroke-width="2.5"/>
      <text x="16" y="28">powietrze</text><text id="nos" x="${XG + 16}" y="28"></text><path id="fronty" stroke="#94a3b8" stroke-width="2"/><path id="fala" fill="none" stroke="${SILY.v}" stroke-width="3.5"/>
      ${PUNKTY.map((x, i) => `<path d="M${x} ${Y - AMP}v${2 * AMP}" stroke="#1d2733" stroke-width="2"/><circle id="p${i}" cx="${x}" r="9" fill="${SILY.s}" stroke="#fff" stroke-width="2"/>`).join("")}
      <path id="miary" stroke="#1d2733" stroke-width="2.5"/><text id="nl1" y="272" text-anchor="middle">${ind("λ", "p")}</text><text id="nl2" y="272" text-anchor="middle">${ind("λ", "w")}</text>`,
    legenda: [[SILY.v, "fala"], [SILY.s, "drgający punkt ośrodka"]],
    podpis: "Dwa czerwone punkty drgają w tym samym rytmie, choć fala w wodzie jest szybsza. Częstotliwość dobraliśmy sami, bo zadanie jej nie podaje. Ruch jest bardzo zwolniony, a fala ma wszędzie tę samą wysokość tylko dla czytelności rysunku.",
    suwaki,
    slupki: [["s1", "λ w powietrzu"], ["s2", "λ w wodzie"]],
  });
  let l1, l2;
  prowadz(element, {
    suwaki, dane,
    powrot: () => { faza = 0; },
    opisz(s) {
      [l1, l2] = [fizyka.dlugosc(dane.v1, s.f), fizyka.dlugosc(s.v2, s.f)];
      $("wf").textContent = `${s.f} kHz`;
      $("wv2").textContent = `${s.v2} m/s`;
      $("nos").textContent = s.v2 === dane.v2 ? "woda" : "inny ośrodek";
      $("miary").setAttribute("d", wymiar(40, 246, 40 + MM * l1, 246) + wymiar(XG + 14, 246, XG + 14 + MM * l2, 246));
      $("nl1").setAttribute("x", 40 + (MM * l1) / 2);
      $("nl2").setAttribute("x", XG + 14 + (MM * l2) / 2);
      slupek(element, "s1", [[l1, "#94a3b8"]], 76, `${liczba(l1, 1)} mm`);
      slupek(element, "s2", [[l2, SILY.v]], 76, `${liczba(l2, 1)} mm`);
      $("li0").innerHTML = `Przy ${s.f} kHz fala ma ${liczba(l1, 1)} mm w powietrzu i <b>${liczba(l2, 1)} mm</b> w drugim ośrodku`;
      $("li1").innerHTML = `Na granicy cząsteczki obu ośrodków drgają razem, więc częstotliwość fali <b>się nie zmienia</b>`;
      $("li2").innerHTML = `Długość fali to <i>λ</i> = <i>v</i>/<i>f</i>. W wodzie dźwięk jest szybszy, a <i>f</i> jest takie samo, więc długość fali <b>się zwiększa</b>, tutaj ${razy(s.v2 / dane.v1)}`;
      $("li3").innerHTML = `Odpowiedź: <b>A3</b>`;
    },
    rysuj() {
      const u = (x) => faza - (x < XG ? (x - XG) / (MM * l1) : (x - XG) / (MM * l2)); // faza w okresach
      const y = (x) => Y - AMP * Math.cos(2 * Math.PI * u(x));
      $("fala").setAttribute("d", "M" + Array.from({ length: 321 }, (_, i) => `${2 * i} ${przytnij(y(2 * i))}`).join("L"));
      const fronty = [];
      for (let k = Math.ceil(faza); k < faza + XG / (MM * l1); k++) fronty.push(XG - (k - faza) * MM * l1);
      for (let k = Math.floor(faza); k > faza - (640 - XG) / (MM * l2); k--) fronty.push(XG + (faza - k) * MM * l2);
      $("fronty").setAttribute("d", fronty.map((x) => `M${przytnij(x)} 44V228`).join(""));
      PUNKTY.forEach((x, i) => $("p" + i).setAttribute("cy", y(x)));
    },
    krok: (dt, s) => { faza += (0.5 * s.f * dt) / dane.f; },
  });
}

// Maj 2025, 3.2: wiązka ultradźwięków pada na taflę wody.
function biegWiazki(element, dane) {
  const [PX, PY, WYS] = [320, 196, 380];
  const suwaki = { kat: ["Kąt padania", 0, 80, 1], v2: ["Prędkość w drugim ośrodku", 200, 1500, 10] };
  const ag = `<i>α</i><sub>g</sub>`;
  let t = 0;
  let wiazki = [];
  const $ = rama(element, {
    wys: WYS,
    opis: "Wiązka ultradźwięków padająca na taflę wody",
    svg: `<rect width="640" height="${PY}" fill="#f3f5f8"/><rect y="${PY}" width="640" height="${WYS - PY}" fill="${WODA}"/><path id="stozek" fill="${SILY.w}" fill-opacity="0.2"/>
      <path d="M0 ${PY}H640" stroke="#64748b" stroke-width="2.5"/><path d="M${PX} 20V${WYS - 14}" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/><text x="16" y="28">powietrze</text><text id="nos" x="16" y="${WYS - 16}"></text>
      <path id="tory" fill="none" stroke-width="4" stroke="${SILY.v}"/><path id="tor2" fill="none" stroke-width="4" stroke="${SILY.s}"/><path id="grzbiety" stroke="#1d2733" stroke-width="2"/>
      <path id="luki" fill="none" stroke="#1d2733" stroke-width="2"/><text id="k1" text-anchor="middle"></text><text id="k2" text-anchor="middle"></text><text id="k3" text-anchor="middle"></text>`,
    legenda: [[SILY.v, "wiązka padająca i odbita"], [SILY.s, "wiązka w wodzie"], [SILY.w, "kąty mniejsze od granicznego"]],
    podpis: "Poprzeczne kreski to grzbiety fali. Zmniejszaj kąt padania, aż część wiązki zacznie wchodzić do wody. Prędkość dźwięku w powietrzu to 340\u00a0m/s. Grubość linii nie pokazuje natężenia.",
    suwaki,
    slupki: [["s1", "Kąt padania"], ["s2", `Graniczny ${ag}`]],
  });
  prowadz(element, {
    suwaki, dane,
    opisz(s) {
      const a = s.kat * RAD;
      const b = fizyka.zalamanie(a, dane.v1, s.v2);
      const k = s.v2 > dane.v1 ? fizyka.graniczny(dane.v1, s.v2) : null;
      const calk = Number.isNaN(b);
      $("wkat").textContent = `${s.kat}°`;
      $("wv2").textContent = `${s.v2} m/s`;
      $("nos").textContent = s.v2 === dane.v2 ? "woda" : "inny ośrodek";
      const W = krok2(PX, PY, wDol(Math.PI + a), 176);
      const O = krok2(PX, PY, wDol(Math.PI - a), 176);
      const Z = calk ? null : krok2(PX, PY, wDol(b), 176);
      $("tory").setAttribute("d", promien(...W, PX, PY) + promien(PX, PY, ...O));
      $("tor2").setAttribute("d", Z ? promien(PX, PY, ...Z) : "");
      $("stozek").setAttribute("d", k ? `M${PX} ${PY}L${krok2(PX, PY, wDol(Math.PI + k), 150)}A150 150 0 0 1 ${krok2(PX, PY, wDol(Math.PI - k), 150)}Z` : "");
      const pokaz = s.kat >= 22;
      $("luki").setAttribute("d", s.kat > 3 ? luk(PX, PY, 50, wDol(Math.PI), wDol(Math.PI + a)) + luk(PX, PY, 50, wDol(Math.PI), wDol(Math.PI - a)) + (Z ? luk(PX, PY, 50, wDol(0), wDol(b)) : "") : "");
      for (const [id, q, kat] of [["k1", Math.PI + a / 2, a], ["k2", Math.PI - a / 2, a], ["k3", b / 2, b]]) {
        const ok = id === "k3" ? Z && b > 20 * RAD : pokaz;
        $(id).setAttribute("visibility", ok ? "visible" : "hidden");
        if (!ok) continue;
        const [x, y] = krok2(PX, PY, wDol(q), 76);
        $(id).textContent = `${Math.round(kat / RAD)}°`;
        $(id).setAttribute("x", x);
        $(id).setAttribute("y", y + 6);
      }
      wiazki = [[...W, wDol(a), 176, 15], [PX, PY, wDol(Math.PI - a), 176, 15], ...(Z ? [[PX, PY, wDol(b), 176, (15 * s.v2) / dane.v1]] : [])];
      slupek(element, "s1", [[a, SILY.v]], Math.PI / 2, `${s.kat}°`);
      slupek(element, "s2", k ? [[k, SILY.w]] : [], Math.PI / 2, k ? st(k) : "brak");
      $("li0").innerHTML = !k ? "W drugim ośrodku dźwięk nie jest szybszy, więc kąta granicznego nie ma i wiązka zawsze częściowo przechodzi" : calk ? `Kąt ${s.kat}° jest większy od granicznego: wiązka <b>odbija się całkowicie</b>` : `Kąt ${s.kat}° jest mniejszy od granicznego: część wiązki wchodzi do wody pod kątem ${st(b)}`;
      $("li1").innerHTML = `Dźwięk w wodzie jest szybszy niż w powietrzu, więc przy wejściu do wody odchyla się od prostopadłej. Dlatego istnieje kąt graniczny: sin ${ag} = ${dol("v", "p")}/${dol("v", "w")}`;
      $("li2").innerHTML = `sin ${ag} = 340/1450 ≈ 0,2345, więc <b>${ag} ≈ ${st(fizyka.graniczny(dane.v1, dane.v2))}</b>`;
      $("li3").innerHTML = `W zadaniu 45° > ${st(fizyka.graniczny(dane.v1, dane.v2))}, więc wiązka odbija się całkowicie. To <b>rysunek C</b>`;
    },
    rysuj() {
      const d = [];
      wiazki.forEach(([x, y, q, L, l], i) => {
        // Grzbiet dochodzący do granicy w chwili całkowitej zmienia się w grzbiety wiązek odbitej i załamanej.
        for (let c = ((((i ? 0 : L) + t * l) % l) + l) % l; c < L; c += l) {
          const [a, b] = krok2(x, y, q, c);
          d.push(`M${krok2(a, b, q + Math.PI / 2, 10).map(przytnij)}L${krok2(a, b, q - Math.PI / 2, 10).map(przytnij)}`);
        }
      });
      $("grzbiety").setAttribute("d", d.join(""));
    },
    krok: (dt) => { t += 1.2 * dt; },
  });
}

// Maj 2026, 4.4: powierzchnie falowe po obu stronach ukośnej granicy.
function powierzchnie(element, dane) {
  const [PX, PY, WYS, L1] = [350, 214, 400, 46];
  const suwaki = { kat: [`Kąt padania ${dol("α", "1")}`, 0, 70, 1], k: [`Iloraz ${dol("v", "1")}/${dol("v", "2")}`, 1, 3, 0.1] };
  const [l1, l2, a1, a2] = [dol("λ", "1"), dol("λ", "2"), dol("α", "1"), dol("α", "2")];
  let faza = 0;
  let uk = null;
  const $ = rama(element, {
    wys: WYS,
    opis: "Powierzchnie falowe przechodzące przez granicę dwóch ośrodków",
    svg: `<defs><clipPath id="lewa"><path id="cL"/></clipPath><clipPath id="prawa"><path id="cP"/></clipPath></defs><g clip-path="url(#lewa)"><rect width="640" height="${WYS}" fill="#dfe4ea"/></g>
      <g clip-path="url(#lewa)"><path id="f1" stroke="#1d2733" stroke-width="2.5"/></g><g clip-path="url(#prawa)"><path id="f2" stroke="${SILY.w}" stroke-width="2.5"/></g>
      <path id="granica" stroke="#64748b" stroke-width="3"/><path id="pomoc" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/>
      <path d="${promien(0, PY, PX, PY, 0.45)}" stroke="${SILY.v}" stroke-width="4.5" fill="none"/><path id="k2" stroke="${SILY.s}" stroke-width="4.5" fill="none"/>
      <path id="luki" fill="none" stroke="#1d2733" stroke-width="2"/><text id="na1" text-anchor="middle">${ind("α", "1")}</text><text id="na2" text-anchor="middle">${ind("α", "2")}</text>
      <text x="26" y="30" text-anchor="middle" font-style="italic">${ind("O", "1")}</text><text x="612" y="${WYS - 16}" text-anchor="middle" font-style="italic">${ind("O", "2")}</text><text x="20" y="${PY - 12}" font-style="italic">k</text>`,
    legenda: [["#1d2733", `powierzchnie falowe w ${dol("O", "1")}`], [SILY.w, `powierzchnie falowe w ${dol("O", "2")}`], [SILY.s, `kierunek fali w ${dol("O", "2")}`]],
    podpis: `Każda linia dochodzi do granicy i biegnie dalej jako jej kontynuacja w drugim ośrodku. Przerywana linia to prostopadła do granicy. Kąt na początku odczytaliśmy z rysunku w arkuszu. Ruch jest bardzo zwolniony.`,
    suwaki,
    slupki: [["s1", l1], ["s2", l2], ["s3", a1], ["s4", a2]],
  });
  prowadz(element, {
    suwaki, dane,
    powrot: () => { faza = 0; },
    opisz(s) {
      const a = s.kat * RAD;
      const b = fizyka.zalamanie(a, s.k, 1);
      // Prostopadła do granicy jest odchylona o α1 w górę od kierunku fali; fala załamana biegnie pod kątem α1 − α2 w górę.
      const [qn, qg, q2] = [-a, Math.PI / 2 - a, -(a - b)];
      uk = { q2, l2: L1 / s.k };
      const G = [krok2(PX, PY, qg, 700), krok2(PX, PY, qg, -700)];
      const bok = (z) => `M${G[0]}L${G[1]}L${krok2(...G[1], qn, 900 * z)}L${krok2(...G[0], qn, 900 * z)}Z`;
      $("cL").setAttribute("d", bok(-1));
      $("cP").setAttribute("d", bok(1));
      $("granica").setAttribute("d", `M${G[0]}L${G[1]}`);
      $("pomoc").setAttribute("d", `M${krok2(PX, PY, qn, 150)}L${krok2(PX, PY, qn, -110)}M${PX} ${PY}H640`);
      const [x, y] = krok2(PX, PY, q2, 270);
      $("k2").setAttribute("d", promien(PX, PY, x, y, 0.6));
      const luki = s.kat > 6;
      $("luki").setAttribute("d", luki ? luk(PX, PY, 58, Math.PI, Math.PI + qn) + luk(PX, PY, 84, qn, q2) : "");
      for (const [id, q, r, ok] of [["na1", Math.PI + qn / 2, 82, s.kat > 17], ["na2", (qn + q2) / 2, 106, b > 12 * RAD]]) {
        const [u, v] = krok2(PX, PY, q, r);
        $(id).setAttribute("x", u);
        $(id).setAttribute("y", v + 6);
        $(id).setAttribute("visibility", ok ? "visible" : "hidden");
      }
      $("wkat").textContent = `${s.kat}°`;
      $("wk").textContent = krotko(s.k, 1);
      slupek(element, "s1", [[1, "#1d2733"]], 1, "100%");
      slupek(element, "s2", [[1 / s.k, SILY.w]], 1, `${Math.round(100 / s.k)}%`);
      slupek(element, "s3", [[a, SILY.v]], 72 * RAD, `${s.kat}°`);
      slupek(element, "s4", [[b, SILY.s]], 72 * RAD, `${Math.round(b / RAD)}°`);
      $("li0").innerHTML = s.k === 1 ? "Prędkości są równe, więc fala biegnie prosto i nic się nie zmienia" : s.kat === 0 ? "Fala pada prostopadle do granicy: linie się zagęszczają, ale kierunek się nie zmienia" : `Fala w drugim ośrodku jest ${razy(s.k)} wolniejsza: ${a2} ≈ ${Math.round(b / RAD)}° jest <b>mniejszy</b> od ${a1} = ${s.kat}°`;
      $("li1").innerHTML = `Prawo załamania: sin ${a1}/sin ${a2} = ${dol("v", "1")}/${dol("v", "2")}. Fala zwalnia, więc linia <i>k</i> skręca <b>w stronę prostopadłej</b>`;
      $("li2").innerHTML = `Powierzchnie falowe są zawsze prostopadłe do kierunku fali. Każda linia zaczyna się na granicy tam, gdzie kończy się jej część z ${dol("O", "1")}, i odchyla się <b>w lewo</b>`;
      $("li3").innerHTML = `Częstotliwość się nie zmienia, a <i>λ</i> = <i>v</i>/<i>f</i>, więc ${l1}/${l2} = ${dol("v", "1")}/${dol("v", "2")} = <b>${krotko(s.k, 1)}</b>${s.k === dane.k ? "" : ". W zadaniu ten iloraz to <b>2</b>"}`;
    },
    rysuj() {
      const f1 = [];
      for (let k = -9; k < 10; k++) { const x = PX + (k + faza) * L1; f1.push(`M${przytnij(x)} 0V${WYS}`); }
      $("f1").setAttribute("d", f1.join(""));
      const f2 = [];
      const n = Math.ceil(620 / uk.l2);
      for (let k = -n; k < n; k++) {
        const [x, y] = krok2(PX, PY, uk.q2, (k + faza) * uk.l2);
        f2.push(`M${krok2(x, y, uk.q2 + Math.PI / 2, 700).map(przytnij)}L${krok2(x, y, uk.q2 - Math.PI / 2, 700).map(przytnij)}`);
      }
      $("f2").setAttribute("d", f2.join(""));
    },
    krok: (dt) => { faza = (faza + 0.6 * dt) % 1; },
  });
}

const start = (element, dane) => ({ dlugosc: dlugoscFali, bieg: biegWiazki, powierzchnie })[dane.widok](element, dane);

const ANIMACJA = { fizyka, start };
