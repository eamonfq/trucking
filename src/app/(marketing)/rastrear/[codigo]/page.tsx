import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { PublicTimeline } from "@/components/marketing/public-timeline";
import { TrackingSearch } from "@/components/marketing/tracking-search";
import { StatusBadge } from "@/components/ui/badge";
import { getBoxCategory } from "@/lib/config/box-categories";
import { getStatusLabel } from "@/lib/config/status";
import { trackByCode, type TrackingResult } from "@/lib/services/tracking";
import type { BoxStatus } from "@/lib/types";
import { formatDateTime } from "@/lib/utils/format";
import { decodeTrackingCode } from "@/lib/utils/tracking-code";
import { publicPages } from "@/lib/i18n/catalogs/public-pages";
import { getLocale } from "@/lib/i18n/server";
import { translator } from "@/lib/i18n/translate";

type T = ReturnType<typeof translator<typeof publicPages>>;
type Found = NonNullable<TrackingResult>;

/** Dónde está la carga, dicho como se lo diría una persona del mostrador. */
const BOX_HEADLINES = {
  "pre-alertada": "Estamos esperando tu carga.",
  recibida: "Tu carga está en nuestra bodega.",
  categorizada: "Tu carga está en nuestra bodega.",
  "en-bodega": "Tu carga está en nuestra bodega.",
  "cargada-en-camion": "Tu carga ya está en el camión.",
  "en-transito": "Tu carga va en camino a México.",
  "en-destino": "Tu carga ya llegó a México.",
  entregada: "Tu carga ya fue entregada.",
  "excede-categoria": "Tu carga necesita atención. Comunícate con A&L.",
  rechazada: "Tu carga necesita atención. Comunícate con A&L.",
} as const satisfies Record<BoxStatus, keyof typeof publicPages>;

/** Estado e historial comunes; en una recepción solo existen si todas las piezas van en la misma etapa. */
function describe(result: Found, locale: Awaited<ReturnType<typeof getLocale>>, t: T) {
  if (result.type === "reception") {
    const [first] = result.pieces, same = result.pieces.every((piece) => piece.status === first!.status);
    const lastAt = result.pieces.flatMap((piece) => piece.timeline.map((event) => event.at)).sort().at(-1);
    return {
      summary: result.pieces.length === 1 ? t("Recibo {code} · 1 pieza", { code: result.code }) : t("Recibo {code} · {count} piezas", { code: result.code, count: result.pieces.length }),
      headline: same ? t(BOX_HEADLINES[first!.status]) : t("Tus piezas van en etapas distintas."),
      status: same ? first!.status : undefined, timeline: same ? first!.timeline : undefined, lastAt, destination: undefined,
    };
  }
  const { status, timeline } = result.item, lastAt = timeline.at(-1)?.at;
  const label = getStatusLabel(status, locale);
  if (result.type === "box") return {
    summary: t("Caja {code} · {category}", { code: result.item.code, category: result.item.categoryName ?? getBoxCategory(result.item.categoryId)?.name ?? result.item.categoryId }),
    headline: t(BOX_HEADLINES[result.item.status]), status, timeline, lastAt, destination: result.destinationCity,
  };
  if (result.type === "shipment") return {
    summary: result.boxes.length === 1 ? t("Envío {code} · {count} caja", { code: result.item.code, count: 1 }) : t("Envío {code} · {count} cajas", { code: result.item.code, count: result.boxes.length }),
    headline: result.item.destinationCity ? t("{status} hacia {destination}.", { status: label, destination: result.item.destinationCity }) : t("{status}.", { status: label }),
    status, timeline, lastAt, destination: undefined,
  };
  return {
    summary: t("Camión {code} · {count} cajas", { code: result.item.code, count: result.item.boxIds.length }),
    headline: t("Guía máster {status}.", { status: label.toLowerCase() }), status, timeline, lastAt, destination: result.item.destinationCity || undefined,
  };
}

