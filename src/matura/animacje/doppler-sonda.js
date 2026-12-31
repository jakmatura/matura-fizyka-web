// Sonda kosmiczna wysyłająca fale radiowe w stronę Ziemi (maj 2023, zadanie 4). v > 0, gdy sonda się oddala.
const C_SWIATLA = 3e8; // m/s, jak w zadaniu
const fizyka = {
  dlugosc: (f) => C_SWIATLA / f,
  // Ścisły wzór na iloraz częstotliwości odbieranej i wysyłanej; b = v/c.
  iloraz: (b) => Math.sqrt((1 - b) / (1 + b)),
  // Przybliżenie dla v ≪ c.
  zmiana: (f, v) => (f * v) / C_SWIATLA,
  predkosc: (f, df) => (df / f) * C_SWIATLA,
  predkoscScisla: (f, fz) => ((f ** 2 - fz ** 2) / (f ** 2 + fz ** 2)) * C_SWIATLA,
};

const sonda = (id) => `<g id="${id}"><path d="M-3 -40h12v80h-12Z" fill="#cdd8c6" stroke="#475569" stroke-width="1.5"/><path d="M-26 -11L-4 -7V7L-26 11Z" fill="#e2e8f0" stroke="#1d2733" stroke-width="1.5"/><rect x="-4" y="-10" width="22" height="20" rx="3" fill="#475569" stroke="#1d2733" stroke-width="1.5"/></g>`;
const ziemia = (cy, r) => `<g><circle cx="${100 - r}" cy="${cy}" r="${r}" fill="#3b7ddd" stroke="#1d2733" stroke-width="1.5"/><path d="M0 ${cy - 48}q34 -8 42 14t-16 26t-26 14ZM8 ${cy + 26}q30 -6 38 10t-22 22Z" fill="#6faf6a"/></g>`;

// 4.1: błyski wysłane w tej samej chwili przez sondę w spoczynku i w ruchu.
function startWyscig(element, dane) {
  const [XS, Y1, Y2, YZ, R, WYS] = [410, 72, 206, 139, 170, 284];
  const XZ = 100 - R + Math.sqrt(R ** 2 - (Y1 - YZ) ** 2); // powierzchnia Ziemi na wysokości obu błysków
  const C = 100;
  const META = (XS - XZ) / C;
  const KONIEC = META + 1;
  const suwaki = { b: ["Prędkość sondy 2", -0.3, 0.3, 0.05] };
  const fala = (id, barwa, kreski = "") => `<path id="${id}" fill="none" stroke="${barwa}" stroke-width="4" ${kreski}/>`;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Wyścig fal wysłanych przez sondę w spoczynku i sondę w ruchu">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path d="M${XZ} ${Y1}H620M${XZ} ${Y2}H620" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 6"/>
      <path d="M${XS} ${Y1 - 48}V${Y2 + 48}" stroke="#cbd5e1" stroke-width="2"/>
      ${ziemia(YZ, R)}<path id="czolo" stroke="${KOLOR.post}" stroke-width="2" stroke-dasharray="3 5"/>
      ${fala("zle", "#94a3b8", 'stroke-dasharray="5 4"')}${fala("f1", KOLOR.post)}${fala("f2", KOLOR.post)}
      ${sonda("S1")}${sonda("S2")}<text x="${XS + 26}" y="${Y1 - 48}" text-anchor="middle">1: stoi</text><text id="opis2" y="${Y2 - 48}" text-anchor="middle"></text>
      ${wektor("strzalka", "#1d2733", "v")}
    </svg></div>
    <p class="podpis">Obie sondy wysyłają błysk fali w tej samej chwili i z tego samego miejsca. Szary błysk pokazuje, co by było, gdyby sonda zmieniała prędkość fali. Prędkość sondy jest tu mocno przesadzona, bo w zadaniu <i>v</i> jest dużo mniejsze od <i>c</i>. Ruch jest zwolniony, a odległości są umowne, jak na rysunku w arkuszu.</p>
    <div class="suwaki">${suwak("b", ...suwaki.b)}</div>
    ${legendaBarw([[KOLOR.post, "prawdziwa fala"], ["#94a3b8", "fala „niesiona” przez sondę"]])}
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let b, t;
  function ustaw(_, wartosc) {
    b = naZakres(suwaki.b, wartosc);
    $("b").value = b;
    $("wb").innerHTML = opisPredkosci(b);
    $("opis2").textContent = b > 0 ? "2: oddala się" : b < 0 ? "2: zbliża się" : "2: stoi";
    $("li1").innerHTML = b
      ? `Gdyby ruch sondy zmieniał prędkość fali, fala biegłaby z prędkością <i>c</i> ${b > 0 ? "−" : "+"} <i>v</i> i dotarłaby na Ziemię ${b > 0 ? "później" : "wcześniej"}. Tak się nie dzieje`
      : "Teraz obie sondy stoją. Przesuń suwak i sprawdź, czy błyski się rozdzielą";
    rysuj();
  }
  function wroc() {
    t = 0;
    ustaw("b", dane.b);
  }
  $("li0").innerHTML = "Zmieniaj prędkość sondy 2: oba niebieskie błyski zawsze lecą równo i docierają na Ziemię w tej samej chwili";
  $("li2").innerHTML = "Fala elektromagnetyczna porusza się względem Ziemi z prędkością <b><i>c</i></b>, bo jej prędkość w próżni <b>nie zależy od ruchu źródła</b>. Odpowiedź: <b>B1</b>";
  function rysuj() {
    const x2 = XS + b * C * t;
    $("S1").setAttribute("transform", `translate(${XS + 26} ${Y1})`);
    $("S2").setAttribute("transform", `translate(${x2 + 26} ${Y2})`);
    $("opis2").setAttribute("x", ogranicz(x2 + 26, 110, 565));
    rysujWektor(element, "strzalka", x2 + 26, Y2 + 58, b * 180, 0);
    const x = Math.max(XZ, XS - C * t);
    const xz = Math.max(XZ, XS - C * (1 - b) * t);
    const luk = (px, y) => [0, 9, 18].map((o) => `M${px + 6 + o} ${y - 20}q-12 20 0 40`).join("");
    $("f1").setAttribute("d", luk(x, Y1));
    $("f2").setAttribute("d", luk(x, Y2));
    $("zle").setAttribute("d", b ? luk(xz, Y2) : "");
    $("czolo").setAttribute("d", `M${x} ${Y1}V${Y2}`);
  }
  const stan = sterowanie(element, ["b"], ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    t = (t + dt) % KONIEC;
    rysuj();
  });
}

