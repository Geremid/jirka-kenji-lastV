/**
 * Datos públicos de contacto de Jirka y del autor de la web.
 */
export const JIRKA = {
  /** WhatsApp y teléfono, solo dígitos con 51. */
  whatsapp: "51976388945",
  direccion: "Av. Confraternidad Este, frente a la Piscina Municipal, Huaraz",
  horario: [{ dias: "Lunes a domingo", horas: "12:00 p. m. – 11:00 p. m." }],
  instagram: "https://www.instagram.com/jirka_nikkei/",
  mapa: "https://maps.app.goo.gl/d8ka6mHZ4YocnNHW7",
  resena: "https://search.google.com/local/writereview?placeid=ChIJ8diVzgsNqZER7YWsQ5GNGrs",
};

export const AUTOR = {
  nombre: "Geremid F.",
  instagram: "https://www.instagram.com/miuw.sayoofv/",
  linkedin: "https://www.linkedin.com/in/geremid-flores-6b3363319/",
};

/** «51987654321» → «+51 987 654 321». */
export const telBonito = (n: string) => `+${n.slice(0, 2)} ${n.slice(2).replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3")}`;
export const waLink = (texto?: string) => `https://wa.me/${JIRKA.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
