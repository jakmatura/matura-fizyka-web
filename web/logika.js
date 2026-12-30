// Czysta logika wersji webowej, bez dostępu do strony. Odpowiedniki modułów w src/matura/.
const PUNKTY_ARKUSZA = 60;

// Czyta liczbę wpisaną przez ucznia: 3,2; 3,2e-7; 3,2*10^-7. Zwraca null, gdy się nie da.
function naLiczbe(tekst) {
  let t = tekst.replace(/\s/g, "").replace(/,/g, ".").replace(/−/g, "-");
  t = t.replace(/[*·x×]10\^?\(?([+-]?\d+)\)?$/, "e$1");
  return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) ? parseFloat(t) : null;
}

const poprawna = (odpowiedz, wartosc) => Math.abs(odpowiedz - wartosc) <= 0.02 * Math.abs(wartosc);

function punktyTxt(n) {
  if (n === 1) return "1\u00a0punkt";
  return n >= 2 && n <= 4 ? `${n}\u00a0punkty` : `${n}\u00a0punktów`;
}

const egzamin = (z) => `${{ grudzien: "grudzień", sierpien: "sierpień" }[z.sesja] || z.sesja} ${z.rok}`;

// Podpunkty jednego zadania CKE razem, w kolejności z bazy.
function grupy(zadania) {
  const wynik = new Map();
  for (const z of zadania) {
    const klucz = `${z.rok}-${z.sesja}-${z.numer}`;
    if (!wynik.has(klucz)) wynik.set(klucz, []);
    wynik.get(klucz).push(z);
  }
  return wynik;
}

function tasuj(lista, los) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(los() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

// Całe zadania CKE dające dokładnie 60 punktów, możliwie ze wszystkich działów.
function ulozArkusz(zadania, los = Math.random) {
  let najlepszy = null;
  let ocena = [0, 0];
  const suma = (g) => g.reduce((s, z) => s + z.punkty, 0);
  for (let proba = 0; proba < 400; proba++) {
    const pula = tasuj([...grupy(zadania).values()], los);
    const wybor = new Set();
    const uzycia = {};
    let punkty = 0;
    for (const limit of [1, 2, 3])
      for (const g of pula) {
        const ile = uzycia[g[0].dzial] || 0;
        if (wybor.has(g) || ile >= limit || punkty + suma(g) > PUNKTY_ARKUSZA) continue;
        wybor.add(g);
        uzycia[g[0].dzial] = ile + 1;
        punkty += suma(g);
      }
    if (punkty !== PUNKTY_ARKUSZA) continue;
    const nowa = [Object.keys(uzycia).length, -Math.max(...Object.values(uzycia))];
    if (!najlepszy || nowa[0] > ocena[0] || (nowa[0] === ocena[0] && nowa[1] > ocena[1])) [najlepszy, ocena] = [[...wybor], nowa];
  }
  return najlepszy;
}

const ostatnie = (wpisy) => Object.fromEntries(wpisy.map((w) => [w.id, w]));

// Dział -> [zdobyte, możliwe], licząc ostatnie podejście do każdego zadania; ``dzialy`` (id zadania -> dział)
// ma pierwszeństwo przed działem zapisanym razem z wynikiem.
function podsumowanie(wpisy, dzialy = {}) {
  const wynik = {};
  for (const w of Object.values(ostatnie(wpisy))) {
    const dzial = dzialy[w.id] || w.dzial;
    const [zdobyte, maks] = wynik[dzial] || [0, 0];
    wynik[dzial] = [zdobyte + w.punkty, maks + w.maks];
  }
  return wynik;
}

const html = (t) => String(t).replace(/[&<>"]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]);

// Podzbiór Markdowna używany w szablonach: akapity, listy, pogrubienie i wzory $...$.
function markdown(tekst, wzor) {
  const wLinii = (t) =>
    t
      .split(/(\$[^$]+\$)/)
      .map((c) => (c.length > 2 && c[0] === "$" ? wzor(c.slice(1, -1)) : html(c)))
      .join("")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  return tekst
    .split(/\n\n+/)
    .map((akapit) => {
      const linie = akapit.split("\n");
      const punkty = linie.filter((l) => l.startsWith("- "));
      const zwykle = linie.filter((l) => !l.startsWith("- "));
      return (zwykle.length ? `<p>${wLinii(zwykle.join(" "))}</p>` : "") + (punkty.length ? `<ul>${punkty.map((l) => `<li>${wLinii(l.slice(2))}</li>`).join("")}</ul>` : "");
    })
    .join("");
}
