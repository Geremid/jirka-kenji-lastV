/**
 * Proformas de cena navideña (fuente: referencias/proforma-cena-navidena.docx, corregida:
 * sin ítems duplicados y con palabras completas). Precio por persona en soles.
 */
export type Proforma = {
  id: string;
  numero: number;
  plato: string;
  aperitivo: string;
  acompanamientos: string[];
  incluye: string[];
  precio: number;
};

export const CAMPANA = {
  titulo: "Cena Navideña",
  anio: 2026,
  /** Último día para pedir (inclusive), hora de Lima. */
  hasta: "2026-12-24T23:59:59-05:00",
  hastaTexto: "24 de diciembre",
  maxPersonas: 50,
};

export const PROFORMAS: Proforma[] = [
  {
    id: "opcion-1", numero: 1, plato: "¼ de pollo a la parrilla", aperitivo: "Maracuyá sour",
    acompanamientos: ["Ensalada fresca", "Papas fritas nativas"], incluye: ["Panetón", "Chocolate caliente"], precio: 38,
  },
  {
    id: "opcion-2", numero: 2, plato: "Pavo al horno navideño", aperitivo: "Sake sour",
    acompanamientos: ["Arroz árabe", "Ensalada waldorf"], incluye: ["Panetón", "Chocolate caliente"], precio: 54,
  },
  {
    id: "opcion-3", numero: 3, plato: "Lechón al horno", aperitivo: "Sake sour",
    acompanamientos: ["Arroz árabe", "Ensalada cocida"], incluye: ["Panetón", "Chocolate caliente"], precio: 54,
  },
];

export const soles = (n: number) => `S/ ${n.toFixed(2)}`;
export const vigente = (now = new Date()) => now.getTime() <= new Date(CAMPANA.hasta).getTime();
