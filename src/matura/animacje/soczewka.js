// Jedna cienka soczewka i obraz strzałki. ``dane.widok`` wybiera w tabeli WIDOKI to, co potrzebne w podpunkcie.
const fizyka = {
  // Położenie obrazu z równania soczewki: y > 0 za soczewką (rzeczywisty), y < 0 przed nią (pozorny).
  obraz: (f, x) => (x === f ? Infinity : (x * f) / (x - f)),
  // Ile razy obraz jest wyższy od przedmiotu: |y|/x.
  powiekszenie: (f, x) => Math.abs(f) / Math.abs(x - f),
  // Odległość przedmiotu, dla której obraz pozorny jest p razy wyższy.
  polozenie: (f, p) => f * (1 - 1 / p),
  // Ogniskowa, przy której obraz przedmiotu z odległości x jest p razy wyższy: pozorny albo rzeczywisty.
  ogniskowa: (x, p, pozorny) => (p * x) / (pozorny ? p - 1 : p + 1),
};

// uklad: położenie soczewki i osi, piksele na jednostkę odległości, wysokość strzałki i wysokość rysunku.
// Bez pola ``cm`` odległości są w jednostkach f. ``trzy``: rysuj także promień przez F₁.
// ``wykres``: zmienna na osi poziomej wykresu powiększenia i jej największa wartość.
const WIDOKI = {
  // Jaki obraz powstaje; ogniskowa nie jest podana, bo to wynik następnego podpunktu.
  rodzaj: { uklad: [262, 170, 5.9, 26, 340], x: [2, 30], krok: 0.1, cm: true },
  // Równe wysokości obrazów przy x₁ i x₂.
  ogniskowa: { uklad: [262, 170, 5.9, 26, 340], x: [2, 30], krok: 0.1, cm: true, f: [5, 15], krokF: 0.1, wykres: ["x", 30] },
  // Szukanie OP i O′P′ z wysokości linii l i l′.
  konstrukcja: { uklad: [384, 204, 176, 62, 300], x: [0.1, 0.65], krok: 0.005, trzy: true, p: [1.2, 2.8], podstawy: ["O", "O′"] },
  // Gdzie postawić przedmiot, żeby soczewka działała jak lupa.
  lupa: { uklad: [345, 170, 135, 42, 340], x: [0.2, 1.9], krok: 0.01, trzy: true },
  // Ogniskowa z odległości i powiększenia p.
  powiekszenie: { uklad: [320, 170, 9, 26, 340], x: [2, 14], krok: 0.2, cm: true, f: [3, 15], krokF: 0.05, wykres: ["f", 15], nazwy: ["znaczek", "obraz"] },
  // Rodzaj soczewki rozpoznany po obrazie.
  typ: { uklad: [226, 160, 118, 60, 340], x: [0.2, 1.7], krok: 0.01, nazwy: ["B", "B′"], podstawy: ["A", "A′"] },
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const W = WIDOKI[dane.widok];
    const [konstrukcja, porownanie, znaczek, typ, lupa] = ["konstrukcja", "ogniskowa", "powiekszenie", "typ", "lupa"].map((w) => dane.widok === w);
    const [LX, OY, S, H, WYS] = W.uklad;
    const [NAZWA, NAZWA2] = W.nazwy || ["P", "P′"];
    const [PRZEDMIOT, DOPELNIACZ] = znaczek ? ["Znaczek", "znaczka"] : typ ? ["Przedmiot", "przedmiotu"] : ["Strzałka", "strzałki"];
    const [SKAD, GDZIE] = znaczek ? ["z góry znaczka", "u góry obrazu"] : [`z punktu ${NAZWA}`, `w ${NAZWA2}`];
    const [POZORNY, RZECZYWISTY] = ["#c2410c", "#0f766e"];
    // Wykres: zmienna, początek układu i skale.
    const [ZMIENNA, WMAX] = W.wykres || [];
    const [WX, WY, SX, SY] = [46, 196, 558 / WMAX, 17.5];
    const wx = (t) => WX + t * SX;
    const wy = (r) => WY - Math.min(r, 10.7) * SY;
    const przycisk = (id, i, x) => `<button id="${id}"><i>x</i><sub>${i}</sub> = ${liczba(x, 0)} cm</button>`;
    const podzialka = (t, opis) => `<text x="${wx(t)}" y="${WY + 24}" text-anchor="middle">${opis}</text>`;

    const wykres = () => `
      <p class="podpis">Ile razy obraz jest wyższy od ${DOPELNIACZ}, zależnie od ${znaczek ? "ogniskowej <i>f</i>" : "jej odległości <i>x</i> od soczewki"}</p>
      <svg id="wykres" class="duzy" viewBox="0 0 640 236" role="img" aria-label="Wykres powiększenia">
        <path d="M${WX} 8V${WY}H628" fill="none" stroke="#334155" stroke-width="2"/>
        ${[1, 5, 10].map((v) => `<path d="M${WX} ${wy(v)}H628" stroke="#d5dbe2" stroke-width="1.5"/><text x="${WX - 8}" y="${wy(v) + 6}" text-anchor="end">${v}</text>`).join("")}
        ${
          znaczek
            ? podzialka(5, "5") + podzialka(7.5, "7,5") + podzialka(10, "10") + podzialka(12.5, "f, cm") + podzialka(15, "15")
            : podzialka(dane.x1, "x₁") + podzialka(dane.x2, "x₂") + podzialka(20, "20") + podzialka(25, "x, cm") + podzialka(30, "30")
        }
        <path id="osF" stroke="#334155" stroke-width="1.5" stroke-dasharray="6 5"/><text id="opisF" y="22"></text>
        <path id="galazP" fill="none" stroke="${POZORNY}" stroke-width="3"/><path id="galazR" fill="none" stroke="${RZECZYWISTY}" stroke-width="3"/>
        <g stroke="#1d2733"><path id="rzuty" fill="none" stroke-width="1.5" stroke-dasharray="3 4"/><g fill="#fff" stroke-width="3"><circle id="p1" r="7"/><circle id="p2" r="7"/></g></g>
        <g id="teraz" class="chwyt"><circle r="28" fill="transparent"/><circle r="9" fill="#7c3aed" stroke="#fff" stroke-width="2"/></g>
        ${legenda(470, 30, [[POZORNY, "obraz pozorny"], [RZECZYWISTY, "rzeczywisty"]])}
      </svg>
      <ul class="wartosci">${porownanie ? '<li id="porownanie"></li>' : ""}<li id="wniosek"></li></ul>`;

    element.innerHTML = `
      <div class="scena"><svg id="scena" class="optyka" viewBox="0 0 640 ${WYS}" role="img" aria-label="Bieg promieni przez soczewkę i obraz ${DOPELNIACZ}">
        <rect width="640" height="${WYS}" fill="#eef5fa"/>
        <path id="soczewka" fill="#bfdbfe" stroke="#60a5fa" stroke-width="2"/>
        <path d="M0 ${OY}H640" stroke="#334155" stroke-width="2"/>
        <path id="linie" stroke="#64748b" stroke-width="1.5" stroke-dasharray="3 5"/>
        <g fill="none" stroke="#2563eb"><path id="przedluzenia" stroke-width="2" stroke-dasharray="7 6"/><path id="promienie" stroke-width="2.5"/>
          <path id="swiatlo" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 44"/></g>
        <g fill="#1d2733"><circle id="F1" cy="${OY}" r="5"/><circle id="F2" cy="${OY}" r="5"/></g>
        <text id="opisF1" y="${OY + 24}" text-anchor="end">F₁</text><text id="opisF2" y="${OY - 10}">F₂</text>
        <path id="obraz" stroke-width="5"/><text id="opisO" text-anchor="middle"></text>
        <text id="podstawaO" text-anchor="middle" y="${OY + 24}" style="fill:#7c3aed"></text><text id="podstawaO2" text-anchor="middle"></text>
        <path id="przedmiot" stroke="#7c3aed" fill="#7c3aed" stroke-width="5"/><text id="opisP" text-anchor="end" style="fill:#7c3aed">${NAZWA}</text>
        <text id="uwaga" text-anchor="middle" font-weight="600"></text>
        <text id="opisL" ${konstrukcja ? 'x="58"' : 'x="632" text-anchor="end"'} y="${OY - H - 7}">${konstrukcja ? "l" : ""}</text><text id="opisL2" x="58"></text>
        <g id="raczka2" class="chwyt"${konstrukcja ? "" : ' visibility="hidden"'}><circle r="28" fill="transparent"/><circle r="13" fill="#334155"/><path d="M0 -8v16M-4 -4l4 -4l4 4M-4 4l4 4l4 -4" fill="none" stroke="#fff" stroke-width="2"/></g>
        <g id="raczka" class="chwyt"><rect x="-26" y="${-54 - H}" width="52" height="${H + 84}" fill="transparent"/><path d="M0 -52V0" stroke="#334155" stroke-width="1.5" stroke-dasharray="3 4"/>
          <circle r="14" fill="#334155"/><path d="M-9 0H9M-5 -4l-4 4l4 4M5 -4l4 4l-4 4" fill="none" stroke="#fff" stroke-width="2"/></g>
        <text id="opisX" y="${OY + 60}"></text>
      </svg></div>
      <p class="podpis">${
        {
          konstrukcja: "Przesuwaj strzałkę <i>OP</i> oraz linię <i>l</i>′ (uchwyt po lewej).",
          lupa: "Przesuwaj strzałkę P i sprawdź, gdzie soczewka działa jak lupa.",
          powiekszenie: "Zmieniaj ogniskową, aż obraz będzie prosty i sięgnie górnej linii. Znaczek też można przesuwać.",
          typ: "Przesuwaj przedmiot <i>AB</i> i zmień rodzaj soczewki.",
        }[dane.widok] || "Przesuwaj strzałkę <i>OP</i> i przeprowadź ją przez ognisko."
      } Linie przerywane to przedłużenia promieni.</p>
      ${dane.x1 ? przycisk("d1", 1, dane.x1) + przycisk("d2", 2, dane.x2) : ""}
      ${typ ? '<button id="skupia">Soczewka skupiająca</button><button id="rozprasza">Soczewka rozpraszająca</button>' : ""}
      <div class="suwaki">${suwak("x", `Odległość ${DOPELNIACZ} <i>x</i>`, ...W.x, W.krok)}${W.f ? suwak("f", "Ogniskowa <i>f</i>", ...W.f, W.krokF) : ""}${W.p ? suwak("p", "Wysokość <i>l</i>′ : wysokość <i>l</i>", ...W.p, 0.01) : ""}</div>
      <ul class="wartosci">
        <li id="rodzaj"></li><li id="bieg"></li>
        ${W.f ? '<li id="rownanie"></li>' : ""}${W.f || lupa ? '<li id="razy"></li>' : ""}${typ || lupa ? '<li id="wniosek"></li>' : ""}
      </ul>
      ${W.wykres ? wykres() : ""}
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);
    let x, p, f, cel = null, droga = 0;

    const zaokraglij = (w, krok) => +(Math.round(w / krok) * krok).toFixed(3);
    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...W[nazwa]);
      if (nazwa === "x") [x, cel] = [zaokraglij(w, W.krok), null];
      if (nazwa === "f") f = zaokraglij(w, W.krokF);
      if (nazwa === "p") p = zaokraglij(w, 0.01);
      opisz();
    }
    function wroc() {
      ({ x, f, p } = dane);
      cel = null;
      opisz();
    }
    const odleglosc = (d) => (W.cm ? `${liczba(d, 1)} cm` : `${liczba(d)} <i>f</i>\u2009`);
    const ustawNapis = (id, tekst, x0, y0, barwa) => {
      $(id).textContent = tekst;
      $(id).setAttribute("x", x0);
      $(id).setAttribute("y", y0);
      if (barwa) $(id).setAttribute("style", `fill:${barwa}`);
    };
    const wOgnisku = () => Math.abs(x - f) < 0.005 * f;

    function rysuj() {
      const y = fizyka.obraz(f, x);
      const pozorny = y < 0;
      const rozprasza = f < 0;
      const [px, gora] = [LX - x * S, OY - H];
      const [ox, oy] = [LX + y * S, OY + (H * y) / x]; // górny punkt obrazu
      const [fx1, fx2] = [LX - Math.abs(f) * S, LX + Math.abs(f) * S];

      const DOL = 2 * OY - 10;
      $("soczewka").setAttribute(
        "d",
        rozprasza
          ? `M${LX - 17} 10Q${LX + 5} ${OY} ${LX - 17} ${DOL}H${LX + 17}Q${LX - 5} ${OY} ${LX + 17} 10Z`
          : `M${LX} 10Q${LX + 26} ${OY} ${LX} ${DOL}Q${LX - 26} ${OY} ${LX} 10Z`
      );

      // Promień równoległy do osi (dalej przez F₂ albo jakby z F₁) i promień przez środek soczewki.
      const DALEKO = 700;
      let promienie = `M${px} ${gora}H${LX}L${LX + DALEKO} ${gora + (H * DALEKO) / (f * S)}M${px} ${gora}L${LX + DALEKO} ${OY + (H * DALEKO) / (x * S)}`;
      let przedluzenia = "";
      if (rozprasza) przedluzenia = `M${LX} ${gora}L${fx1} ${OY}`;
      else if (pozorny && !wOgnisku()) przedluzenia = `M${LX} ${gora}L${ox} ${oy}M${px} ${gora}L${ox} ${oy}`;
      if (W.trzy && !wOgnisku()) {
        // Promień, który (lub którego przedłużenie) przechodzi przez F₁: za soczewką biegnie równolegle do osi.
        promienie += `M${px} ${gora}L${LX} ${oy}H${LX + DALEKO}`;
        if (pozorny) przedluzenia += `M${fx1} ${OY}L${px} ${gora}M${LX} ${oy}H${ox}`;
      }
      $("promienie").setAttribute("d", promienie);
      $("swiatlo").setAttribute("d", promienie);
      $("przedluzenia").setAttribute("d", przedluzenia);

      strzalka($("przedmiot"), px, OY, 0, -H);
      $("opisP").setAttribute("x", px - (konstrukcja || lupa ? 15 : 9));
      $("opisP").setAttribute("y", znaczek ? OY - 7 : gora + 6);
      const barwa = pozorny ? POZORNY : RZECZYWISTY;
      const widac = !wOgnisku() && ox > 8 && ox < 632 && oy > 4 && oy < WYS - 4;
      strzalka($("obraz"), widac ? ox : 0, OY, 0, widac ? oy - OY : 0);
      $("obraz").setAttribute("stroke", barwa);
      $("obraz").setAttribute("fill", barwa);
      $("obraz").setAttribute("opacity", pozorny ? 0.75 : 1);
      const pol = znaczek ? 28 : 16;
      ustawNapis("opisO", widac ? NAZWA2 : "", ogranicz(ox, pol, 640 - pol), pozorny ? oy - 8 : oy + 20, barwa);
      const zLewej = pozorny && !wOgnisku();
      ustawNapis("uwaga", widac ? "" : wOgnisku() ? "brak ostrego obrazu" : zLewej ? "← obraz poza rysunkiem" : "obraz poza rysunkiem →", zLewej ? 124 : 512, 96);

      for (const [id, miejsce] of [["F1", fx1], ["F2", fx2]]) {
        $(id).setAttribute("cx", miejsce);
        $("opis" + id).setAttribute("x", miejsce + (id === "F1" ? -5 : 5));
      }
      $("raczka").setAttribute("transform", `translate(${px} ${OY + 54})`);
      $("opisX").setAttribute("text-anchor", px < 160 ? "start" : "end");
      ustawNapis("opisX", W.cm ? `x = ${liczba(x, 1)} cm` : `x = ${liczba(x)} f`, px < 160 ? px + 22 : px - 22, OY + 60);
      if (W.podstawy) {
        ustawNapis("podstawaO", W.podstawy[0], px + 17, OY + 24);
        ustawNapis("podstawaO2", widac && Math.abs(px - ox) > 30 ? W.podstawy[1] : "", ox + 19, pozorny ? OY + 24 : OY - 10, barwa);
      }
      if (konstrukcja) {
        const y2 = OY - H * p;
        $("linie").setAttribute("d", `M48 ${gora}H640M48 ${y2}H640`);
        $("raczka2").setAttribute("transform", `translate(24 ${y2})`);
        ustawNapis("opisL2", "l′", 58, y2 - 7);
      }
      if (porownanie || znaczek) {
        // Wysokość, której ma sięgnąć obraz, po obu stronach osi: ta sama co przy x₁ albo podana w zadaniu.
        const w = H * (znaczek ? dane.p : fizyka.powiekszenie(f, dane.x1));
        const miesciSie = w < OY - 24;
        $("linie").setAttribute("d", miesciSie ? `M0 ${OY - w}H640M0 ${OY + w}H640` : "");
        ustawNapis("opisL", miesciSie ? (znaczek ? `${dane.p} razy wyżej niż znaczek` : "wysokość obrazu przy x₁") : "", 632, OY - w - 8);
      }
    }

    function rysujWykres() {
      const r = (t) => (ZMIENNA === "x" ? fizyka.powiekszenie(f, t) : fizyka.powiekszenie(t, x));
      const biegun = ZMIENNA === "x" ? f : x;
      const galaz = (od, do_) => {
        const punkty = [];
        for (let i = 0; i <= 160; i++) {
          const t = od + ((do_ - od) * i) / 160;
          if (r(t) <= 10.7) punkty.push(`${wx(t).toFixed(1)} ${wy(r(t)).toFixed(1)}`);
        }
        return "M" + punkty.join("L");
      };
      $(ZMIENNA === "x" ? "galazP" : "galazR").setAttribute("d", galaz(0, biegun));
      $(ZMIENNA === "x" ? "galazR" : "galazP").setAttribute("d", galaz(biegun, WMAX));
      $("osF").setAttribute("d", `M${wx(biegun)} 8V${WY}`);
      ustawNapis("opisF", ZMIENNA === "x" ? "f" : "x", wx(biegun) + 8, 22);
      $("teraz").setAttribute("transform", `translate(${wx(ZMIENNA === "x" ? x : f)} ${wy(fizyka.powiekszenie(f, x))})`);
      const punkty = znaczek ? [true, false].map((pozorny) => fizyka.ogniskowa(x, dane.p, pozorny)) : [dane.x1, dane.x2];
      $("rzuty").setAttribute("d", punkty.map((t) => `M${wx(t)} ${WY}V${wy(r(t))}H${WX}`).join(""));
      punkty.forEach((t, i) => {
        $("p" + (i + 1)).setAttribute("cx", t > WMAX ? -99 : wx(t));
        $("p" + (i + 1)).setAttribute("cy", wy(r(t)));
      });
    }

    function opisz() {
      const y = fizyka.obraz(f, x);
      const r = fizyka.powiekszenie(f, x);
      const pozorny = y < 0;
      $("x").value = x;
      $("wx").innerHTML = odleglosc(x);
      if (W.f) {
        $("f").value = f;
        $("wf").textContent = `${liczba(f, znaczek ? 2 : 1)} cm`;
        $("rownanie").innerHTML = wOgnisku()
          ? "1/<i>f</i> = 1/<i>x</i>, więc 1/|<i>y</i>| = 0"
          : `1/<i>f</i> = 1/<i>x</i> ${pozorny ? "−" : "+"} 1/|<i>y</i>|, więc |<i>y</i>| = <b>${liczba(Math.abs(y), 1)} cm</b>`;
      }
      if (W.f || lupa) $("razy").innerHTML = wOgnisku() ? "Powiększenie rośnie bez ograniczeń" : `Powiększenie |<i>y</i>|/<i>x</i> = <b>${liczba(r)}</b>`;
      if (typ) for (const [id, wybrana] of [["skupia", f > 0], ["rozprasza", f < 0]]) $(id).setAttribute("aria-pressed", wybrana);

      const wielkosc = Math.abs(r - 1) < 0.005 ? "tej samej wysokości" : r > 1 ? "powiększony" : "pomniejszony";
      if (konstrukcja) {
        $("p").value = p;
        $("wp").textContent = liczba(p);
        const roznica = x - fizyka.polozenie(f, p);
        $("rodzaj").innerHTML =
          Math.abs(roznica) <= W.krok
            ? `<i>P</i>′ leży na linii <i>l</i>′, więc to szukane położenie: <b><i>x</i> = ${odleglosc(x)}</b>, <b>|<i>y</i>| = ${odleglosc(-y)}</b>`
            : `<i>P</i>′ leży ${roznica > 0 ? "nad linią <i>l</i>′: <b>przysuń strzałkę do soczewki</b>" : "pod linią <i>l</i>′: <b>odsuń strzałkę od soczewki</b>"}`;
        $("bieg").innerHTML = "Promień biegnący po linii <i>l</i> za soczewką zawsze przechodzi przez <i>F</i><sub>2</sub>, więc <i>P</i>′ porusza się tylko po jego przedłużeniu";
      } else {
        $("rodzaj").innerHTML = wOgnisku()
          ? `${PRZEDMIOT} w ognisku: <b>brak ostrego obrazu</b>`
          : f < 0
            ? "Soczewka rozpraszająca: obraz zawsze <b>pozorny</b>, <b>prosty</b>, pomniejszony"
            : pozorny
              ? `${PRZEDMIOT} bliżej niż ognisko: obraz <b>pozorny</b>, <b>prosty</b>, powiększony`
              : `${PRZEDMIOT} dalej niż ognisko: obraz <b>rzeczywisty</b>, <b>odwrócony</b>, ${wielkosc}`;
        $("bieg").textContent = wOgnisku()
          ? `Promienie ${SKAD} biegną za soczewką równolegle, więc nigdzie się nie przecinają`
          : pozorny
            ? `Promienie ${SKAD} za soczewką się rozchodzą; ${GDZIE} przecinają się tylko ich przedłużenia`
            : `Promienie ${SKAD} za soczewką schodzą się ${GDZIE}, dlatego obraz widać na ekranie`;
      }
      if (lupa) $("wniosek").innerHTML = pozorny ? "Tak działa <b>lupa</b>: strzałka stoi między F₁ a soczewką" : wOgnisku() ? "To granica działania lupy" : "To już nie jest lupa, bo obraz jest odwrócony";
      if (typ)
        $("wniosek").innerHTML =
          pozorny
            ? `W zadaniu obraz jest odwrócony, więc ${f < 0 ? "soczewka S <b>nie jest rozpraszająca</b>" : "przedmiot <b>nie stoi bliżej niż ognisko</b>"}`
            : Math.abs(r - dane.p) < 0.03
              ? `Taki obraz jak w zadaniu: <b>odwrócony i ${dane.p} razy wyższy</b> od przedmiotu`
              : `W zadaniu obraz jest ${dane.p} razy wyższy od przedmiotu${wOgnisku() ? "" : `, a ten <b>${liczba(r)} razy</b>`}`;
      if (porownanie) {
        const [r1, r2] = [fizyka.powiekszenie(f, dane.x1), fizyka.powiekszenie(f, dane.x2)];
        const opis = (d, i, ile) => `<i>x</i><sub>${i}</sub> = ${liczba(d, 0)} cm: <b>${ile > 1000 ? "brak obrazu" : liczba(ile) + " razy"}</b>`;
        $("porownanie").innerHTML = `${opis(dane.x1, 1, r1)}, ${opis(dane.x2, 2, r2)}`;
        $("wniosek").innerHTML =
          Math.abs(r1 - r2) < 0.005
            ? `Obrazy mają tę samą wysokość, więc <i>f</i> = <b>${liczba(f, 1)} cm</b>, dokładnie w połowie między <i>x</i><sub>1</sub> i <i>x</i><sub>2</sub>`
            : "Obrazy mają różne wysokości, więc to nie jest szukana ogniskowa";
      }
      if (znaczek) {
        const trafiony = Math.abs(f - fizyka.ogniskowa(x, dane.p, pozorny)) < 0.03;
        $("wniosek").innerHTML = !trafiony
          ? `Obraz ma być ${dane.p} razy wyższy od znaczka${wOgnisku() ? "" : `, a jest <b>${liczba(r)} razy</b>`}`
          : pozorny
            ? `Obraz jest prosty i ${dane.p} razy wyższy, więc <i>f</i> = <b>${liczba(f, 2)} cm</b>`
            : `Obraz jest ${dane.p} razy wyższy, ale <b>odwrócony</b>. W zadaniu jest prosty, dlatego w równaniu musi być minus`;
      }
      if (W.wykres) rysujWykres();
      rysuj();
    }

    chwytanie($("scena"), $("raczka"), (q) => ustaw("x", (LX - q.x) / S));
    chwytanie($("scena"), $("raczka2"), (q) => ustaw("p", (OY - q.y) / H));
    if (W.wykres) chwytanie($("wykres"), $("teraz"), (q) => ustaw(ZMIENNA, (q.x - WX) / SX));
    const stan = sterowanie(element, ["x", "f", "p"].filter((n) => W[n]), ustaw, wroc);
    if (dane.x1) {
      $("d1").addEventListener("click", () => (cel = dane.x1));
      $("d2").addEventListener("click", () => (cel = dane.x2));
    }
    if (typ)
      for (const [id, znak] of [["skupia", 1], ["rozprasza", -1]])
        $(id).addEventListener("click", () => {
          f = znak * dane.f;
          opisz();
        });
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
