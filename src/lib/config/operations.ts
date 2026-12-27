import type { BoxCategoryId } from "@/lib/config/box-categories";

export const OPERATION_ORIGIN = "USA";

/** Zona horaria con la que A&L muestra fechas y horas. El servidor guarda siempre UTC. */
export const BUSINESS_TIME_ZONE = "America/Chicago";

export const DESTINATION_CITIES = [
  "Ciudad de México",
  "Guadalajara",
  "Monterrey",
  "Puebla",
  "Querétaro",
  "Toluca",
] as const;

export const DEFAULT_TRUCK_CAPACITY: Record<BoxCategoryId, number> = {
  small: 12,
  medium: 12,
  large: 10,
  "x-large": 8,
  cubo: 6,
};
