// Dwa oporniki szeregowo, a trzeci równolegle do nich (maj 2024, zadanie 7). U w V, R w Ω, I w A.
const fizyka = {
  // Prądy w górnej i dolnej gałęzi oraz w amperomierzu; ``przerwa`` to uszkodzony opornik R1.
  prady(U, R1, R2, R3, przerwa = false) {
    const [gora, dolna] = [przerwa ? 0 : U / (R1 + R2), U / R3];
    return { gora, dolna, A: gora + dolna };
  },
  moc: (U, R) => (U * U) / R,
};

function start(element, dane) {
  const { widok } = dane;
  const [zdania, moc] = [widok === "zdania", widok === "moc"];
  const WYS = 322;
  const [XX, XY, G, S, D, Z] = [226, 524, 70, 126, 182, 282]; // węzły X i Y, gałęzie górna, środek i dolna, zaciski
  const suwaki = zdania ? { U: ["Napięcie <i>U</i>", 3, 12, 1], R1: [`Opór ${dol("ℛ", "1")}`, 5, 20, 1], R3: [`Opór ${dol("ℛ", "3")}`, 5, 20, 1] } : { U: ["Napięcie <i>U</i>", 3, 12, 1], R: ["Opór każdego opornika", 5, 20, 1] };
  const nazwy = Object.keys(suwaki);
  const wejscie = [[306, Z], [110, Z], [110, S], [XX, S]];
  const wyjscie = [[XY, S], [586, S], [586, Z], [390, Z]];
  const gora = [[XX, S], [XX, G], [XY, G], [XY, S]];
  const dolna = [[XX, S], [XX, D], [XY, D], [XY, S]];
  const [r1, r2, r3, i1, i2, i3, u1, u2, IA1, IA2, UXY] = [dol("ℛ", "1"), dol("ℛ", "2"), dol("ℛ", "3"), dol("I", "1"), dol("I", "2"), dol("I", "3"), dol("U", "1"), dol("U", "2"), dol("I", "A1"), dol("I", "A2"), dol("U", "XY")];
  const kropka = (x, y, n, dx) => `<circle cx="${x}" cy="${y}" r="6" fill="#1d2733"/><text x="${x + dx}" y="${y - 12}" text-anchor="middle" font-weight="600">${n}</text>`;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Obwód z trzema opornikami i amperomierzem">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path d="${[wejscie, wyjscie, gora, dolna].map(przewod).join("")}" fill="none" stroke="#1d2733" stroke-width="2.5"/>
      <g id="kropki" fill="${PRAD}"></g>
      <g id="caly">${opornikObwodu("o1", 310, G)}</g>
      <g id="pekniety" visibility="hidden"><rect x="268" y="${G - 18}" width="84" height="36" fill="#fff"/><path d="M272 ${G - 14}h28l8 9l-10 7l8 12h-34ZM348 ${G - 14}h-22l-8 10l10 8l-6 10h26Z" fill="#e9c46a" stroke="#1d2733" stroke-width="2"/></g>
      ${opornikObwodu("o2", 440, G)}${opornikObwodu("o3", 375, D)}
      <text x="310" y="${G + 7}" text-anchor="middle" id="n1">${ind("ℛ", "1")}</text><text x="440" y="${G + 7}" text-anchor="middle">${ind("ℛ", "2")}</text><text x="375" y="${D + 7}" text-anchor="middle">${ind("ℛ", "3")}</text>
      <text id="g1" x="310" y="${G - 24}" text-anchor="middle"></text><text id="g2" x="440" y="${G - 24}" text-anchor="middle"></text><text id="g3" x="375" y="${D + 38}" text-anchor="middle"></text>
      ${kropka(XX, S, "X", -18)}${kropka(XY, S, "Y", 18)}
      ${miernik(110, 204, "A")}<text id="nA" x="76" y="210" text-anchor="end"></text>
      <circle cx="312" cy="${Z}" r="7" fill="#fff" stroke="#1d2733" stroke-width="2.5"/><circle cx="384" cy="${Z}" r="7" fill="#fff" stroke="#1d2733" stroke-width="2.5"/><text id="nU" x="348" y="${Z + 7}" text-anchor="middle" font-style="italic">U</text>
    </svg></div>
    ${zdania ? "" : '<button id="przed">Obwód cały</button><button id="po">Przerwa w ℛ<sub>1</sub></button>'}
    <p class="podpis">${zdania ? `Napięcie 6\u00a0V i opory 10\u00a0Ω przyjęliśmy sami, bo zadanie jest na symbolach. W zadaniu wszystkie oporniki są jednakowe. Suwaki pokazują, co by było, gdyby ${r1} albo ${r3} był inny.` : "Napięcie 6\u00a0V i opór 10\u00a0Ω przyjęliśmy sami, bo zadanie jest na symbolach. Zmień je i sprawdź, czy odpowiedź od nich zależy."} Kropki pokazują prąd: im większe natężenie, tym szybciej płyną. Kierunek prądu wybraliśmy sami.</p>
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    ${zdania ? slupki([["s1", `Prąd w ${r1}`], ["s2", `Prąd w ${r3}`], ["s3", "Amperomierz"]]) : moc ? slupki([["s1", "Moc przed"], ["s2", "Moc po"]]) : slupki([["s1", `${IA1} (przed)`], ["s2", `${IA2} (po)`]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, przerwa, faza;
  const opory = () => (zdania ? [s.R1, dane.R, s.R3] : [s.R, s.R, s.R]);
  const A = (x) => `${liczba(x)} A`;
  function odnow() {
    opisz();
    sklejMagnes(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    odnow();
  }
  function wroc() {
    s = { U: dane.U, R: dane.R, R1: dane.R, R3: dane.R };
    przerwa = !zdania;
    faza = [0, 0, 0];
    odnow();
  }
  function opisz() {
    for (const n of nazwy) {
      $(n).value = s[n];
      $("w" + n).textContent = `${s[n]} ${n === "U" ? "V" : "Ω"}`;
    }
    const [R1, R2, R3] = opory();
    const p = fizyka.prady(s.U, R1, R2, R3, przerwa);
    $("caly").setAttribute("visibility", przerwa ? "hidden" : "visible");
    $("pekniety").setAttribute("visibility", przerwa ? "visible" : "hidden");
    $("n1").setAttribute("visibility", przerwa ? "hidden" : "visible");
    if (zdania) {
      $("g1").textContent = `${liczba(p.gora * R1, 1)} V`;
      $("g2").textContent = `${liczba(p.gora * R2, 1)} V`;
      $("g3").textContent = `${liczba(s.U, 1)} V`;
      $("nA").textContent = A(p.A);
      slupek(element, "s1", [[p.gora, PRAD]], 3.2, A(p.gora));
      slupek(element, "s2", [[p.dolna, SILY.g]], 3.2, A(p.dolna));
      slupek(element, "s3", [[p.gora, PRAD], [p.dolna, SILY.g]], 3.2, A(p.A));
      const zad = R1 === dane.R && R3 === dane.R;
      $("li0").innerHTML = zad ? `Jednakowe oporniki, jak w zadaniu: ${i1} = ${A(p.gora)}, ${i3} = ${A(p.dolna)}` : `<b>Oporniki nie są jednakowe</b>, więc to inny obwód niż w zadaniu. Odpowiedzi poniżej dotyczą obwodu z zadania`;
      $("li1").innerHTML = `Prąd z amperomierza rozdziela się w węźle X na dwie gałęzie: ${dol("I", "A")} = ${i1} + ${i3}. Zdanie 1. jest <b>fałszywe</b>`;
      $("li2").innerHTML = `Oporniki ${r1} i ${r2} są połączone szeregowo, więc płynie przez nie ten sam prąd. Mają równe opory, więc i równe napięcia: ${u1} = ${u2} = <i>U</i>/2. Zdanie 2. jest <b>prawdziwe</b>`;
      $("li3").innerHTML = `Na obu gałęziach jest to samo napięcie, ale górna ma opór 2<i>R</i>, a dolna <i>R</i>. W górnej płynie mniejszy prąd. Zdanie 3. jest <b>prawdziwe</b>`;
      return;
    }
    $("przed").setAttribute("aria-pressed", !przerwa);
    $("po").setAttribute("aria-pressed", przerwa);
    if (moc) {
      const P = fizyka.moc(s.U, s.R);
      $("g3").textContent = `${liczba(P, 1)} W`;
      $("o3").setAttribute("fill", `rgb(255,${Math.round(244 - 150 * Math.min(1, P / 15))},${Math.round(235 - 180 * Math.min(1, P / 15))})`);
      slupek(element, "s1", [[P, "#94a3b8"]], 30, `${liczba(P, 1)} W`);
      slupek(element, "s2", [[P, SILY.s]], 30, `${liczba(P, 1)} W`);
      $("li0").innerHTML = przerwa ? `Po przerwaniu górnej gałęzi prąd płynie tylko dolną, ale przez ${r3} tak samo jak przedtem` : `Przed przerwaniem prąd płynie obiema gałęziami. Kliknij „Przerwa w ℛ<sub>1</sub>” i patrz na ${r3}`;
      $("li1").innerHTML = `Zaciski X i Y są połączone wprost ze źródłem, bo amperomierz i przewody nie mają oporu. Dlatego ${UXY} = <i>U</i> = ${s.U} V przed przerwaniem i po nim`;
      $("li2").innerHTML = `Moc na ${r3}: <i>P</i> = ${UXY}<sup>2</sup>/<i>R</i> = (${s.U} V)<sup>2</sup>/${s.R} Ω = ${liczba(P, 1)} W. Ani napięcie, ani opór się nie zmieniły`;
      $("li3").innerHTML = `Moc jest <b>taka sama</b>, ponieważ napięcie między X i Y <b>się nie zmieniło</b>. Odpowiedź: <b>C1</b>`;
      return;
    }
    const [a, b] = [fizyka.prady(s.U, R1, R2, R3), fizyka.prady(s.U, R1, R2, R3, true)];
    $("nA").textContent = A(p.A);
    slupek(element, "s1", [[a.gora, PRAD], [a.dolna, SILY.g]], 3.8, A(a.A));
    slupek(element, "s2", [[b.dolna, SILY.g]], 3.8, A(b.A));
    $("li0").innerHTML = przerwa ? `Po przerwaniu amperomierz wskazuje <b>${A(b.A)}</b>. Został tylko prąd dolnej gałęzi` : `Przed przerwaniem amperomierz wskazuje <b>${A(a.A)}</b>: ${A(a.gora)} z górnej gałęzi i ${A(a.dolna)} z dolnej`;
    $("li1").innerHTML = `Przed: górna gałąź ma opór 2<i>R</i>, dolna <i>R</i>, więc ${IA1} = <i>U</i>/(2<i>R</i>) + <i>U</i>/<i>R</i> = 3<i>U</i>/(2<i>R</i>)`;
    $("li2").innerHTML = `Po: prąd płynie tylko przez ${r3}, więc ${IA2} = <i>U</i>/<i>R</i>`;
    $("li3").innerHTML = `${IA2}/${IA1} = ${A(b.A)}/${A(a.A)} = <b>2/3</b>. Napięcie i opór się upraszczają`;
  }
  function rysuj() {
    $("kropki").innerHTML = kropkiNaTrasie(wejscie, faza[2]) + kropkiNaTrasie(wyjscie, faza[2]) + (przerwa ? "" : kropkiNaTrasie(gora, faza[0])) + kropkiNaTrasie(dolna, faza[1]);
  }
  if (!zdania) for (const [id, x] of [["przed", false], ["po", true]]) $(id).addEventListener("click", () => { przerwa = x; odnow(); });
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    const p = fizyka.prady(s.U, ...opory(), przerwa);
    faza = [p.gora, p.dolna, p.A].map((i, k) => faza[k] + 75 * i * dt);
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
