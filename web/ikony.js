// Ilustracje i kolory działów. Styl jak w logo: gruby ciemny kontur i płaskie kolory.
const rysunek = (tresc) => `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#24222a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${tresc}</svg>`;

const ILUSTRACJE = {
  // zadania z życia
  hustawka: rysunek('<path d="M8 57L18 8H46L56 57"/><path d="M28 8L20 39M40 8L32 41" stroke-width="2"/><path d="M15 39L37 43" stroke="#d9861c" stroke-width="5"/><path d="M27 40L29 27L40 45" stroke="#7a5af0" stroke-width="6"/><circle cx="30" cy="19" r="6" fill="#ffc933"/>'),
  "skrzynia-na-pochylni": rysunek('<path d="M5 55H59V27Z" fill="#c9d6f7"/><g transform="rotate(-27 36 31)"><rect x="25" y="17" width="21" height="21" rx="2" fill="#e8a24c"/><path d="M25 24H46M25 31H46" stroke-width="1.8"/></g><path d="M17 33L8 38M8 38L10 32M8 38L14 40" stroke="#3b6ef5"/>'),
  sciemniacz: rysunek('<path d="M22 37C15 32 13 26 14 20C16 11 23 6 32 6S48 11 50 20C51 26 49 32 42 37V43H22Z" fill="#ffd34f"/><path d="M27 37L25 23L32 28L39 23L37 37" stroke-width="2"/><path d="M23 49H41M26 56H38"/><path d="M4 20H8M56 20H60M9 5L12 8M55 5L52 8" stroke="#d9a000"/>'),
  "telefon-na-desce": rysunek('<path d="M4 50H60" stroke-width="3.4"/><path d="M60 50L44 12" stroke="#8a93a6"/><g transform="rotate(-5 28 42)"><rect x="13" y="37" width="32" height="9" rx="3" fill="#3b6ef5"/><path d="M18 37H40" stroke="#bcd0ff" stroke-width="2.4"/></g><path d="M5 30H17M9 22H23M5 38H9" stroke="#8a93a6"/>'),
  "rzut-do-kosza": rysunek('<path d="M57 6V34" stroke-width="3.4"/><path d="M36 26H57" stroke="#e8541f" stroke-width="4"/><path d="M38 28L41 44H51L54 28" stroke-width="2"/><path d="M6 42C10 16 24 6 38 12" stroke-dasharray="1 6"/><circle cx="17" cy="48" r="11" fill="#f58a2b"/><path d="M6 48H28M17 37V59M9 40C14 45 14 51 9 56M25 40C20 45 20 51 25 56" stroke-width="1.8"/>'),
  "butelka-z-lodowki": rysunek('<path d="M25 20V25C18 28 16 32 16 37V54A4 4 0 0 0 20 58H44A4 4 0 0 0 48 54V37C48 32 46 28 39 25V20Z" fill="#cdeee6"/><rect x="23" y="13" width="18" height="8" rx="2" fill="#3b6ef5"/><path d="M32 9V3M28 6L32 2L36 6" stroke="#ef5b3b"/><g fill="#ef5b3b" stroke="none"><circle cx="24" cy="38" r="2.6"/><circle cx="34" cy="34" r="2.6"/><circle cx="41" cy="43" r="2.6"/><circle cx="29" cy="48" r="2.6"/><circle cx="39" cy="52" r="2.6"/></g>'),
  "stacja-kosmiczna": rysunek('<path d="M2 62C14 46 50 46 62 62" fill="#4d8fd6"/><g transform="rotate(-14 32 25)"><rect x="4" y="17" width="16" height="15" fill="#5b86f7"/><rect x="44" y="17" width="16" height="15" fill="#5b86f7"/><path d="M12 17V32M52 17V32M20 25H26M38 25H44" stroke-width="2"/><rect x="25" y="15" width="14" height="20" rx="4" fill="#fff"/><circle cx="32" cy="22" r="3" fill="#ffc933" stroke-width="2"/></g>'),
  "naelektryzowane-balony": rysunek('<path d="M32 60L17 34M32 60L47 34" stroke-width="2"/><ellipse cx="16" cy="20" rx="12" ry="14" fill="#9a78f5"/><ellipse cx="48" cy="20" rx="12" ry="14" fill="#f06aa8"/><path d="M12 20H20M44 20H52" stroke="#fff" stroke-width="3"/>'),
  "dynamo-rowerowe": rysunek('<circle cx="27" cy="37" r="21" fill="#fff" stroke-width="4.4"/><path d="M27 16V58M6 37H48M12 22L42 52M42 22L12 52" stroke="#8a93a6" stroke-width="1.7"/><circle cx="27" cy="37" r="4" fill="#24222a"/><rect x="42" y="12" width="9" height="13" rx="3" transform="rotate(40 46 18)" fill="#ffc933"/><path d="M57 27L52 36H58L53 46" stroke="#d6315b"/>'),
  "lampa-w-basenie": rysunek('<path d="M4 22C10 17 15 17 21 22S32 27 38 22S50 17 60 22V58H4Z" fill="#6db9f2"/><path d="M32 52L15 23.5M32 52L49 22" stroke="#ffe27a" stroke-width="3.4"/><path d="M32 52L32 25" stroke="#ffe27a" stroke-width="3.4"/><path d="M24 57A8 8 0 0 1 40 57Z" fill="#ffc933"/><path d="M12 11L15 16M32 7V14M52 11L49 16" stroke="#d9a000"/>'),
  "swiecaca-dioda": rysunek('<path d="M18 40V25A14 14 0 0 1 46 25V40Z" fill="#f2495c"/><path d="M14 40H50V46H14Z" fill="#c93348"/><path d="M25 46V60M39 46V55"/><path d="M25 26A7 7 0 0 1 31 19" stroke="#fff"/><path d="M5 18L10 20M32 2V6M59 18L54 20M4 33H9M60 33H55" stroke="#f2495c"/>'),
  "promieniotworczy-banan": rysunek('<path d="M11 14C9 38 26 57 52 51L56 44C39 45 24 34 20 12L14 9Z" fill="#ffd34f"/><path d="M16 14C18 34 33 48 52 48" stroke-width="1.8" stroke="#a77c00"/><path d="M38 15V7M34 11H42M50 27V19M46 23H54M29 24V18M26 21H32" stroke="#2fa84f"/>'),
  // działy
  mechanika: rysunek('<path d="M5 55H59V27Z" fill="#c9d6f7"/><circle cx="33" cy="29" r="10" fill="#3b6ef5"/><path d="M18 26L7 32M7 32L9 25.500M7 32L13.500 34"/>'),
  bryla_sztywna: rysunek('<circle cx="32" cy="34" r="22" fill="#d9cffc"/><circle cx="32" cy="34" r="9" fill="#7a5af0"/><path d="M32 12V25M32 43V56M10 34H23M41 34H54" stroke-width="2"/><path d="M46 8C52 11 56 15 58 20M58 20L59 13M58 20L51.500 18"/>'),
  grawitacja: rysunek('<circle cx="32" cy="32" r="16" fill="#4a68b8"/><path d="M19 23C27 27 37 27 45 23M17 35C26 40 38 40 47 35" stroke-width="1.8"/><path d="M18 39C6 46 2 51 5 54C10 59 34 48 48 34C58 24 63 14 59 10C56 7 49 10 42 15"/><circle cx="54" cy="46" r="4" fill="#ffc933"/>'),
  drgania: rysunek('<path d="M18 7H46" stroke-width="4"/><path d="M32 7L47 42"/><path d="M32 7V46" stroke-dasharray="2 6" stroke-width="2"/><circle cx="48" cy="46" r="9" fill="#18b3ae"/><path d="M12 45C18 55 26 58 34 58" stroke="#18b3ae"/><path d="M12 45L11 52M12 45L18 48" stroke="#18b3ae"/>'),
  termodynamika: rysunek('<path d="M24 38V12A8 8 0 0 1 40 12V38A13 13 0 1 1 24 38Z" fill="#fff"/><circle cx="32" cy="48" r="7.500" fill="#ef5b3b"/><path d="M32 41V20" stroke="#ef5b3b" stroke-width="5"/><path d="M47 14H53M47 22H51M47 30H53"/>'),
  elektrostatyka: rysunek('<circle cx="17" cy="32" r="13" fill="#f06aa8"/><circle cx="47" cy="32" r="13" fill="#9a78f5"/><path d="M11 32H23M17 26V38M41 32H53" stroke="#fff" stroke-width="3.400"/><path d="M24 12C29 9 35 9 40 12M24 52C29 55 35 55 40 52" stroke-width="2"/>'),
  prad_elektryczny: rysunek('<path d="M36 4L12 36H29L25 60L52 25H34Z" fill="#ffc933"/>'),
  magnetyzm: rysunek('<path d="M12 10H26V34A6 6 0 0 0 38 34V10H52V34A20 20 0 0 1 12 34Z" fill="#e23b57"/><path d="M12 10H26V20H12ZM38 10H52V20H38Z" fill="#fff"/>'),
  fale_optyka: rysunek('<path d="M34 8C44 22 44 42 34 56C24 42 24 22 34 8Z" fill="#bfe4fb"/><path d="M4 22H30L58 38M4 32H60M4 42H30L58 26" stroke="#1296db" stroke-width="2.300"/>'),
  fizyka_atomowa: rysunek('<ellipse cx="32" cy="32" rx="27" ry="10"/><ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="6" fill="#2fa84f"/><circle cx="58" cy="29" r="3.500" fill="#ffc933" stroke-width="2"/>'),
  fizyka_jadrowa: rysunek('<g stroke-width="2.300"><circle cx="24" cy="20" r="9" fill="#a8c02a"/><circle cx="41" cy="21" r="9" fill="#ff8f4d"/><circle cx="17" cy="35" r="9" fill="#ff8f4d"/><circle cx="48" cy="37" r="9" fill="#a8c02a"/><circle cx="25" cy="48" r="9" fill="#a8c02a"/><circle cx="41" cy="50" r="9" fill="#ff8f4d"/><circle cx="32" cy="35" r="10" fill="#a8c02a"/></g>'),
  // strony
  arkusz: rysunek('<path d="M13 5H41L51 15V59H13Z" fill="#fff"/><path d="M41 5V15H51"/><path d="M21 25H43M21 33H43M21 41H33" stroke-width="2.200"/><circle cx="46" cy="48" r="12" fill="#ffc933"/><path d="M46 41V48L51 51"/>'),
  postepy: rysunek('<path d="M8 6V56H58" stroke-width="3.200"/><rect x="16" y="36" width="9" height="20" fill="#ef5b3b"/><rect x="30" y="25" width="9" height="31" fill="#ffc933"/><rect x="44" y="12" width="9" height="44" fill="#2fa84f"/>'),
  cke: rysunek('<path d="M12 6H44A6 6 0 0 1 50 12V58H18A6 6 0 0 1 12 52Z" fill="#d3c0ec"/><path d="M20 18H42M20 26H42" stroke-width="2.300"/><path d="M22 41L28 47L41 34" stroke="#2fa84f" stroke-width="4.600"/>'),
};

