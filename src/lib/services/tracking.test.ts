// @vitest-environment node
import { expect, it, vi } from "vitest";

const private_ = vi.hoisted(() => ({
  name: "Nombre Privado", phone: "15550000000", note: "Nota interna privada", actor: "operador-privado",
}));
vi.mock("@/lib/db/store", () => ({ withStore: (work: () => unknown) => work() }));
vi.mock("@/lib/services/delay", () => ({ simulateLatency: async () => {}, clone: <T,>(value: T) => structuredClone(value) }));
vi.mock("@/lib/db/collections", () => {
  const piece = (index: number, status: string) => ({
    id: `interno-${index}`, userId: "usuario-privado", code: `BX-260123-0${index}`, status, categoryId: "small", categoryName: "Paquete por peso",
    contentsNote: private_.note, originWarehouseName: "Bodega privada", weightLb: 50, customPriceUsd: 999,
    recipientSnapshot: { name: private_.name, phone: private_.phone, address: { label: "Dirección privada" } },
    receptionGroup: { id: "grupo-privado", code: "BX-260123", index, total: 2 },
    timeline: [{ from: null, to: status, actor: private_.actor, at: "2026-12-01T12:00:00Z", note: private_.note }],
  });
  return { boxes: [piece(2, "en-transito"), piece(1, "en-bodega")], shipments: [], trucks: [], recipients: [] };
});
import { trackByCode } from "./tracking";

it("publica cada pieza de la recepción con su estado y sin datos personales", async () => {
  const result = await trackByCode("bx 260123");
  expect(result).toMatchObject({ type: "reception", code: "BX-260123", pieces: [{ code: "BX-260123-01", status: "en-bodega" }, { code: "BX-260123-02", status: "en-transito" }] });
  if (result?.type !== "reception") throw new Error("Se esperaba una recepción");
  expect(Object.keys(result.pieces[0]!).sort()).toEqual(["categoryId", "categoryName", "code", "id", "status", "timeline"]);
  expect(JSON.stringify(result)).not.toMatch(/privad|interno-|15550000000|999/i);
});