const opisPredkosci = (b) => (b ? `${b > 0 ? "oddala się" : "zbliża się"}, ${krotko(Math.abs(b))}<i>c</i>` : "stoi");

function start(element, dane) {
  if (dane.widok === "wyscig") return startWyscig(element, dane);
  const { widok } = dane;
  const [czest, dlug, oblicz] = ["czestotliwosc", "dlugosc", "predkosc"].map((w) => w === widok);
  const [XZ, Y, WYS] = [100, 92, dlug ? 236 : 330];
  const [fz, fzr, lz, lzr] = [dol("f", "Z"), dol("f", "źr"), dol("λ", "Z"), dol("λ", "źr")];
  const suwaki = czest ? { df: ["Różnica |Δ<i>f</i>|", 0, 1200, 50] }
    : dlug ? { f: [`Częstotliwość ${fzr}`, 2, 6, 0.5], b: ["Prędkość na rysunku", -0.4, 0.4, 0.05] }
    : { v: ["Prędkość sondy", -120, 120, 5], f: [`Częstotliwość ${fzr}`, 2, 6, 0.5] };
  const nazwy = Object.keys(suwaki);
  const przebieg = (id, y, opis, barwa) => `<text x="16" y="${y - 28}">${opis}</text><path d="M16 ${y}H624" stroke="#d5dbe2"/><path id="${id}" fill="none" stroke="${barwa}" stroke-width="3"/>`;
  const POWIEKSZENIE = 1000;
  element.innerHTML = `
    <div class="scena"><svg id="scena" class="orbita" viewBox="0 0 640 ${WYS}" role="img" aria-label="Fale radiowe biegnące od sondy do Ziemi">
      <rect width="640" height="${WYS}" fill="#fff"/>
      <path d="M${XZ} ${Y}H620" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 6"/>
      <defs><clipPath id="kadr"><rect x="${XZ}" width="540" height="164"/></clipPath></defs>
      <g clip-path="url(#kadr)"><path id="fale" fill="none" stroke="${FALA.barwa}" stroke-width="3"/></g>
      ${ziemia(Y, 78)}<circle id="antena" cx="${XZ}" cy="${Y}" fill="${KOLOR.obr}" stroke="#fff" stroke-width="2"/>
      ${sonda("S")}${wektor("strzalka", "#1d2733", "v")}
      ${dlug ? linijka("LZ", ind("λ", "Z"), KOLOR.obr) + linijka("Lzr", ind("λ", "źr"), KOLOR.post)
        : przebieg("p1", 222, "Fala wysyłana przez sondę", KOLOR.post) + przebieg("p2", 298, "Fala odbierana na Ziemi", KOLOR.obr)}
    </svg></div>
    <p class="podpis">${dlug
      ? `Linijka ${lzr} pokazuje odstęp grzbietów, gdyby sonda stała, a linijka ${lz} odstęp przy Ziemi. Prędkość sondy na rysunku jest mocno przesadzona, bo prawdziwej różnicy nie dałoby się zobaczyć.`
      : `Przebiegi pokazują drgania fali w tym samym czasie. ${czest ? "Prędkość sondy na rysunku jest mocno przesadzona" : `Prędkość sondy na rysunku jest powiększona ${POWIEKSZENIE} razy`}, bo prawdziwej różnicy nie dałoby się zobaczyć. Liczby pod rysunkiem są prawdziwe.`} Kropka na Ziemi błyska, gdy dociera kolejny grzbiet. Odległości są umowne, a ruch jest zwolniony.</p>
    ${czest ? '<button id="oddala">Oddala się</button><button id="zbliza">Zbliża się</button>' : ""}
    <div class="suwaki">${nazwy.map((n) => suwak(n, ...suwaki[n])).join("")}</div>
    <ul class="wartosci"><li id="li0"></li><li id="li1"></li><li id="li2"></li><li id="li3"></li></ul>
    ${PRZYCISKI}`;
  const $ = (id) => element.querySelector("#" + id);
  let s, t, b, okres, koniec, X0; // b: prędkość sondy na rysunku w częściach c
  const polozenie = (czas) => X0 + b * FALA.C * czas;
  function odnow() {
    const f = s.f || dane.f;
    b = dlug ? s.b : czest ? (s.znak * fizyka.predkosc(dane.f * 1e9, s.df * 1e3) * POWIEKSZENIE) / C_SWIATLA : (s.v * 1e3 * POWIEKSZENIE) / C_SWIATLA;
    // W układzie Ziemi zegar sondy chodzi wolniej, więc grzbiety wychodzą co T/√(1 − b²).
    okres = ((FALA.L0 / FALA.C) * (dane.f / f)) / Math.sqrt(1 - b * b);
    const przed = koniec;
    koniec = b ? Math.min(12, 270 / (Math.abs(b) * FALA.C)) : 12;
    X0 = b < 0 ? 575 : b > 0 ? 575 - b * FALA.C * koniec : 440;
    t = przed ? (t / przed) * koniec : t;
    opisz(f);
    sklejJednostki(element);
    rysuj();
  }
  function ustaw(nazwa, wartosc) {
    s[nazwa] = naZakres(suwaki[nazwa], wartosc);
    odnow();
  }
  function wroc() {
    s = { ...dane, znak: 1 };
    [t, koniec] = [0.4, 0];
    odnow();
  }
  const GHz = (x, m = 5) => `${liczba(x, m)}\u00a0GHz`;
  function opisz(f) {
    for (const n of nazwy) $(n).value = s[n];
    if (!czest) $("wf").textContent = `${krotko(f, 1)} GHz`;
    if (czest) {
      const wynik = dane.f - s.znak * s.df * 1e-6;
      $("wdf").textContent = `${s.df} kHz`;
      $("oddala").setAttribute("aria-pressed", s.znak > 0);
      $("zbliza").setAttribute("aria-pressed", s.znak < 0);
      $("li0").innerHTML = s.znak > 0
        ? `Sonda się oddala, więc każdy następny grzbiet ma do Ziemi dalej i dociera z opóźnieniem. Grzbiety odbieramy rzadziej: ${fz} < ${fzr}`
        : `Gdyby sonda się zbliżała, każdy następny grzbiet miałby do Ziemi bliżej. Grzbiety odbieralibyśmy częściej: ${fz} > ${fzr}`;
      $("li1").innerHTML = `Ta sama jednostka: ${s.df}\u00a0kHz = ${liczba(s.df * 1e-6, 5)}\u00a0GHz, bo 1\u00a0GHz to milion kHz`;
      $("li2").innerHTML = `${fz} = ${fzr} ${s.znak > 0 ? "−" : "+"} |Δ<i>f</i>| = ${GHz(dane.f, 0)} ${s.znak > 0 ? "−" : "+"} ${GHz(s.df * 1e-6)} = <b>${GHz(wynik)}</b>`;
      $("li3").innerHTML = "W zadaniu sonda się oddala, a |Δ<i>f</i>| = 750\u00a0kHz. Odpowiedź: <b>D</b>. Odpowiedzi A i B wychodzą, gdy pomylisz kHz z MHz, a C, gdy pomylisz kierunek ruchu";
    } else if (dlug) {
      $("wb").innerHTML = opisPredkosci(s.b);
      $("li0").innerHTML = `${lzr} = <i>c</i>/${fzr} = 3 · 10<sup>8</sup> m/s : ${krotko(f, 1)} · 10<sup>9</sup> Hz = <b>${liczba(fizyka.dlugosc(f * 1e9), f === dane.f ? 2 : 3)} m</b>${f === dane.f ? ". Relacja 1. jest <b>prawdziwa</b>" : ". W zadaniu częstotliwość to 3 GHz"}`;
      $("li1").innerHTML = s.b > 0 ? `Między wysłaniem kolejnych grzbietów sonda odsuwa się od Ziemi, więc odstęp między nimi rośnie: <b>${lz} > ${lzr}</b>. Relacja 2. jest <b>prawdziwa</b>`
        : s.b < 0 ? `Teraz sonda się zbliża i goni swoje fale, więc odstęp maleje: ${lz} < ${lzr}. W zadaniu jest odwrotnie, bo sonda się oddala`
        : `Teraz sonda stoi, więc ${lz} = ${lzr}. W zadaniu sonda się oddala`;
      $("li2").innerHTML = `To samo z częstotliwości: ${lz} = <i>c</i>/${fz}, a fala biegnie z tą samą prędkością <i>c</i>. Mniejsza częstotliwość oznacza większą długość`;
      $("li3").innerHTML = `W zadaniu różnica jest maleńka: ${lz} = 3 · 10<sup>8</sup> m/s : 2,99925 · 10<sup>9</sup> Hz ≈ 0,100025 m`;
    } else {
      const v = s.v * 1e3;
      const df = fizyka.zmiana(f * 1e9, v);
      $("wv").textContent = s.v ? `${s.v > 0 ? "oddala się" : "zbliża się"}, ${Math.abs(s.v)} km/s` : "stoi";
      const kHz = krotko(Math.abs(df) / 1e3, 1);
      $("li0").innerHTML = `Dla <i>v</i> ≪ <i>c</i>: |Δ<i>f</i>|/${fzr} ≈ <i>v</i>/<i>c</i>. Przy tej prędkości |Δ<i>f</i>| = <b>${kHz} kHz</b>, a ${fz} = ${GHz(f - df / 1e9)}`;
      $("li1").innerHTML = `Z danych zadania: <i>v</i> ≈ (|Δ<i>f</i>|/${fzr}) · <i>c</i> = (750 · 10<sup>3</sup> Hz : 3 · 10<sup>9</sup> Hz) · 3 · 10<sup>8</sup> m/s = 75\u00a0000\u00a0m/s = <b>75 km/s</b>`;
      $("li2").innerHTML = `Ścisły wzór daje ${liczba(fizyka.predkoscScisla(3e9, 3e9 - 750e3) / 1e3)} km/s, czyli prawie to samo, bo sonda jest 4000 razy wolniejsza od światła`;
      $("li3").innerHTML = "Zmień częstotliwość: |Δ<i>f</i>| rośnie razem z nią, ale iloraz |Δ<i>f</i>|/" + fzr + " zależy tylko od prędkości";
    }
  }
  function rysuj() {
    const x = polozenie(t);
    const widac = przejscie(t, koniec);
    const te = chwilaWyslania(t, XZ, polozenie);
    $("fale").setAttribute("d", rysujLuki(grzbiety(t, okres, polozenie), Y));
    $("fale").setAttribute("opacity", widac);
    $("S").setAttribute("transform", `translate(${x + 26} ${Y})`);
    $("S").setAttribute("opacity", widac);
    // Strzałka nad sondą nie zasłania fal i mieści się na rysunku.
    rysujWektor(element, "strzalka", x + 26, 32, b * 110, 0);
    $("antena").setAttribute("r", blysk(te / okres));
    if (dlug) {
      const L = FALA.C * okres;
      ustawLinijke(element, "LZ", XZ, XZ + L * (1 + b), 188);
      const L0 = L * Math.sqrt(1 - b * b);
      ustawLinijke(element, "Lzr", 420, 420 + L0, 188);
      return;
    }
    const sinus = (id, y, faza, f) => {
      const p = [];
      for (let i = 0; i <= 608; i++) p.push(`${16 + i} ${(y - 20 * Math.cos(2 * Math.PI * (faza - (f * i) / FALA.C))).toFixed(1)}`);
      $(id).setAttribute("d", "M" + p.join("L"));
    };
    const f0 = 1 / (okres * Math.sqrt(1 - b * b));
    sinus("p1", 222, t / okres, f0);
    sinus("p2", 298, te / okres, f0 * fizyka.iloraz(b));
  }
  if (czest) for (const [id, znak] of [["oddala", 1], ["zbliza", -1]]) $(id).addEventListener("click", () => { s.znak = znak; odnow(); });
  const stan = sterowanie(element, nazwy, ustaw, wroc);
  wroc();
  petla((dt) => {
    if (stan.stoi || !dt) return;
    t = (t + dt) % koniec;
    rysuj();
  });
}

const ANIMACJA = { fizyka, start };
