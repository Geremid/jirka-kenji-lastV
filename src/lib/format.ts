export const money = (p: number) => `S/ ${Number.isInteger(p) ? p : p.toFixed(2)}`;
