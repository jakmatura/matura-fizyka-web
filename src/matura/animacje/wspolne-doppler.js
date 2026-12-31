// Wspólne części animacji o zjawisku Dopplera: fale jako okręgi wysyłane przez źródło poruszające się wolniej od fali.
const FALA = { C: 130, L0: 44, barwa: "#5b7fb5" }; // prędkość fali (piksele/s) i długość fali źródła w spoczynku (piksele)

// Chwila wysłania tego, co w chwili t dociera do punktu X; ``polozenie`` to położenie źródła w danej chwili.
function chwilaWyslania(t, X, polozenie) {
  let [od, do_] = [t - 60, t];
  for (let i = 0; i < 50; i++) {
    const te = (od + do_) / 2;
    if (FALA.C * (t - te) > Math.abs(X - polozenie(te))) od = te;
    else do_ = te;
  }
  return od;
}

// Kolejne grzbiety wysyłane co ``okres``: [środek, promień], od najnowszego.
function grzbiety(t, okres, polozenie, rmax = 660) {
  const lista = [];
  for (let n = Math.floor(t / okres); FALA.C * (t - n * okres) < rmax; n--) lista.push([polozenie(n * okres), FALA.C * (t - n * okres)]);
  return lista;
}

const rysujOkregi = (lista, y) => lista.map(([x, r]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join("");

// Łuki biegnące w lewo, o połowie kąta ``kat``.
const rysujLuki = (lista, y, kat = 0.3) =>
  lista.map(([x, r]) => `M${x - r * Math.cos(kat)} ${y - r * Math.sin(kat)}A${r} ${r} 0 0 0 ${x - r * Math.cos(kat)} ${y + r * Math.sin(kat)}`).join("");

// Linijka o długości fali między x1 i x2 z podpisem pod spodem.
const linijka = (id, opis, barwa) => `<path id="${id}" fill="none" stroke="${barwa}" stroke-width="4"/><text id="n${id}" text-anchor="middle" style="font-style:italic;fill:${barwa}">${opis}</text>`;

function ustawLinijke(element, id, x1, x2, y) {
  element.querySelector("#" + id).setAttribute("d", `M${x1} ${y - 7}v14M${x2} ${y - 7}v14M${x1} ${y}H${x2}`);
  ustawTekst(element.querySelector("#n" + id), (x1 + x2) / 2, y + 27);
}

// Błysk obserwatora przy każdym grzbiecie; ``faza`` rośnie o 1 na grzbiet.
const blysk = (faza) => 8 + 7 * Math.exp(-5 * ulamek(faza));

// Łagodne przejście na początku i na końcu powtarzanego ruchu.
const przejscie = (t, koniec) => ogranicz(Math.min(t, koniec - t) / 0.4, 0, 1);
