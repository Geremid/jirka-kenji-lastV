import { CAMPANA, soles, type Proforma } from "./proformas";

export type Pedido = { proforma: Proforma; personas: number; nombre: string; whatsapp: string; codigo: string; fecha: Date };

const C = { rojo: "#C11F31", negro: "#000000", tierra: "#964C33", azul: "#8FADBF", crema: "#FAF7F0", tinta: "#16110E", gris: "#6B615B", linea: "#E6DFD3", papel: "#F2EDE3" };
const FONT = '"Bahnschrift", "Barlow", "Segoe UI", sans-serif';

/** Código corto legible para identificar el pedido en WhatsApp (sin 0/O ni 1/I). */
export function nuevoCodigo() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return `JN-${s}`;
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
