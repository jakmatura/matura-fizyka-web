// Praca bez internetu: strona i dane są świeże, gdy jest sieć, a obejrzane obrazy zostają w pamięci.
const PAMIEC = "matura-WERSJA_PLIKOW";
const PODSTAWA = PLIKI;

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
