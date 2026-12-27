import { describe, expect, it } from "vitest";
import type { Box, Shipment, Truck } from "@/lib/types";
import { findTracked, normalizeTrackingCode, publicTrackingPath } from "./tracking-code";

const box = (code: string, group?: { id: string; code: string; index: number; total: number }) => ({ id: `id-${code}`, code, receptionGroup: group }) as unknown as Box;
const data = {
  boxes: [
    box("BX-260123-02", { id: "g", code: "BX-260123", index: 2, total: 2 }),
    box("BX-260123-01", { id: "g", code: "BX-260123", index: 1, total: 2 }),
    box("BX-260124", { id: "h", code: "BX-260124", index: 1, total: 1 }),
    box("BX-9F3A01BC"),
    box("BX-26013001"),
    box("BX-260130-01", { id: "k", code: "BX-260130", index: 1, total: 2 }),
  ],
  shipments: [{ code: "SH-260003" }] as unknown as Shipment[],
  trucks: [{ code: "TR-260102" }] as unknown as Truck[],
};
const find = (code: string) => findTracked(code, data);

describe("findTracked", () => {
  it.each(["BX-260123", "bx260123", " bx 260123 ", "BX–260123", "bx%20260123"])("devuelve todas las piezas de la recepción con «%s»", (typed) => {
    const result = find(typed);
    expect(result).toMatchObject({ type: "reception", code: "BX-260123" });
    expect(result?.type === "reception" && result.pieces.map((piece) => piece.code)).toEqual(["BX-260123-01", "BX-260123-02"]);
  });
  it.each(["BX-260123-01", "bx26012301", "bx 260123 01"])("devuelve una sola pieza con «%s»", (typed) => {
    expect(find(typed)).toMatchObject({ type: "box", box: { code: "BX-260123-01" } });
  });
  it("muestra como caja la recepción de una sola pieza", () => {
    expect(find("bx260124")).toMatchObject({ type: "box", box: { code: "BX-260124" } });
  });
  it("conserva los folios históricos, de envío y de camión", () => {
    expect(find("BX-9F3A01BC")).toMatchObject({ type: "box", box: { code: "BX-9F3A01BC" } });
    expect(find("bx9f3a01bc")).toMatchObject({ type: "box", box: { code: "BX-9F3A01BC" } });
    expect(find("sh 260003")).toMatchObject({ type: "shipment", shipment: { code: "SH-260003" } });
    expect(find("TR-260102")).toMatchObject({ type: "truck", truck: { code: "TR-260102" } });
  });
  it("da prioridad al folio exacto y no adivina si sin guiones coinciden dos", () => {
    expect(find("BX-26013001")).toMatchObject({ type: "box", box: { code: "BX-26013001" } });
    expect(find("BX-260130-01")).toMatchObject({ type: "box", box: { code: "BX-260130-01" } });
    expect(find("bx 260130 01")).toBeNull();
  });
  it.each(["", "BX", "BX-26012", "BX-260123-03", "260123", "%E0%A4%A", "ZZ-1"])("no encuentra nada con «%s»", (typed) => {
    expect(find(typed)).toBeNull();
  });
  it("normaliza sin guiones, espacios ni minúsculas", () => {
    expect(normalizeTrackingCode(" bx-260123_01 ")).toBe("BX26012301");
  });
});

describe("publicTrackingPath", () => {
  const pieces = data.boxes;
  it("abre el recibo cuando las cajas son de una sola recepción", () => {
    expect(publicTrackingPath([pieces[0]!, pieces[1]!])).toBe("/rastrear/BX-260123");
    expect(publicTrackingPath([pieces[1]!])).toBe("/rastrear/BX-260123");
    expect(publicTrackingPath([pieces[2]!])).toBe("/rastrear/BX-260124");
  });
  it("abre el buscador cuando son de varios recibos o no hay cajas", () => {
    expect(publicTrackingPath([pieces[0]!, pieces[2]!])).toBe("/rastrear");
    expect(publicTrackingPath([])).toBe("/rastrear");
  });
  it("lleva a un código que el rastreo encuentra", () => {
    for (const piece of pieces.slice(0, 4)) expect(findTracked(publicTrackingPath([piece]).split("/").pop()!, data)).not.toBeNull();
  });
});
