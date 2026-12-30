// Powietrze w szczelnie zakręconej, sztywnej butelce. Temperatury w °C, ciśnienia w hPa, d w cm.
const fizyka = {
  cisnienie: (p1, t1, t2) => (p1 * (273 + t2)) / (273 + t1),
  // Wypadkowa siła parcia na nakrętkę, dodatnia na zewnątrz.
  sila: (p, p0, d) => ((p - p0) * 100 * Math.PI * (d / 100) ** 2) / 4,
};

const ANIMACJA = {
  fizyka,
  start(element, dane) {
    const { p1, d } = dane;
    const ZAKRES = { t1: [0, 40], t2: [-20, 90], V: [0.5, 2] };
    const [SX, GORA, DOL, SZYJKA, KOREK] = [250, 130, 342, 26, 78]; // środek, bark, dno, połowa szyjki, spód nakrętki
    const [TG, TD] = [44, 316]; // skrajne położenia na termometrze
    element.innerHTML = `
      <div class="scena"><svg id="scena" viewBox="0 0 640 372" role="img" aria-label="Cząsteczki powietrza w zamkniętej butelce">
        <rect width="640" height="372" fill="#f3f6fa"/><rect y="346" width="640" height="26" fill="#d9b98a"/>
        <path id="szklo" stroke="#0f766e" stroke-width="4" fill="#fff" stroke-linejoin="round"/><g id="czasteczki"></g>
        <rect id="korek" x="${SX - 33}" y="${KOREK - 20}" width="66" height="22" rx="4" fill="#1d4ed8"/>
        <path id="sila" stroke="#c2410c" fill="#c2410c" stroke-width="6"/><text id="opisF" x="${SX + 44}" y="46" style="fill:#9a3412"></text>
        <rect x="536" y="${TG - 14}" width="22" height="${TD - TG + 28}" rx="11" fill="#fff" stroke="#334155" stroke-width="3"/><circle cx="547" cy="330" r="17" fill="#dc2626" stroke="#334155" stroke-width="3"/>
        <path id="slupek" stroke="#dc2626" stroke-width="11"/><path id="kreska1" stroke="#1d4ed8" stroke-width="3"/><text id="opis1" x="524" text-anchor="end" style="fill:#1d4ed8"></text>
        <g id="raczka" class="chwyt"><circle r="28" fill="transparent"/><circle r="13" fill="#334155"/><path d="M0 -8v16M-4 -4l4 -4l4 4M-4 4l4 4l4 -4" fill="none" stroke="#fff" stroke-width="2"/></g>
        <text id="opis2" x="572"></text>
      </svg></div>
      <p class="podpis">Przeciągaj uchwyt termometru. Niebieska kreska to temperatura, w której zakręcono butelkę.</p>
      <div class="suwaki">${suwak("t2", "Temperatura <i>t</i><sub>2</sub>", -20, 90, 1)}${suwak("t1", "Zakręcono przy <i>t</i><sub>1</sub>", 0, 40, 1)}${suwak("V", "Objętość butelki <i>V</i>", 0.5, 2, 0.05)}</div>
      <ul class="wartosci">
        <li><i>p</i><sub>2</sub> = <i>p</i><sub>1</sub><i>T</i><sub>2</sub>/<i>T</i><sub>1</sub> = <b id="p2"></b>, na zewnątrz <b>${liczba(p1, 0)} hPa</b></li>
        <li><i>F</i> = |<i>p</i><sub>2</sub> − <i>p</i><sub>1</sub>|·π<i>d</i><sup>2</sup>/4 = <b id="F"></b></li>
        <li>Średnia prędkość cząsteczek: <b id="predkosc"></b> tej z chwili zakręcenia</li>
      </ul>
      <p class="podpis">Ciśnienie w butelce zależnie od temperatury w kelwinach</p>
      <svg viewBox="0 0 640 210" role="img" aria-label="Wykres ciśnienia od temperatury">
        <path d="M56 8V180H630" fill="none" stroke="#5b6877" stroke-width="2"/><text x="66" y="20">p, hPa</text><text x="628" y="204" text-anchor="end">T, K</text><text x="50" y="200" text-anchor="end">0</text>
        <path id="p0" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="6 5"/><text x="628" text-anchor="end" id="opisP0" style="fill:#1d4ed8"></text>
        <path id="prosta" stroke="#0f766e" stroke-width="3"/><path id="rzuty" fill="none" stroke="#94a3b8" stroke-width="1.5"/><path id="roznica" stroke="#c2410c" stroke-width="5"/>
        <circle id="punkt" r="8" fill="#0f766e"/></svg>
      ${PRZYCISKI}`;
    const $ = (id) => element.querySelector("#" + id);

    let t1, t2, V, polowa, gaz = [];
    const naTermometrze = (t) => TD - ((t + 20) / 110) * (TD - TG);

    function dodaj() {
      const kat = Math.random() * 2 * Math.PI;
      const szybkosc = Math.hypot(Math.random() - 0.5, Math.random() - 0.5) * 1.6 + 0.4;
      const kolo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      kolo.setAttribute("r", 4);
      $("czasteczki").appendChild(kolo);
      gaz.push({ x: SX + (Math.random() * 2 - 1) * (polowa - 6), y: GORA + 8 + Math.random() * (DOL - GORA - 16), vx: Math.cos(kat) * szybkosc, vy: Math.sin(kat) * szybkosc, kolo });
    }
    function ustaw(nazwa, wartosc) {
      const w = ogranicz(wartosc, ...ZAKRES[nazwa]);
      if (nazwa === "t1") t1 = w;
      if (nazwa === "t2") t2 = w;
      if (nazwa === "V") V = w;
      opisz();
    }
    function wroc() {
      ({ t1, t2, V } = dane);
      opisz();
    }
    function opisz() {
      const p2 = fizyka.cisnienie(p1, t1, t2);
      const F = fizyka.sila(p2, p1, d);
      [$("t1").value, $("t2").value, $("V").value] = [t1, t2, V];
      $("wt1").textContent = liczba(t1, 0) + " °C";
      $("wt2").textContent = liczba(t2, 0) + " °C";
      $("wV").textContent = liczba(V) + " l";
      $("p2").textContent = liczba(p2, 0) + " hPa";
      const strona = Math.abs(F) < 0.05 ? "" : F > 0 ? ", na zewnątrz" : ", do środka";
      $("F").textContent = liczba(Math.abs(F)) + " N" + strona;
      $("predkosc").textContent = liczba(100 * Math.sqrt((273 + t2) / (273 + t1)), 0) + "%";

      // Ta sama gęstość powietrza przy zakręcaniu: większa butelka ma więcej cząsteczek.
      const nowa = 75 * V;
      const stara = polowa || nowa;
      polowa = nowa;
      for (const c of gaz) if (c.y > GORA) c.x = SX + ((c.x - SX) * nowa) / stara;
      const ile = Math.round(50 * V);
      while (gaz.length < ile) dodaj();
      while (gaz.length > ile) gaz.pop().kolo.remove();
      $("szklo").setAttribute("d", `M${SX - SZYJKA} ${KOREK}V${GORA - 8}L${SX - polowa} ${GORA}V${DOL}H${SX + polowa}V${GORA}L${SX + SZYJKA} ${GORA - 8}V${KOREK}Z`);
      const cieplo = ogranicz((t2 + 20) / 110, 0, 1);
      $("czasteczki").setAttribute("fill", `rgb(${Math.round(60 + 170 * cieplo)} 70 ${Math.round(220 - 170 * cieplo)})`);

      const px = ogranicz(F * 5.5, -58, 58);
      strzalka($("sila"), SX, px > 0 ? KOREK - 20 : KOREK - 20 + px, 0, -px);
      $("opisF").textContent = Math.abs(F) < 0.05 ? "" : `F = ${liczba(Math.abs(F), 1)} N`;
      const y = naTermometrze(t2);
      $("slupek").setAttribute("d", `M547 330V${y}`);
      $("raczka").setAttribute("transform", `translate(547 ${y})`);
      $("opis2").setAttribute("y", y + 6);
      $("opis2").textContent = `${liczba(t2, 0)} °C`;
      $("kreska1").setAttribute("d", `M530 ${naTermometrze(t1)}H564`);
      $("opis1").setAttribute("y", naTermometrze(t1) + 6);
      $("opis1").textContent = `${liczba(t1, 0)} °C`;

      const [wx, wy] = [(T) => 56 + (T / 400) * 560, (p) => 180 - (p / 1500) * 165];
      $("p0").setAttribute("d", `M56 ${wy(p1)}H630`);
      $("opisP0").setAttribute("y", wy(p1) + 20);
      $("opisP0").textContent = "na zewnątrz";
      $("prosta").setAttribute("d", `M56 180L${wx(380)} ${wy(fizyka.cisnienie(p1, t1, 107))}`);
      $("rzuty").setAttribute("d", `M56 ${wy(p2)}H${wx(273 + t2)}V180`);
      $("roznica").setAttribute("d", `M${wx(273 + t2)} ${wy(p1)}V${wy(p2)}`);
      $("punkt").setAttribute("cx", wx(273 + t2));
      $("punkt").setAttribute("cy", wy(p2));
    }
    function ruch(c, dt) {
      const v = 130 * Math.sqrt((273 + t2) / 293) * dt;
      let [x, y] = [c.x + c.vx * v, c.y + c.vy * v];
      const wSzyjce = (z) => Math.abs(z - SX) < SZYJKA - 5;
      if (y < GORA + 5 && c.y >= GORA + 5 && !wSzyjce(x)) {
        c.vy = Math.abs(c.vy);
        y = GORA + 5;
      }
      const granica = y < GORA + 5 ? SZYJKA - 5 : polowa - 7;
      if (Math.abs(x - SX) > granica) {
        c.vx = -Math.sign(x - SX) * Math.abs(c.vx);
        x = SX + Math.sign(x - SX) * granica;
      }
      if (y < KOREK + 6) [y, c.vy] = [KOREK + 6, Math.abs(c.vy)];
      if (y > DOL - 6) [y, c.vy] = [DOL - 6, -Math.abs(c.vy)];
      [c.x, c.y] = [x, y];
    }

    chwytanie($("scena"), $("raczka"), (p) => ustaw("t2", Math.round(((TD - p.y) / (TD - TG)) * 110 - 20)));
    const stan = sterowanie(element, ["t2", "t1", "V"], ustaw, wroc);
    wroc();
    petla((dt) => {
      for (const c of gaz) {
        if (!stan.stoi) ruch(c, dt);
        c.kolo.setAttribute("cx", c.x.toFixed(1));
        c.kolo.setAttribute("cy", c.y.toFixed(1));
      }
    });
  },
};