export default async function TrackingDetailPage({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const [result, locale] = await Promise.all([trackByCode(codigo), getLocale()]);
  const t = translator(publicPages, locale);
  if (!result) return <NotFound code={decodeTrackingCode(codigo)} t={t} />;
  const { summary, headline, status, timeline, lastAt, destination } = describe(result, locale, t);
  const historyTitle = result.type === "truck" ? t("Historial del camión") : result.type === "shipment" ? t("Historial del envío") : result.type === "reception" ? t("Por dónde va tu carga") : t("Historial de la caja");

  return <>
    <MarketingHeader />
    <main>
      <section className="bg-cream-100 px-5 py-14 sm:px-8 lg:px-18">
        <div className="mx-auto flex max-w-5xl flex-col gap-4">
          <p className="text-over font-semibold uppercase text-label-600">{summary}</p>
          <h1 className="font-display text-[2.5rem] font-extrabold leading-[1] tracking-[-.04em] text-navy-900 sm:text-[4rem]">{headline}</h1>
          <div className="flex flex-wrap items-center gap-3.5">
            {status && <span className="rounded-full bg-brand-700 px-3.5 py-2.5 text-over font-semibold uppercase tracking-[.1em] text-white">{getStatusLabel(status, locale)}</span>}
            {lastAt && <span className="text-base text-ink-700">{t("Última actualización: {date}", { date: formatDateTime(lastAt, locale) })}</span>}
          </div>
          {destination && <p className="text-lg text-ink-700">{t("Destino: {destination}.", { destination })}</p>}
        </div>
      </section>

      <section className="bg-white px-5 py-14 sm:px-8 lg:px-18">
        <div className="mx-auto flex max-w-5xl flex-col gap-12">
          {result.type === "reception" && <div>
            <h2 className="font-display text-3xl font-bold tracking-[-.02em] text-navy-900">{t("Tus piezas")}</h2>
            <ul className="mt-6 grid gap-3">{result.pieces.map((piece, index) => <li key={piece.id}>
              <Link href={`/rastrear/${encodeURIComponent(piece.code)}`} className="flex min-h-16 items-center justify-between gap-3 rounded-lg border border-line-300 bg-cream-50 px-4 py-4 transition hover:border-navy-900">
                <span className="flex min-w-0 flex-col gap-2">
                  <span className="text-lg font-bold leading-tight text-navy-900">{t("Pieza {index} de {total}", { index: index + 1, total: result.pieces.length })}</span>
                  <span className="text-base text-ink-700">{piece.code}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2"><StatusBadge status={piece.status} /><ChevronRight aria-hidden="true" className="size-5 text-ink-500" /></span>
              </Link>
            </li>)}</ul>
          </div>}
          {timeline && <div className="flex flex-col gap-7">
            <h2 className="font-display text-3xl font-bold tracking-[-.02em] text-navy-900">{historyTitle}</h2>
            <PublicTimeline kind={result.type === "reception" ? "box" : result.type} status={status!} events={timeline} locale={locale} />
          </div>}
          {result.type === "shipment" && <div className="rounded-xl border border-line-300 bg-cream-50 p-6">
            <h3 className="font-display text-h2 font-semibold text-navy-900">{t("Cajas en este envío")}</h3>
            <ul className="mt-4 grid gap-2.5">{result.boxes.map((box) => <li key={box.id} className="flex items-center justify-between gap-3 rounded-md bg-white px-4 py-3">
              <span className="text-sm font-semibold text-navy-900">{box.code} <span className="font-normal text-ink-500">{box.categoryName ?? getBoxCategory(box.categoryId)?.name ?? box.categoryId}</span></span>
              <span className="text-xs font-medium text-brand-700">{getStatusLabel(box.status, locale)}</span>
            </li>)}</ul>
            <p className="mt-4 text-sm leading-6 text-ink-500">{t("Recibe {name}.", { name: result.recipientFirstName })}</p>
          </div>}
          <p className="rounded-xl bg-cream-100 p-5 text-base leading-7 text-ink-700">{result.type === "shipment" ? t("Por privacidad mostramos únicamente la ciudad de destino y el primer nombre de quien recibe.") : t("Por privacidad, aquí no mostramos nombres, teléfonos ni direcciones.")}</p>
        </div>
      </section>

      <section className="border-t border-line-200 bg-cream-50 px-5 py-12 sm:px-8 lg:px-18">
        <div className="mx-auto flex max-w-5xl flex-col gap-4">
          <p className="text-base font-medium text-ink-700">{t("Consultar otro número")}</p>
          <div className="max-w-2xl"><TrackingSearch /></div>
        </div>
      </section>
    </main>
    <MarketingFooter />
  </>;
}

function NotFound({ code, t }: { code: string; t: T }) {
  return <>
    <MarketingHeader />
    <main className="bg-cream-50 px-5 py-20 sm:px-8">
      <div className="mx-auto flex max-w-2xl flex-col gap-7 rounded-xl border border-line-300 bg-white p-8 shadow-pop sm:p-12">
        <TrackingSearch />
        <div className="flex flex-col items-center gap-5 rounded-lg bg-cream-100 px-6 py-11 text-center">
          <svg viewBox="0 0 180 120" fill="none" role="img" aria-label={t("Caja vacía")} className="w-45">
            <polygon points="90,26 150,50 90,74 30,50" fill="#fff" stroke="#C9BFAD" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="150,50 150,84 90,108 90,74" fill="#EFE7DA" stroke="#C9BFAD" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="30,50 90,74 90,108 30,84" fill="#E7DECE" stroke="#C9BFAD" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M84 44 L96 56 M96 44 L84 56" stroke="#B3261E" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div className="flex max-w-md flex-col gap-2">
            <h1 className="font-display text-3xl font-bold leading-tight tracking-[-.02em] text-navy-900">{t("No encontramos ese número")}</h1>
            <p className="text-base leading-relaxed text-ink-700">{t("Revisa que {code} sea igual al número grande de tu recibo. Empieza con BX.", { code })}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/rastrear" className="inline-flex h-12 items-center rounded-lg border-[1.5px] border-navy-900 px-5 text-sm font-semibold text-navy-900">{t("Intentar de nuevo")}</Link>
            <Link href="/#faq" className="inline-flex h-12 items-center px-5 text-sm font-semibold text-brand-700">{t("Ver preguntas frecuentes")}</Link>
          </div>
        </div>
      </div>
    </main>
    <MarketingFooter />
  </>;
}
