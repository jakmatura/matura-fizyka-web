// Wspólne części animacji o toczących się walcach.
const RAD = Math.PI / 180;
const KOLOR = { W1: "#5b7fb5", W2: "#e0912f", post: "#2f6fd0", obr: "#d64f42", zapas: "#cbd5e1", Q: "#475569", T: "#0f766e" };
const K = (n) => dol("k", n);

// Tarcza walca: otwór i promień, po którym widać obrót.
const tarcza = (id, R, barwa) => `<circle r="${R}" fill="${barwa}" stroke="#1d2733" stroke-width="1.5"/><circle id="${id}otwor" fill="#fff" stroke="#1d2733" stroke-width="1.5"/><path id="${id}znak" stroke="#1d2733" stroke-width="4"/>`;

function ustawTarcze($, id, R, w, obrot) {
  $(id + "otwor").setAttribute("r", w * R);
  const [c, s] = [Math.cos(obrot), Math.sin(obrot)];
  $(id + "znak").setAttribute("d", `M${w * R * c} ${w * R * s}L${R * c} ${R * s}`);
}

// Legenda barw jako tekst strony, czytelna także na telefonie.
const legendaBarw = (lista) => `<p class="podpis">${lista
  .map(([barwa, opis]) => `<span style="white-space:nowrap;margin-right:14px"><span style="display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;background:${barwa}"></span> ${opis}</span>`)
  .join(" ")}</p>`;

// Twarde spacje między liczbą i jednostką w opisach pod rysunkiem.
function sklejJednostki(element) {
  for (const li of element.querySelectorAll(".wartosci li")) li.innerHTML = li.innerHTML.replace(/(\d) (?=(g|kg|cm|m|N|s|Hz)(?![a-ząćęłńóśźż]))/g, "$1\u00a0");
}

// Wartość x zaokrąglona do kroku suwaka i ograniczona do jego zakresu.
const naZakres = ([, od, do_, krok], x) => +ogranicz(Math.round(x / krok) * krok, od, do_).toFixed(2);
