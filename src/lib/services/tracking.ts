import { boxes } from "@/lib/db/collections";
import { recipients } from "@/lib/db/collections";
import { shipments } from "@/lib/db/collections";
import { trucks } from "@/lib/db/collections";
import { clone, simulateLatency } from "@/lib/services/delay";
import { withStore } from "@/lib/db/store";
import { findTracked } from "@/lib/utils/tracking-code";
import type { Box, Shipment, Truck } from "@/lib/types";

type PublicBox = Pick<Box, "id" | "code" | "status" | "categoryId" | "categoryName" | "timeline">;
type PublicShipment = Pick<Shipment, "code" | "status" | "destinationCity" | "timeline">;
type PublicTruck = Pick<Truck, "code" | "status" | "destinationCity" | "timeline" | "boxIds">;
const publicEvents = <T extends { actor: string; note?: string }>(events: T[]) => events.map(event => ({ ...event, actor: "A&L", note: undefined }));
const publicBox = (box: Box): PublicBox => ({ id: box.code, code: box.code, status: box.status, categoryId: box.categoryId, categoryName:box.categoryName, timeline: publicEvents(box.timeline) });

export type TrackingResult =
  | { type: "box"; item: PublicBox; destinationCity?: string }
  | { type: "reception"; code: string; pieces: PublicBox[] }
  | { type: "shipment"; item: PublicShipment; boxes: PublicBox[]; recipientFirstName: string }
  | { type: "truck"; item: PublicTruck }
  | null;

export async function trackByCode(rawCode: string): Promise<TrackingResult> {
  return withStore(async () => {
    await simulateLatency();
    const found = findTracked(rawCode, { boxes, shipments, trucks });
    if (!found) return null;
    if (found.type === "box") {
      const shipment = found.box.shipmentId ? shipments.find((candidate) => candidate.id === found.box.shipmentId) : undefined;
      return clone({ type: "box" as const, item: publicBox(found.box), destinationCity: shipment?.destinationCity });
    }
    if (found.type === "reception") return clone({ type: "reception" as const, code: found.code, pieces: found.pieces.map(publicBox) });
    if (found.type === "shipment") {
      const item = found.shipment;
      const recipient = item.recipientSnapshot ?? recipients.find((candidate) => candidate.id === item.recipientId);
      return clone({ type: "shipment" as const, item: { code: item.code, status: item.status, destinationCity: item.destinationCity, timeline: publicEvents(item.timeline) }, boxes: boxes.filter((box) => item.boxIds.includes(box.id)).map(publicBox), recipientFirstName: recipient?.name.split(" ")[0] ?? "Destinatario" });
    }
    const item = found.truck;
    return clone({ type: "truck" as const, item: { code: item.code, status: item.status, destinationCity: item.destinationCity, timeline: publicEvents(item.timeline), boxIds: item.boxIds.map(() => "") } });
  });
}