const KOLORY = {
  mechanika: "#3b6ef5", bryla_sztywna: "#7a5af0", grawitacja: "#4a68b8", drgania: "#149b97", termodynamika: "#ef5b3b", elektrostatyka: "#d14a93",
  prad_elektryczny: "#e0a100", magnetyzm: "#d6315b", fale_optyka: "#1296db", fizyka_atomowa: "#2fa84f", fizyka_jadrowa: "#8a9f1c",
};
const kolor = (dzial) => `--d:${KOLORY[dzial] || "#62606b"}`;
const ilustracja = (szablon, dzial) => ILUSTRACJE[szablon] || ILUSTRACJE[dzial] || ILUSTRACJE.arkusz;

const linia = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ZNAKI = {
  start: linia('<path d="M4 11L12 4L20 11V20H14.500V14H9.500V20H4Z"/>'),
  cke: linia('<path d="M6 3H15L19 7V21H6Z"/><path d="M9.500 13.500L11.500 15.500L15.500 11"/>'),
  nowe: linia('<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.800"/>'),
  arkusz: linia('<circle cx="12" cy="13" r="8"/><path d="M12 9V13L14.500 15M9.500 2.500H14.500"/>'),
  postepy: linia('<path d="M4 20H20M7 16V12M12 16V5M17 16V9"/>'),
  wstecz: linia('<path d="M14.500 5.500L8 12L14.500 18.500"/>'),
  dalej: linia('<path d="M9.500 5.500L16 12L9.500 18.500"/>'),
  kostka: linia('<path d="M4 9.500C5.500 6 8.500 4 12 4C15.500 4 18.300 5.900 19.700 8.700M20 4V9H15M20 14.500C18.500 18 15.500 20 12 20C8.500 20 5.700 18.100 4.300 15.300M4 20V15H9"/>'),
  zapisz: linia('<path d="M7 4H17V20L12 16L7 20Z"/>'),
  dobrze: linia('<path d="M5 12.500L10 17.500L19 7.500" stroke-width="3"/>'),
  zle: linia('<path d="M7 7L17 17M17 7L7 17" stroke-width="3"/>'),
  szukaj: linia('<circle cx="11" cy="11" r="6.500"/><path d="M16 16L20.500 20.500"/>'),
};
