// Cienka soczewka skupiająca. ``dane.widok`` wybiera to, co potrzebne w podpunkcie:
// "rodzaj" (jaki obraz), "ogniskowa" (równe wysokości obrazów) albo "konstrukcja" (odległości w jednostkach f).
const fizyka = {
  // Położenie obrazu z równania soczewki: y > 0 za soczewką (rzeczywisty), y < 0 przed nią (pozorny).
  obraz: (f, x) => (x === f ? Infinity : (x * f) / (x - f)),
  // Ile razy obraz jest wyższy od przedmiotu: |y|/x.
  powiekszenie: (f, x) => f / Math.abs(x - f),
  // Odległość przedmiotu, dla której obraz pozorny jest p razy wyższy.
  polozenie: (f, p) => f * (1 - 1 / p),
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const konstrukcja = dane.widok === "konstrukcja";
    const porownanie = dane.widok === "ogniskowa";
    // LX: soczewka, OY: oś optyczna, S: piksele na jednostkę odległości, H: wysokość strzałki.
    const [LX, OY, S, H] = konstrukcja ? [384, 204, 176, 62] : [262, 170, 5.9, 26];
    const WYS = konstrukcja ? 300 : 340;
    const KROK = konstrukcja ? 0.005 : 0.1;
    const ZAKRES = { x: konstrukcja ? [0.1, 0.65] : [2, 30], f: [5, 15], p: [1.2, 2.8] };
    const [WX, WY, SX, SY] = [46, 196, 18.6, 17.5]; // wykres: początek układu i skale
    const [POZORNY, RZECZYWISTY] = ["#c2410c", "#0f766e"];
    const przycisk = (id, i, x) => `<button id="${id}"><i>x</i><sub>${i}</sub> = ${liczba(x, 0)} cm</button>`;

    element.innerHTML = `
      <style>#scena text, #wykres text { font-size: 19px; } #scena text { paint-order: stroke; stroke: #eef5fa; stroke-width: 5px; stroke-linejoin: round; }</style>
      <div class="scena"><svg id="scena" viewBox="0 0 640 ${WYS}" role="img" aria-label="Bieg promieni przez soczewkę skupiającą i obraz strzałki">
        <rect width="640" height="${WYS}" fill="#eef5fa"/>
        <path d="M${LX} 10Q${LX + 26} ${OY} ${LX} ${2 * OY - 10}Q${LX - 26} ${OY} ${LX} 10Z" fill="#bfdbfe" stroke="#60a5fa" stroke-width="2"/>
        <path d="M0 ${OY}H640" stroke="#334155" stroke-width="2"/>
        <path id="linie" stroke="#64748b" stroke-width="1.5" stroke-dasharray="3 5"/>
        <g fill="none" stroke="#2563eb"><path id="przedluzenia" stroke-width="2" stroke-dasharray="7 6"/><path id="promienie" stroke-width="2.5"/>
          <path id="swiatlo" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 44"/></g>
        <g fill="#1d2733"><circle id="F1" cy="${OY}" r="5"/><circle id="F2" cy="${OY}" r="5"/></g>
        <text id="opisF1" y="${OY + 24}" text-anchor="end">F₁</text><text id="opisF2" y="${OY - 10}">F₂</text>
        <path id="obraz" stroke-width="5"/><text id="opisO" text-anchor="middle"></text><text id="podstawaO" text-anchor="middle" y="${OY + 24}" style="fill:#7c3aed"></text><text id="podstawaO2" text-anchor="middle" y="${OY + 24}" style="fill:${POZORNY}"></text>
        <path id="przedmiot" stroke="#7c3aed" fill="#7c3aed" stroke-width="5"/><text id="opisP" text-anchor="middle" style="fill:#7c3aed">P</text>
        <text id="uwaga" text-anchor="middle" font-weight="600"></text>
        <text id="opisL" ${konstrukcja ? 'x="58"' : 'x="632" text-anchor="end"'} y="${OY - H - 7}">${konstrukcja ? "l" : ""}</text><text id="opisL2" x="58"></text>
        <g id="raczka2" class="chwyt"${konstrukcja ? "" : ' visibility="hidden"'}><circle r="28" fill="transparent"/><circle r="13" fill="#334155"/><path d="M0 -8v16M-4 -4l4 -4l4 4M-4 4l4 4l4 -4" fill="none" stroke="#fff" stroke-width="2"/></g>
        <g id="raczka" class="chwyt"><rect x="-26" y="${-54 - H}" width="52" height="${H + 84}" fill="transparent"/><path d="M0 -52V0" stroke="#334155" stroke-width="1.5" stroke-dasharray="3 4"/>
          <circle r="14" fill="#334155"/><path d="M-9 0H9M-5 -4l-4 4l4 4M5 -4l4 4l-4 4" fill="none" stroke="#fff" stroke-width="2"/></g>
        <text id="opisX" y="${OY + 60}"></text>
      </svg></div>
      <p class="podpis">${
        konstrukcja
          ? "Przesuwaj strzałkę <i>OP</i> oraz linię <i>l</i>′ (uchwyt po lewej). Linie przerywane to przedłużenia promieni."
          : "Przesuwaj strzałkę <i>OP</i> i przeprowadź ją przez ognisko. Linie przerywane to przedłużenia promieni."
      }</p>
      ${konstrukcja ? "" : przycisk("d1", 1, dane.x1) + przycisk("d2", 2, dane.x2)}
      <div class="suwaki">${suwak("x", "Odległość strzałki <i>x</i>", ...ZAKRES.x, KROK)}${porownanie ? suwak("f", "Ogniskowa <i>f</i>", ...ZAKRES.f, 0.1) : ""}${konstrukcja ? suwak("p", "Wysokość <i>l</i>′ : wysokość <i>l</i>", ...ZAKRES.p, 0.01) : ""}</div>
      <ul class="wartosci">
        <li id="rodzaj"></li><li id="bieg"></li>
        ${porownanie ? '<li id="rownanie"></li><li id="razy"></li>' : ""}
      </ul>
      ${
        porownanie
          ? `<p class="podpis">Ile razy obraz jest wyższy od strzałki, zależnie od jej odległości <i>x</i> od soczewki</p>
      <svg id="wykres" viewBox="0 0 640 236" role="img" aria-label="Wykres powiększenia od odległości strzałki">
        <path d="M${WX} 8V${WY}H628" fill="none" stroke="#334155" stroke-width="2"/>
        ${[1, 5, 10].map((v) => `<path d="M${WX} ${WY - v * SY}H628" stroke="#d5dbe2" stroke-width="1.5"/><text x="${WX - 8}" y="${WY - v * SY + 6}" text-anchor="end">${v}</text>`).join("")}
        ${[20, 30].map((v) => `<text x="${WX + v * SX}" y="${WY + 24}" text-anchor="middle">${v}</text>`).join("")}<text x="${WX + 25 * SX}" y="${WY + 24}" text-anchor="middle">x, cm</text>
        <path id="osF" stroke="#334155" stroke-width="1.5" stroke-dasharray="6 5"/><text id="opisF" y="22"></text>
        <path id="galazP" fill="none" stroke="${POZORNY}" stroke-width="3"/><path id="galazR" fill="none" stroke="${RZECZYWISTY}" stroke-width="3"/>
        <g stroke="#1d2733"><path id="rzuty" fill="none" stroke-width="1.5" stroke-dasharray="3 4"/><g fill="#fff" stroke-width="3"><circle id="p1" r="7"/><circle id="p2" r="7"/></g></g>
        <text x="${WX + dane.x1 * SX}" y="${WY + 24}" text-anchor="middle">x₁</text><text x="${WX + dane.x2 * SX}" y="${WY + 24}" text-anchor="middle">x₂</text>
        <g id="teraz" class="chwyt"><circle r="28" fill="transparent"/><circle r="9" fill="#7c3aed" stroke="#fff" stroke-width="2"/></g>
        ${legenda(470, 30, [[POZORNY, "obraz pozorny"], [RZECZYWISTY, "rzeczywisty"]])}
      </svg>
      <ul class="wartosci"><li id="porownanie"></li><li id="wniosek"></li></ul>`
          : ""
      }
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let x, p, f, cel = null, droga = 0;

    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "x") [x, cel] = [+(Math.round(w / KROK) * KROK).toFixed(3), null];
      if (nazwa === "f") f = w;
      if (nazwa === "p") p = +w.toFixed(2);
      opisz();
    }
    function wroc() {
      ({ x, f, p } = dane);
      cel = null;
      opisz();
    }
    const odleglosc = (d) => (konstrukcja ? `${liczba(d)} <i>f</i> ` : `${liczba(d, 1)} cm`);

    function rysuj() {
      const y = fizyka.obraz(f, x);
      const wOgnisku = Math.abs(x - f) < 0.005 * f;
      const pozorny = x < f;
      const [px, gora] = [LX - x * S, OY - H];
      const [ox, oy] = [LX + y * S, OY + (H * y) / x]; // punkt P′
      const [fx1, fx2] = [LX - f * S, LX + f * S];

      // Promień równoległy do osi (dalej przez F₂) i promień przez środek soczewki.
      const DALEKO = 700;
      let promienie = `M${px} ${gora}H${LX}L${LX + DALEKO} ${gora + (H * DALEKO) / (f * S)}M${px} ${gora}L${LX + DALEKO} ${OY + (H * DALEKO) / (x * S)}`;
      let przedluzenia = "";
      if (pozorny && !wOgnisku) przedluzenia = `M${LX} ${gora}L${ox} ${oy}M${px} ${gora}L${ox} ${oy}`;
      if (konstrukcja) {
        // Promień, którego przedłużenie przechodzi przez F₁: za soczewką biegnie równolegle do osi.
        promienie += `M${px} ${gora}L${LX} ${oy}H${LX + DALEKO}`;
        przedluzenia += `M${fx1} ${OY}L${px} ${gora}M${LX} ${oy}H${ox}`;
      }
      $("promienie").setAttribute("d", promienie);
      $("swiatlo").setAttribute("d", promienie);
      $("przedluzenia").setAttribute("d", przedluzenia);

      strzalka($("przedmiot"), px, OY, 0, -H);
      $("opisP").setAttribute("x", px - (konstrukcja ? 22 : 15));
      $("opisP").setAttribute("y", gora + 6);
      const barwa = pozorny ? POZORNY : RZECZYWISTY;
      const widac = !wOgnisku && ox > 8 && ox < 632 && oy > 4 && oy < WYS - 4;
      strzalka($("obraz"), widac ? ox : 0, OY, 0, widac ? oy - OY : 0);
      $("obraz").setAttribute("stroke", barwa);
      $("obraz").setAttribute("fill", barwa);
      $("obraz").setAttribute("opacity", pozorny ? 0.75 : 1);
      $("opisO").textContent = widac ? "P′" : "";
      $("opisO").setAttribute("x", ogranicz(ox, 16, 624));
      $("opisO").setAttribute("y", pozorny ? oy - 8 : oy + 20);
      $("opisO").setAttribute("style", `fill:${barwa}`);
      $("uwaga").textContent = widac ? "" : wOgnisku ? "brak ostrego obrazu" : pozorny ? "← obraz poza rysunkiem" : "obraz poza rysunkiem →";
      $("uwaga").setAttribute("x", pozorny && !wOgnisku ? 124 : 512);
      $("uwaga").setAttribute("y", 96);

      for (const [id, miejsce] of [["F1", fx1], ["F2", fx2]]) {
        $(id).setAttribute("cx", miejsce);
        $("opis" + id).setAttribute("x", miejsce + (id === "F1" ? -5 : 5));
      }
      $("raczka").setAttribute("transform", `translate(${px} ${OY + 54})`);
      $("opisX").setAttribute("x", px < 160 ? px + 22 : px - 22);
      $("opisX").setAttribute("text-anchor", px < 160 ? "start" : "end");
      $("opisX").textContent = konstrukcja ? `x = ${liczba(x)} f` : `x = ${liczba(x, 1)} cm`;
      if (konstrukcja) {
        const y2 = OY - H * p;
        $("linie").setAttribute("d", `M48 ${gora}H640M48 ${y2}H640`);
        $("raczka2").setAttribute("transform", `translate(24 ${y2})`);
        $("opisL2").setAttribute("y", y2 - 7);
        $("opisL2").textContent = "l′";
        $("podstawaO").textContent = "O";
        $("podstawaO").setAttribute("x", px + 17);
        $("podstawaO2").textContent = px - ox > 30 ? "O′" : "";
        $("podstawaO2").setAttribute("x", ox + 19);
      }
      if (porownanie) {
        // Wysokość obrazu przy x₁ po obu stronach osi: obraz przy x₂ sięga jej tylko dla szukanej ogniskowej.
        const w = H * fizyka.powiekszenie(f, dane.x1);
        const miesciSie = w < OY - 24;
        $("linie").setAttribute("d", miesciSie ? `M0 ${OY - w}H640M0 ${OY + w}H640` : "");
        $("opisL").textContent = miesciSie ? "wysokość obrazu przy x₁" : "";
        $("opisL").setAttribute("y", OY - w - 8);
      }
    }

    function rysujWykres() {
      const wx = (d) => WX + d * SX;
      const wy = (r) => WY - Math.min(r, 10.7) * SY;
      const galaz = (od, do_) => {
        const punkty = [];
        for (let i = 0; i <= 160; i++) {
          const d = od + ((do_ - od) * i) / 160;
          if (fizyka.powiekszenie(f, d) <= 10.7) punkty.push(`${wx(d).toFixed(1)} ${wy(fizyka.powiekszenie(f, d)).toFixed(1)}`);
        }
        return "M" + punkty.join("L");
      };
      $("galazP").setAttribute("d", galaz(0, f));
      $("galazR").setAttribute("d", galaz(f, 30));
      $("osF").setAttribute("d", `M${wx(f)} 8V${WY}`);
      $("opisF").setAttribute("x", wx(f) + 8);
      $("opisF").textContent = "f";
      const [r1, r2] = [fizyka.powiekszenie(f, dane.x1), fizyka.powiekszenie(f, dane.x2)];
      $("rzuty").setAttribute("d", `M${wx(dane.x1)} ${WY}V${wy(r1)}H${WX}M${wx(dane.x2)} ${WY}V${wy(r2)}H${WX}`);
      for (const [id, d, r] of [["p1", dane.x1, r1], ["p2", dane.x2, r2]]) {
        $(id).setAttribute("cx", wx(d));
        $(id).setAttribute("cy", wy(r));
      }
      $("teraz").setAttribute("transform", `translate(${wx(x)} ${wy(fizyka.powiekszenie(f, x))})`);
      const opis = (d, i, r) => `<i>x</i><sub>${i}</sub> = ${liczba(d, 0)} cm: <b>${r > 1000 ? "brak obrazu" : liczba(r) + " razy"}</b>`;
      $("porownanie").innerHTML = `${opis(dane.x1, 1, r1)}, ${opis(dane.x2, 2, r2)}`;
      $("wniosek").innerHTML =
        Math.abs(r1 - r2) < 0.005
          ? `Obrazy mają tę samą wysokość, więc <i>f</i> = <b>${liczba(f, 1)} cm</b>, dokładnie w połowie między <i>x</i><sub>1</sub> i <i>x</i><sub>2</sub>`
          : "Obrazy mają różne wysokości, więc to nie jest szukana ogniskowa";
    }

    function opisz() {
      const y = fizyka.obraz(f, x);
      const r = fizyka.powiekszenie(f, x);
      const wOgnisku = Math.abs(x - f) < 0.005 * f;
      const pozorny = x < f;
      $("x").value = x;
      $("wx").innerHTML = odleglosc(x);
      if (porownanie) {
        $("f").value = f;
        $("wf").textContent = liczba(f, 1) + " cm";
      }
      if (konstrukcja) {
        $("p").value = p;
        $("wp").textContent = liczba(p);
        const roznica = x - fizyka.polozenie(f, p);
        $("rodzaj").innerHTML =
          Math.abs(roznica) <= KROK
            ? `<i>P</i>′ leży na linii <i>l</i>′, więc to szukane położenie: <b><i>x</i> = ${odleglosc(x)}</b>, <b>|<i>y</i>| = ${odleglosc(-y)}</b>`
            : `<i>P</i>′ leży ${roznica > 0 ? "nad linią <i>l</i>′: <b>przysuń strzałkę do soczewki</b>" : "pod linią <i>l</i>′: <b>odsuń strzałkę od soczewki</b>"}`;
        $("bieg").innerHTML = "Promień biegnący po linii <i>l</i> za soczewką zawsze przechodzi przez <i>F</i><sub>2</sub>, więc <i>P</i>′ porusza się tylko po jego przedłużeniu";
      } else {
        const wielkosc = Math.abs(r - 1) < 0.005 ? "tej samej wysokości" : r > 1 ? "powiększony" : "pomniejszony";
        $("rodzaj").innerHTML = wOgnisku
          ? "Strzałka w ognisku: <b>brak ostrego obrazu</b>"
          : pozorny
            ? "Strzałka bliżej niż ognisko: obraz <b>pozorny</b>, <b>prosty</b>, powiększony"
            : `Strzałka dalej niż ognisko: obraz <b>rzeczywisty</b>, <b>odwrócony</b>, ${wielkosc}`;
        $("bieg").textContent = wOgnisku
          ? "Promienie z punktu P biegną za soczewką równolegle, więc nigdzie się nie przecinają"
          : pozorny
            ? "Promienie z punktu P za soczewką się rozchodzą; w P′ przecinają się tylko ich przedłużenia"
            : "Promienie z punktu P za soczewką schodzą się w P′, dlatego obraz widać na ekranie";
      }
      if (porownanie) {
        $("rownanie").innerHTML = wOgnisku
          ? "1/<i>f</i> = 1/<i>x</i>, więc 1/|<i>y</i>| = 0"
          : `1/<i>f</i> = 1/<i>x</i> ${pozorny ? "−" : "+"} 1/|<i>y</i>|, więc |<i>y</i>| = <b>${liczba(Math.abs(y), 1)} cm</b>`;
        $("razy").innerHTML = wOgnisku ? "Powiększenie rośnie bez ograniczeń" : `Powiększenie |<i>y</i>|/<i>x</i> = <b>${liczba(r)}</b>`;
        rysujWykres();
      }
      rysuj();
    }

    chwytanie($("scena"), $("raczka"), (q) => ustaw("x", (LX - q.x) / S));
    chwytanie($("scena"), $("raczka2"), (q) => ustaw("p", (OY - q.y) / H));
    if (porownanie) chwytanie($("wykres"), $("teraz"), (q) => ustaw("x", (q.x - WX) / SX));
    const stan = sterowanie(element, ["x", ...(porownanie ? ["f"] : []), ...(konstrukcja ? ["p"] : [])], ustaw, wroc);
    if (!konstrukcja) {
      $("d1").addEventListener("click", () => (cel = dane.x1));
      $("d2").addEventListener("click", () => (cel = dane.x2));
    }
    wroc();
    // Kropki płyną wzdłuż promieni; po wyborze x₁ albo x₂ strzałka przesuwa się płynnie przez ognisko.
    petla((dt) => {
      if (!stan.stoi) droga += 90 * dt;
      $("swiatlo").setAttribute("stroke-dashoffset", -droga);
      if (cel === null) return;
      const krok = stan.stoi ? Infinity : 3 * dt;
      x = Math.abs(cel - x) <= krok ? cel : x + Math.sign(cel - x) * krok;
      if (x === cel) cel = null;
      opisz();
    });
  },
};
