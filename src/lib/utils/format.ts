import type { Dimensions } from '@/lib/config/box-categories';
import { BUSINESS_TIME_ZONE } from '@/lib/config/operations';
import { LANGUAGE_TAG, type Locale } from '@/lib/i18n/config';
export const formatDimensions = (dimensions: Dimensions, locale: Locale = "es") => Object.values(dimensions).every(n=>n>0) ? `${dimensions.length} × ${dimensions.width} × ${dimensions.height} in` : locale === "en" ? 'Not recorded' : 'No registradas';
export const formatUsd = (amount: number) => `$${new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format(amount)} USD`;

/** Un día sin hora («2026-12-28» o medianoche UTC exacta, como lo guarda el editor de facturas) no se desplaza de zona. */
const isDayOnly = (value: string | Date) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}(T00:00:00(\.000)?Z)?$/.test(value);
const zoneFor = (value: string | Date) => isDayOnly(value) ? "UTC" : BUSINESS_TIME_ZONE;

/** Día (aaaa-mm-dd) en que ocurrió para A&L. Sirve para campos de fecha y documentos; vacío si no hay fecha. */
export const businessDay = (value: string | Date) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: zoneFor(value) }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};

export const formatDate = (value: string | Date, locale: Locale = "es") =>
  new Intl.DateTimeFormat(LANGUAGE_TAG[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: zoneFor(value),
  }).format(new Date(value));

export const formatDateTime = (value: string | Date, locale: Locale = "es") =>
  new Intl.DateTimeFormat(LANGUAGE_TAG[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: zoneFor(value),
  }).format(new Date(value));
