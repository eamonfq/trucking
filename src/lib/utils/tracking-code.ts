import type { Box, Shipment, Truck } from "@/lib/types";

export type TrackedRecord =
  | { type: "box"; box: Box }
  | { type: "reception"; code: string; pieces: Box[] }
  | { type: "shipment"; shipment: Shipment }
  | { type: "truck"; truck: Truck }
  | null;

/** El código llega de la URL: puede venir codificado y con mayúsculas, espacios o guiones distintos. */
export function decodeTrackingCode(raw: string) {
  try { return decodeURIComponent(raw); } catch { return raw; }
}

/** «bx 260123 01», «BX260123-01» y «BX–260123–01» se comparan igual que «BX-260123-01». */
export const normalizeTrackingCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");

/**
 * Busca un folio tal como lo escribe una persona. Primero compara el folio exacto y después sin
 * guiones ni espacios. El número grande del recibo (`receptionGroup.code`) devuelve todas las piezas
 * de esa recepción. Si sin guiones coincide con más de un registro, no elige ninguno.
 */
export function findTracked(raw: string, data: { boxes: Box[]; shipments: Shipment[]; trucks: Truck[] }): TrackedRecord {
  const typed = decodeTrackingCode(raw).trim().toUpperCase();
  const normalized = normalizeTrackingCode(typed);
  if (normalized.startsWith("BX")) {
    return findBox(data.boxes, code => code.toUpperCase() === typed)
      ?? findBox(data.boxes, code => normalizeTrackingCode(code) === normalized);
  }
  if (normalized.startsWith("SH")) {
    const shipment = data.shipments.find(item => normalizeTrackingCode(item.code) === normalized);
    return shipment ? { type: "shipment", shipment } : null;
  }
  if (normalized.startsWith("TR")) {
    const truck = data.trucks.find(item => normalizeTrackingCode(item.code) === normalized);
    return truck ? { type: "truck", truck } : null;
  }
  return null;
}

function findBox(boxes: Box[], matches: (code: string) => boolean): TrackedRecord {
  const found = boxes.filter(box => matches(box.code));
  const receptions = new Map<string, Box[]>();
  for (const box of boxes) {
    const group = box.receptionGroup;
    // Con una sola pieza, el número de la recepción es el de la caja.
    if (!group?.code || group.total < 2 || !matches(group.code)) continue;
    receptions.set(group.id, [...(receptions.get(group.id) ?? []), box]);
  }
  if (found.length + receptions.size !== 1) return null;
  if (found.length) return { type: "box", box: found[0]! };
  const pieces = [...receptions.values()][0]!.sort((a, b) => a.receptionGroup!.index - b.receptionGroup!.index);
  return { type: "reception", code: pieces[0]!.receptionGroup!.code!, pieces };
}

/** Número grande del recibo: el de la recepción si tiene varias piezas; si no, el de la caja. */
const receiptCode = (box: Box) => box.receptionGroup?.code && box.receptionGroup.total > 1 ? box.receptionGroup.code : box.code;

/** Rastreo público, sin contraseña, para los correos. Si las cajas son de varios recibos, abre el buscador. */
export function publicTrackingPath(boxes: Box[]) {
  const codes = [...new Set(boxes.map(receiptCode))];
  return codes.length === 1 ? `/rastrear/${encodeURIComponent(codes[0]!)}` : "/rastrear";
}
