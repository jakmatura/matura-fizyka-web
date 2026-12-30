// Skrzynia na pochylni. Kąty w radianach; x i v wzdłuż pochylni, dodatnie w dół.
const fizyka = {
  katGraniczny: (mu) => Math.atan(mu),
  przyspieszenie: (alfa, mu) => G * (Math.sin(alfa) - mu * Math.cos(alfa)),
  predkosc: (alfa, mu, s) => Math.sqrt(2 * s * fizyka.przyspieszenie(alfa, mu)),
  rusza: (alfa, mu) => fizyka.przyspieszenie(alfa, mu) > 1e-9,
  // Tarcie statyczne dopasowuje się do składowej ciężaru, kinetyczne jest największe możliwe.
  tarcie: (m, alfa, mu, v) =>
    v > 0 || fizyka.rusza(alfa, mu) ? mu * m * G * Math.cos(alfa) : m * G * Math.sin(alfa),
  krok(x, v, alfa, mu, dt) {
    const a = v > 0 || fizyka.rusza(alfa, mu) ? fizyka.przyspieszenie(alfa, mu) : 0;
    const nowa = Math.max(0, v + a * dt);
    return [x + ((v + nowa) / 2) * dt, nowa];
  },
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const RAD = Math.PI / 180;
    const [OX, OY, DL, BOK] = [60, 336, 390, 0.6]; // zawias, długość pochylni w px, bok skrzyni w m
    const s = dane.s;
    const PX = DL / (s + BOK);
    const ZAKRES = { alfa: [0, 50], mu: [0.05, 0.8], m: [Math.round(dane.m / 2), 2 * dane.m] };
    const SILA = 70 / (dane.m * G); // px na niuton
    const PASEK = 640 / (1.7 * dane.m * G);
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 372" role="img" aria-label="Skrzynia na pochylni">
        <rect width="640" height="372" fill="#eef5fa"/><rect y="340" width="640" height="32" fill="#d6dbe1"/>
        <path id="podpora" stroke="#94a3b8" stroke-width="12"/>
        <path id="granica" stroke="#7c3aed" stroke-width="2" stroke-dasharray="7 5"/><text id="opisG" style="fill:#6d28d9"></text>
        <path id="luk" fill="none" stroke="#1d2733" stroke-width="2"/><text id="opisA"></text>
        <g id="pochylnia"><rect y="-1" width="${DL}" height="9" rx="3" fill="#475569"/>
          <g id="skrzynia"><rect x="${(-BOK * PX) / 2}" y="${-BOK * PX - 1}" width="${BOK * PX}" height="${BOK * PX}" rx="3" fill="#d6a25e" stroke="#92400e" stroke-width="3"/></g></g>
        <g stroke-width="4"><path id="ciezar" stroke="#c2410c" fill="#c2410c"/><path id="nacisk" stroke="#475569" fill="#475569"/><path id="tarcie" stroke="#0f766e" fill="#0f766e"/><path id="predkosc" stroke="#2563eb" fill="#2563eb"/></g>
        <g id="raczka" class="chwyt"><circle r="28" fill="transparent"/><circle r="14" fill="#334155"/>
          <path d="M0 -8v16M-4 -4l4 -4l4 4M-4 4l4 4l4 -4" fill="none" stroke="#fff" stroke-width="2"/></g>
        ${legenda(20, 26, [["#c2410c", "ciężar"], ["#475569", "siła reakcji"], ["#0f766e", "tarcie"], ["#2563eb", "prędkość"]])}
      </svg></div>
      <p class="podpis">Przeciągnij koniec pochylni w górę lub w dół. Skrzynia wraca na górę, gdy zjedzie.</p>
      <div class="suwaki">${suwak("alfa", "Kąt <i>α</i>", 0, 50, 0.5)}${suwak("mu", "Współczynnik tarcia <i>μ</i>", 0.05, 0.8, 0.01)}${suwak("m", "Masa <i>m</i>", ...ZAKRES.m, 1)}</div>
      <svg viewBox="0 0 640 108" role="img" aria-label="Porównanie składowej ciężaru i największego tarcia">
        <text id="opisS" y="16"></text><rect id="pasS" y="23" height="20" rx="3" fill="#c2410c"/>
        <text id="opisT" y="70"></text><rect id="pasT" y="77" height="20" rx="3" fill="#0f766e"/></svg>
      <ul class="wartosci">
        <li>tg <i>α</i><sub>0</sub> = <i>μ</i>, więc <i>α</i><sub>0</sub> = <b id="A0"></b></li>
        <li id="ruch"><i>a</i> = <i>g</i>(sin <i>α</i> − <i>μ</i>cos <i>α</i>) = <b id="a"></b></li>
        <li id="ruchV"><i>v</i> = √(2<i>as</i>) = <b id="v"></b> po przebyciu <i>s</i> = ${liczba(s, 1)} m</li>
        <li id="spoczynek"><b>Skrzynia nie ruszy:</b> tarcie równoważy składową ciężaru, <i>a</i> = 0</li>
        <li id="zapas">&nbsp;</li>
      </ul>
      <p class="podpis">Prędkość skrzyni w ostatnich 6 sekundach (linia przerywana: <i>v</i> na dole pochylni)</p>
      <svg viewBox="0 0 640 112" role="img" aria-label="Wykres prędkości od czasu">
        <path d="M0 104H640" stroke="#94a3b8" stroke-width="1.5"/><path id="koniec" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="6 5"/>
        <path id="slad" fill="none" stroke="#2563eb" stroke-width="3"/></svg>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);

    let alfa, mu, m, x, v, postoj;
    let czas = 0, historia = [];

    function odNowa() {
      [x, v, postoj] = [0, 0, 0];
    }
    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "alfa") alfa = w;
      if (nazwa === "mu") mu = w;
      if (nazwa === "m") m = w;
      opisz();
    }
    function wroc() {
      ({ alfa, mu, m } = dane);
      historia = [];
      odNowa();
      opisz();
    }
    function opisz() {
      const kat = alfa * RAD;
      const rusza = fizyka.rusza(kat, mu);
      [$("alfa").value, $("mu").value, $("m").value] = [alfa, mu, m];
      $("walfa").textContent = liczba(alfa, 1) + "°";
      $("wmu").textContent = liczba(mu);
      $("wm").textContent = liczba(m, 0) + " kg";
      $("A0").textContent = liczba(fizyka.katGraniczny(mu) / RAD, 1) + "°";
      for (const [id, widac] of [["ruch", rusza], ["ruchV", rusza], ["spoczynek", !rusza], ["zapas", !rusza]]) $(id).hidden = !widac;
      $("a").textContent = rusza ? liczba(fizyka.przyspieszenie(kat, mu)) + " m/s²" : "";
      $("v").textContent = rusza ? liczba(fizyka.predkosc(kat, mu, s)) + " m/s" : "";
      const [S, T] = [m * G * Math.sin(kat), mu * m * G * Math.cos(kat)];
      $("opisS").textContent = `W dół ciągnie składowa ciężaru: mg sin α = ${liczba(S, 0)} N`;
      $("opisT").textContent = `Największe możliwe tarcie: μmg cos α = ${liczba(T, 0)} N`;
      $("pasS").setAttribute("width", S * PASEK);
      $("pasT").setAttribute("width", T * PASEK);
    }
    function rysuj() {
      const kat = alfa * RAD;
      const [c, n] = [Math.cos(kat), Math.sin(kat)];
      const naPochylni = (d, h) => [OX + d * c - h * n, OY - d * n - h * c];
      const d = (BOK / 2 + s - Math.min(x, s)) * PX;
      $("pochylnia").setAttribute("transform", `translate(${OX} ${OY}) rotate(${-alfa})`);
      $("skrzynia").setAttribute("transform", `translate(${d} 0)`);
      const [gx, gy] = naPochylni(DL, 0);
      $("podpora").setAttribute("d", `M${gx - 8} ${gy + 6}V342`);
      $("raczka").setAttribute("transform", `translate(${gx} ${gy})`);
      const g0 = fizyka.katGraniczny(mu);
      $("granica").setAttribute("d", `M${OX} ${OY}L${OX + 470 * Math.cos(g0)} ${OY - 470 * Math.sin(g0)}`);
      $("opisG").textContent = `α₀ = ${liczba(g0 / RAD, 1)}°`;
      $("opisG").setAttribute("x", OX + 476 * Math.cos(g0));
      $("opisG").setAttribute("y", OY - 476 * Math.sin(g0) + 2);
      $("luk").setAttribute("d", `M${OX + 74} ${OY}A74 74 0 0 0 ${OX + 74 * c} ${OY - 74 * n}`);
      $("opisA").textContent = `α = ${liczba(alfa, 1)}°`;
      $("opisA").setAttribute("x", OX + 84);
      $("opisA").setAttribute("y", OY + 26);
      const [px, py] = naPochylni(d, (BOK * PX) / 2);
      const [tx, ty] = naPochylni(d, 0);
      strzalka($("ciezar"), px, py, 0, SILA * m * G);
      const N = SILA * m * G * c;
      strzalka($("nacisk"), px, py, -N * n, -N * c);
      const T = SILA * fizyka.tarcie(m, kat, mu, v);
      strzalka($("tarcie"), tx, ty, T * c, -T * n);
      strzalka($("predkosc"), px, py, -v * 16 * c, v * 16 * n);
      const vk = fizyka.rusza(kat, mu) ? fizyka.predkosc(kat, mu, s) : 0;
      const skala = 90 / 7.5;
      $("koniec").setAttribute("d", vk ? `M0 ${104 - vk * skala}H640` : "");
      $("slad").setAttribute(
        "d",
        historia.map(([t, w, nowy], i) => `${i && !nowy ? "L" : "M"}${(640 - ((czas - t) * 640) / 6).toFixed(1)} ${(104 - w * skala).toFixed(1)}`).join("")
      );
    }

    chwytanie($("scena"), $("raczka"), (p) => ustaw("alfa", Math.atan2(OY - p.y, Math.max(1, p.x - OX)) / RAD));
    const stan = sterowanie(element, ["alfa", "mu", "m"], ustaw, wroc);

    wroc();
    petla((dt) => {
      if (!stan.stoi) {
        czas += dt;
        let nowy = false;
        if (x >= s) {
          postoj += dt;
          if (postoj > 0.8) {
            odNowa();
            nowy = true;
          }
        } else {
          for (let i = 0; i < 10 && x < s; i++) [x, v] = fizyka.krok(x, v, alfa * RAD, mu, dt / 10);
        }
        if (x < s || !postoj) historia.push([czas, v, nowy]);
        while (historia.length && historia[0][0] < czas - 6.2) historia.shift();
        if (x >= s && postoj) v = 0;
      }
      rysuj();
    });
  },
};
