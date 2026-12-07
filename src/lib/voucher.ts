import { CAMPANA, soles, type Proforma } from "./proformas";

export type Pedido = { proforma: Proforma; personas: number; nombre: string; whatsapp: string; codigo: string; fecha: Date };

const C = { rojo: "#C11F31", negro: "#000000", tierra: "#964C33", azul: "#8FADBF", crema: "#FAF7F0", tinta: "#16110E", gris: "#6B615B", linea: "#E6DFD3", papel: "#F2EDE3" };
const FONT = '"Bahnschrift", "Barlow", "Segoe UI", sans-serif';

/**
 * Código legible para el personal: TIPO-DDNOMPERS.
 * Ej.: RS-07CAR2 = reserva para el día 07, a nombre de CARlos, 2 personas.
 * TIPO: RS (reserva) o PR (proforma). NOM: 3 primeras letras del nombre sin tildes.
 */
export function nuevoCodigo(tipo: "RS" | "PR", dia: number, nombre: string, personas: number) {
  const letras = nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z]/g, "");
  const nom = (letras + "XXX").slice(0, 3);
  return `${tipo}-${String(dia).padStart(2, "0")}${nom}${personas}`;
}

const cargar = (src: string) => new Promise<HTMLImageElement>((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });

/** Dibuja el comprobante (1080×1350, formato vertical para WhatsApp) y devuelve un PNG. */
export async function dibujarComprobante(p: Pedido): Promise<Blob> {
  await document.fonts?.ready;
  const W = 1080, H = 1350, M = 80;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!;
  const font = (w: number, s: number) => (g.font = `${w} ${s}px ${FONT}`);

  // Fondo y franja negra superior con olas seigaiha
  g.fillStyle = C.crema; g.fillRect(0, 0, W, H);
  g.fillStyle = C.negro; g.fillRect(0, 0, W, 280);
  g.save(); g.beginPath(); g.rect(0, 0, W, 280); g.clip();
  g.strokeStyle = "rgba(193,31,49,.45)"; g.lineWidth = 2.5;
  for (let row = 0; row < 7; row++) for (let col = 0; col < 12; col++) {
    const cx = 620 + col * 48 + (row % 2 ? 24 : 0), cy = 40 + row * 24;
    if (cx < 560) continue;
    for (const r of [8, 14, 20]) { g.beginPath(); g.arc(cx, cy + 24, r, Math.PI, 0); g.stroke(); }
  }
  g.restore();
  const logo = await cargar("/brand/logo-rojo.png");
  g.drawImage(logo, M, 44, 230, 230 * logo.height / logo.width);

  // Barra tricolor
  [C.azul, C.tierra, C.rojo].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * W / 3, 280, W / 3, 10); });

  // Encabezado
  g.fillStyle = C.rojo; font(600, 26); g.fillText("COMPROBANTE DE PROFORMA", M, 356);
  g.fillStyle = C.tinta; font(700, 64); g.fillText(`${CAMPANA.titulo} ${CAMPANA.anio}`, M, 426);
  g.fillStyle = C.gris; font(400, 28); g.fillText(`Código ${p.codigo}  ·  ${p.fecha.toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" })}`, M, 470);

  // Tarjeta de la opción
  const y0 = 510, cardH = 290;
  g.fillStyle = "#fff"; g.strokeStyle = C.linea; g.lineWidth = 2;
  g.beginPath(); g.roundRect(M, y0, W - 2 * M, cardH, 28); g.fill(); g.stroke();
  g.fillStyle = C.rojo; g.beginPath(); g.roundRect(M, y0, 14, cardH, [28, 0, 0, 28]); g.fill();
  g.fillStyle = C.tierra; font(600, 24); g.fillText(`OPCIÓN ${p.proforma.numero}`, M + 50, y0 + 58);
  g.fillStyle = C.tinta; font(700, 46); g.fillText(p.proforma.plato, M + 50, y0 + 112);
  font(400, 28); g.fillStyle = C.gris;
  const lineas = [
    `Aperitivo: ${p.proforma.aperitivo}`,
    `Acompañamientos: ${p.proforma.acompanamientos.join(", ")}`,
    `Incluye: ${p.proforma.incluye.join(" y ")}`,
  ];
  lineas.forEach((l, i) => g.fillText(l, M + 50, y0 + 170 + i * 44, W - 2 * M - 80));

  // Totales
  let y = y0 + cardH + 66;
  const fila = (izq: string, der: string, bold = false, color = C.tinta) => {
    font(bold ? 700 : 400, bold ? 44 : 30); g.fillStyle = color;
    g.fillText(izq, M, y); g.textAlign = "right"; g.fillText(der, W - M, y); g.textAlign = "left";
  };
  fila("Precio por persona", soles(p.proforma.precio)); y += 50;
  fila("Personas", String(p.personas)); y += 30;
  g.strokeStyle = C.linea; g.lineWidth = 2; g.beginPath(); g.moveTo(M, y); g.lineTo(W - M, y); g.stroke(); y += 62;
  fila("Total", soles(p.proforma.precio * p.personas), true, C.rojo); y += 50;

  // Datos del cliente
  g.fillStyle = C.papel; g.beginPath(); g.roundRect(M, y, W - 2 * M, 130, 22); g.fill();
  font(400, 26); g.fillStyle = C.gris; g.fillText("A nombre de", M + 36, y + 50); g.fillText("WhatsApp", W / 2 + 20, y + 50);
  font(600, 32); g.fillStyle = C.tinta; g.fillText(p.nombre, M + 36, y + 96, W / 2 - M - 50); g.fillText(p.whatsapp, W / 2 + 20, y + 96);

  // Pie
  g.fillStyle = C.gris; font(400, 25); g.textAlign = "center";
  g.fillText("Envía este comprobante al WhatsApp de Jirka para confirmar tu pedido.", W / 2, H - 70);
  g.fillText(`Válido para pedidos hasta el ${CAMPANA.hastaTexto}. Precios en soles.`, W / 2, H - 34);
  g.textAlign = "left";

  return new Promise((ok) => cv.toBlob((b) => ok(b!), "image/png"));
}

