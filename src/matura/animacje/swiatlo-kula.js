// Dioda tuż pod powierzchnią szklanej kuli (maj 2026, zadanie 8). Kąty w radianach.
const fizyka = {
  graniczny: (nsz, no) => Math.asin(no / nsz),
  zalamanie: (kat, nsz, no) => Math.asin((nsz * Math.sin(kat)) / no), // NaN oznacza całkowite odbicie
  czesc: (nsz, no) => (no / nsz) ** 2, // część powierzchni kuli, przez którą wychodzi światło: (1 − cos 2αg)/2
};

function start(element, dane) {
  const woda = dane.widok === "woda";
  const [SX, SY, R, WYS] = [300, 226, 160, 462];
  const D = [SX, SY - R];
  const suwaki = { kat: ["Kierunek promienia", -80, 80, 1], ...(woda ? { no: ["Współczynnik otoczenia", 1, 1.45, 0.01] } : { nsz: ["Współczynnik szkła", 1.3, 2, 0.05] }) };
  const ag = `<i>α</i><sub>g</sub>`;
  const $ = rama(element, {
    wys: WYS,
    opis: "Światło diody w szklanej kuli",
    svg: `<rect id="otoczenie" width="640" height="${WYS}"/><circle cx="${SX}" cy="${SY}" r="${R}" fill="#eef1f5" stroke="#7b8794" stroke-width="2"/>
      <path id="wachlarz" fill="none" stroke="#e7c565" stroke-width="2"/><path id="pomoc" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/>
      <path id="stary" fill="none" stroke="#64748b" stroke-width="4" stroke-dasharray="3 6"/><path id="lukAB" fill="none" stroke="${SILY.g}" stroke-width="8"/>
      <path id="luki" fill="none" stroke="#1d2733" stroke-width="2"/><path id="wybrany" fill="none" stroke="${SILY.s}" stroke-width="4"/>
      <circle cx="${SX}" cy="${SY}" r="4" fill="#1d2733"/>${[["nS", "S"], ["nA", "A"], ["nB", "B"]].map(([id, n]) => `<text id="${id}" text-anchor="middle" font-style="italic">${n}</text>`).join("")}<text id="nfi" text-anchor="middle" font-style="italic">φ</text>
      <circle cx="${D[0]}" cy="${D[1]}" r="8" fill="#f5b301" stroke="#1d2733" stroke-width="2"/><text x="${D[0]}" y="${D[1] - 18}" text-anchor="middle" font-style="italic">D</text>${uchwyt("cel", SILY.s)}`,
    legenda: [[SILY.g, "tędy światło wychodzi"], [SILY.s, "wybrany promień"], ...(woda ? [["#64748b", "granica w powietrzu"]] : [])],
    podpis: `Przeciągnij czerwony punkt po brzegu kuli. ${woda ? "Przerywany łuk pokazuje, przez jaką część światło wychodziło w powietrzu. Szkło ma współczynnik 1,50." : "Kula jest w powietrzu o współczynniku 1,00."} Słabe odbicia promieni, które wychodzą z kuli, pominęliśmy.`,
    suwaki,
    slupki: woda ? [["s1", `${ag} przedtem`], ["s2", `${ag} teraz`], ["s3", "Pole przed"], ["s4", "Pole teraz"]] : [["s1", "Kąt padania"], ["s2", `Graniczny ${ag}`]],
    ruch: false,
  });
  const brzeg = (kat) => krok2(SX, SY, wDol(2 * kat), R); // punkt, na który pada promień wysłany pod kątem ``kat`` do pionu
  const napis = (id, [x, y]) => { $(id).setAttribute("x", x); $(id).setAttribute("y", y + 6); };
  function bieg(kat, nsz, no, dalej) {
    const P = brzeg(kat);
    const wy = fizyka.zalamanie(Math.abs(kat), nsz, no) * Math.sign(kat || 1);
    if (!Number.isNaN(wy)) return [promien(...D, ...P), promien(...P, ...krok2(...P, wDol(2 * kat - wy), 62), 0.75)].join("");
    return promien(...D, ...P) + (dalej ? promien(...P, ...krok2(...P, wDol(Math.PI + 3 * kat), 2 * R * Math.cos(kat))) : "");
  }
  const lukPowierzchni = (k, r) => { const [a, b] = [krok2(SX, SY, wDol(-2 * k), r), krok2(SX, SY, wDol(2 * k), r)]; return `M${a.map(przytnij)}A${r} ${r} 0 ${4 * k > Math.PI ? 1 : 0} 0 ${b.map(przytnij)}`; };
  const { ustaw } = prowadz(element, {
    suwaki,
    dane,
    opisz(s) {
      const nsz = s.nsz ?? dane.nsz;
      const no = s.no ?? 1;
      const k = fizyka.graniczny(nsz, no);
      const k0 = fizyka.graniczny(nsz, 1);
      const kat = s.kat * RAD;
      const calk = Math.abs(kat) > k;
      $("otoczenie").setAttribute("fill", no > 1.005 ? "#dcebf7" : "#fff");
      $("wkat").textContent = `${Math.abs(s.kat)}°${s.kat ? (s.kat > 0 ? " w prawo" : " w lewo") : ""}`;
      if (woda) $("wno").textContent = `${liczba(s.no)}${s.no === 1 ? " (powietrze)" : s.no === 1.33 ? " (woda)" : ""}`;
      else $("wnsz").textContent = liczba(s.nsz);
      $("wachlarz").setAttribute("d", Array.from({ length: 17 }, (_, i) => bieg((i - 8) * 10 * RAD, nsz, no, false)).join(""));
      $("wybrany").setAttribute("d", bieg(kat, nsz, no, true));
      $("cel").setAttribute("transform", `translate(${brzeg(kat)})`);
      $("lukAB").setAttribute("d", lukPowierzchni(k, R));
      $("stary").setAttribute("d", woda ? lukPowierzchni(k0, R + 13) : "");
      const [B, A] = [brzeg(k), brzeg(-k)];
      $("pomoc").setAttribute("d", `M${D}L${A}L${SX} ${SY}L${B}ZM${D}L${SX} ${SY}`);
      $("luki").setAttribute("d", luk(...D, 52, wDol(-k), wDol(k)));
      napis("nS", [SX, SY + 20]);
      napis("nA", krok2(SX, SY, wDol(-2 * k - 0.05), R + 30));
      napis("nB", krok2(SX, SY, wDol(2 * k + 0.05), R + 30));
      napis("nfi", [SX + 14, D[1] + 66]);
      const teraz = calk ? `kąt padania ${Math.abs(s.kat)}° jest większy od granicznego, więc promień <b>odbija się całkowicie</b>` : `kąt padania ${Math.abs(s.kat)}° jest mniejszy od granicznego, więc promień <b>wychodzi z kuli</b>`;
      if (!woda) {
        slupek(element, "s1", [[Math.abs(kat), SILY.s]], 85 * RAD, `${Math.abs(s.kat)}°`);
        slupek(element, "s2", [[k, SILY.g]], 85 * RAD, st(k));
        $("li0").innerHTML = `Wybrany promień: ${teraz}`;
        $("li1").innerHTML = `W punktach <i>A</i> i <i>B</i> światło pada dokładnie pod kątem granicznym: sin ${ag} = 1/${dol("n", "sz")} = 1/${liczba(nsz)}, więc ${ag} ≈ <b>${st(k)}</b>`;
        $("li2").innerHTML = `Odcinki <i>SD</i> i <i>SB</i> to promienie kuli, więc trójkąt <i>SBD</i> jest równoramienny. Kąt przy <i>D</i> jest równy kątowi padania w <i>B</i>, czyli ${ag}`;
        $("li3").innerHTML = `Z drugiej strony jest tak samo, więc <i>φ</i> = 2${ag} ≈ <b>${st(2 * k)}</b>`;
        return;
      }
      slupek(element, "s1", [[k0, "#94a3b8"]], 85 * RAD, st(k0));
      slupek(element, "s2", [[k, SILY.g]], 85 * RAD, st(k));
      slupek(element, "s3", [[fizyka.czesc(nsz, 1), "#94a3b8"]], 1, `${Math.round(100 * fizyka.czesc(nsz, 1))}%`);
      slupek(element, "s4", [[fizyka.czesc(nsz, no), SILY.g]], 1, `${Math.round(100 * fizyka.czesc(nsz, no))}%`);
      $("li0").innerHTML = `Wybrany promień: ${teraz}`;
      $("li1").innerHTML = `Kąt graniczny: sin ${ag} = ${dol("n", "otoczenia")}/${dol("n", "sz")}. W powietrzu to 1,00/1,50, a w wodzie 1,33/1,50. Sinus jest większy, więc kąt graniczny jest <b>większy</b>`;
      $("li2").innerHTML = `Więcej promieni pada pod kątem mniejszym od granicznego, więc punkty <i>A</i> i <i>B</i> przesuwają się w stronę diody, a pole powierzchni <b>się zwiększa</b>`;
      $("li3").innerHTML = `Odpowiedź: <b>B2</b>`;
    },
  });
  // Punkt na brzegu kuli widać z diody pod kątem dwa razy mniejszym niż ze środka.
  chwytanie($("scena"), $("cel"), (p) => ustaw("kat", Math.atan2(p.x - D[0], Math.max(p.y - D[1], 1)) / RAD));
}

const ANIMACJA = { fizyka, start };
