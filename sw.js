// Praca bez internetu: strona i dane są świeże, gdy jest sieć, a obejrzane obrazy zostają w pamięci.
const PAMIEC = "matura-7f18b1251f7d";
const PODSTAWA = ["./", "animacje/balony.html", "animacje/banan.html", "animacje/basen.html", "animacje/belka-klocki.html", "animacje/belka-podpory.html", "animacje/butelka.html", "animacje/dioda.html", "animacje/doppler-dzwiek.html", "animacje/doppler-sonda.html", "animacje/drgania-cialo.html", "animacje/drgania-pomiar.html", "animacje/drgania-wykres.html", "animacje/dwie-soczewki.html", "animacje/dynamo.html", "animacje/fala-glosniki.html", "animacje/fala-granica.html", "animacje/fala-plaska.html", "animacje/gaz-cykl-pt.html", "animacje/gaz-cykl.html", "animacje/gaz-odcinek.html", "animacje/gaz-ogrzewanie.html", "animacje/gaz-tlok.html", "animacje/hustawka.html", "animacje/kosz.html", "animacje/ladunki-kulki.html", "animacje/ladunki-kwadrat.html", "animacje/magnes-elektron.html", "animacje/magnes-poprzeczka.html", "animacje/magnes-pradnica.html", "animacje/magnes-proton.html", "animacje/magnes-przewodnik.html", "animacje/miejsce-soczewki.html", "animacje/obwod-bateria.html", "animacje/obwod-oporniki.html", "animacje/obwod-zarowka.html", "animacje/orbita-dwa-centra.html", "animacje/orbita-elipsa.html", "animacje/orbita-kolowa.html", "animacje/orbita-ziemia-ksiezyc.html", "animacje/pochylnia.html", "animacje/sciemniacz.html", "animacje/soczewka.html", "animacje/stacja.html", "animacje/swiatlo-krazek.html", "animacje/swiatlo-kula.html", "animacje/swiatlo-polaryzator.html", "animacje/telefon.html", "animacje/walec-bloczek.html", "animacje/walec-poziom.html", "animacje/walec-rownia.html", "animacje/walec-stol.html", "aplikacja.js", "ikona-192.png", "ikona-512.png", "ikony.js", "index.html", "jak.webp", "logika.js", "logo.jpg", "manifest.webmanifest", "rysunki/sciemniacz.svg", "styl.css", "vendor/katex/LICENSE", "vendor/katex/fonts/KaTeX_AMS-Regular.woff2", "vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2", "vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2", "vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2", "vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2", "vendor/katex/fonts/KaTeX_Main-Bold.woff2", "vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2", "vendor/katex/fonts/KaTeX_Main-Italic.woff2", "vendor/katex/fonts/KaTeX_Main-Regular.woff2", "vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2", "vendor/katex/fonts/KaTeX_Math-Italic.woff2", "vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2", "vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2", "vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2", "vendor/katex/fonts/KaTeX_Script-Regular.woff2", "vendor/katex/fonts/KaTeX_Size1-Regular.woff2", "vendor/katex/fonts/KaTeX_Size2-Regular.woff2", "vendor/katex/fonts/KaTeX_Size3-Regular.woff2", "vendor/katex/fonts/KaTeX_Size4-Regular.woff2", "vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2", "vendor/katex/katex.min.css", "vendor/katex/katex.min.js", "vendor/lexend/LICENSE", "vendor/lexend/lexend-latin-ext-wght-normal.woff2", "vendor/lexend/lexend-latin-wght-normal.woff2", "zadania.json", "zycie.json"];

self.addEventListener("install", (z) => {
  z.waitUntil(caches.open(PAMIEC).then((p) => p.addAll(PODSTAWA.map((plik) => new Request(plik, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (z) => {
  z.waitUntil(
    caches.keys()
      .then((nazwy) => Promise.all(nazwy.filter((n) => n.startsWith("matura-") && n !== PAMIEC).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (z) => {
  const adres = new URL(z.request.url);
  if (z.request.method !== "GET" || adres.origin !== location.origin) return;
  const zSieci = async () => {
    const odp = await fetch(z.request);
    if (odp.ok) (await caches.open(PAMIEC)).put(z.request, odp.clone());
    return odp;
  };
  const zPamieci = () => caches.match(z.request, { ignoreSearch: true });
  const obraz = adres.pathname.includes("/obrazy/") || adres.pathname.includes("/vendor/");
  z.respondWith(obraz ? zPamieci().then((o) => o || zSieci()) : zSieci().catch(async () => (await zPamieci()) || Response.error()));
});