export type SolicitudReserva = {
  ocasion: string; fechaTexto: string; hora: string; personas: number;
  nombre: string; whatsapp: string; comentario: string; codigo: string; emitido: Date;
};

/** Ajusta texto a varias líneas dentro de un ancho máximo. */
function envolver(g: CanvasRenderingContext2D, texto: string, ancho: number, maxLineas: number): string[] {
  const palabras = texto.split(/\s+/); const lineas: string[] = []; let actual = "";
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (g.measureText(prueba).width > ancho && actual) { lineas.push(actual); actual = p; } else actual = prueba;
  }
  if (actual) lineas.push(actual);
  if (lineas.length > maxLineas) { lineas.length = maxLineas; lineas[maxLineas - 1] = lineas[maxLineas - 1].replace(/\s*\S*$/, "…"); }
  return lineas;
}

/** Comprobante de solicitud de reserva (1080×1350), mismo lenguaje visual que las proformas. */
export async function dibujarReserva(r: SolicitudReserva): Promise<Blob> {
  await document.fonts?.ready;
  const W = 1080, H = 1350, M = 80;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!;
  const font = (w: number, s: number) => (g.font = `${w} ${s}px ${FONT}`);

  g.fillStyle = C.crema; g.fillRect(0, 0, W, H);
  g.fillStyle = C.negro; g.fillRect(0, 0, W, 280);
  g.save(); g.beginPath(); g.rect(0, 0, W, 280); g.clip();
  g.strokeStyle = "rgba(193,31,49,.45)"; g.lineWidth = 2.5;
  for (let row = 0; row < 7; row++) for (let col = 0; col < 12; col++) {
    const cx = 620 + col * 48 + (row % 2 ? 24 : 0), cy = 40 + row * 24;
    for (const rr of [8, 14, 20]) { g.beginPath(); g.arc(cx, cy + 24, rr, Math.PI, 0); g.stroke(); }
  }
  g.restore();
  const logo = await cargar("/brand/logo-rojo.png");
  g.drawImage(logo, M, 44, 230, 230 * logo.height / logo.width);
  [C.azul, C.tierra, C.rojo].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * W / 3, 280, W / 3, 10); });

  g.fillStyle = C.rojo; font(600, 26); g.fillText("SOLICITUD DE RESERVA", M, 356);
  g.fillStyle = C.tinta; font(700, 64); g.fillText(r.ocasion, M, 426);
  g.fillStyle = C.gris; font(400, 28); g.fillText(`Código ${r.codigo}  ·  Emitido el ${r.emitido.toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" })}`, M, 470);

  // Tarjeta principal: fecha, hora y personas en tres columnas
  const y0 = 515, h0 = 230;
  g.fillStyle = C.negro; g.beginPath(); g.roundRect(M, y0, W - 2 * M, h0, 28); g.fill();
  const col = (W - 2 * M) / 3;
  const celda = (i: number, et: string, val: string) => {
    const x = M + col * i + 40;
    g.fillStyle = "#BDB4A9"; font(500, 22); g.fillText(et.toUpperCase(), x, y0 + 70);
    g.fillStyle = C.crema; font(700, i === 0 ? 38 : 52);
    const lines = i === 0 ? envolver(g, val, col - 60, 2) : [val];
    lines.forEach((l, k) => g.fillText(l, x, y0 + (i === 0 ? 125 : 145) + k * 46));
  };
  celda(0, "Fecha", r.fechaTexto); celda(1, "Hora", r.hora); celda(2, "Personas", String(r.personas));
  g.strokeStyle = "rgba(250,247,240,.18)"; g.lineWidth = 2;
  [1, 2].forEach((i) => { g.beginPath(); g.moveTo(M + col * i, y0 + 40); g.lineTo(M + col * i, y0 + h0 - 40); g.stroke(); });
  g.fillStyle = C.rojo; g.fillRect(M + 40, y0 + h0 - 26, 60, 6);

  // Datos de quien reserva
  let y = y0 + h0 + 40;
  g.fillStyle = C.papel; g.beginPath(); g.roundRect(M, y, W - 2 * M, 130, 22); g.fill();
  font(400, 26); g.fillStyle = C.gris; g.fillText("A nombre de", M + 36, y + 50); g.fillText("WhatsApp", W / 2 + 20, y + 50);
  font(600, 32); g.fillStyle = C.tinta; g.fillText(r.nombre, M + 36, y + 96, W / 2 - M - 50); g.fillText(r.whatsapp, W / 2 + 20, y + 96);
  y += 170;

  // Comentario opcional
  if (r.comentario) {
    g.fillStyle = C.gris; font(500, 22); g.fillText("COMENTARIO", M, y); y += 44;
    g.fillStyle = C.tinta; font(400, 30);
    envolver(g, r.comentario, W - 2 * M, 3).forEach((l) => { g.fillText(l, M, y); y += 42; });
  }

  // Aviso de confirmación
  const ya = H - 190;
  g.strokeStyle = C.rojo; g.lineWidth = 2; g.setLineDash([10, 8]);
  g.beginPath(); g.roundRect(M, ya, W - 2 * M, 90, 18); g.stroke(); g.setLineDash([]);
  g.fillStyle = C.rojo; font(600, 27); g.textAlign = "center";
  g.fillText("Solicitud sujeta a confirmación de Jirka por WhatsApp", W / 2, ya + 55);
  g.fillStyle = C.gris; font(400, 25);
  g.fillText("Envía este comprobante al WhatsApp de Jirka para confirmar tu mesa.", W / 2, H - 50);
  g.textAlign = "left";

  return new Promise((ok) => cv.toBlob((b) => ok(b!), "image/png"));
}
