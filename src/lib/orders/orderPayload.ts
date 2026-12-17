import { lineNet, priceTotals } from '@/lib/pricing'
import { RECURRENCE_LABEL, type OrderCustomer, type OrderDeliveryAddress, type Recurrence } from '@/lib/types'

// Strojovo čitateľná objednávka pre internú AI / import do interného systému.
// Štruktúru NEMENIŤ bez zvýšenia verzie v poli `schema` – interná AI sa na
// ňu spolieha. Nové polia pridávať len ako nepovinné.
export const ORDER_SCHEMA_VERSION = 'vitapro.order.v1'

export type OrderPayload = {
  schema: typeof ORDER_SCHEMA_VERSION
  order_number: string
  created_at: string
  customer: OrderCustomer
  delivery: {
    address: OrderDeliveryAddress
    requested_date: string | null
  }
  /** unit_price_net / line_net (bez DPH, €) – nepovinné, pridané vo v1 spolu s `pricing`. */
  items: { line: number; sku: string; name: string; quantity: number; unit: 'ks'; unit_price_net?: number; line_net?: number }[]
  totals: { units: number; crates: number; crate_size: number }
  /** Prepravky ako samostatná položka interného systému (nepovinné, pridané vo v1). */
  packaging?: { sku: string; name: string; quantity: number; unit: 'ks' }
  /**
   * Trvalá objednávka (nepovinné, pridané vo v1): dodávky plánuje interný
   * systém v danom intervale od delivery.requested_date. Ak replaces_order_number
   * nie je null, táto objednávka NAHRÁDZA uvedenú trvalú objednávku.
   */
  standing?: { interval: Recurrence; label: string; replaces_order_number: string | null }
  /** Ceny objednávky v € (nepovinné, pridané vo v1). DPH zo súčtu bez DPH. */
  pricing?: { currency: 'EUR'; vat_rate: number; total_net: number; total_vat: number; total_gross: number }
  note: string | null
}

export type OrderPayloadInput = {
  orderNumber: string
  createdAt: string
  customer: OrderCustomer
  delivery: OrderDeliveryAddress
  requestedDate: string | null
  note: string
  crateSize: number
  items: { sku: string; name: string; quantity: number; unit_price_net?: number | null }[]
  /** Sadzba DPH; ceny sa do payloadu dajú len ak ju majú všetky položky. */
  vatRate?: number | null
  crate?: { sku: string; name: string }
  recurrence?: Recurrence | null
  replacesOrderNumber?: string | null
}

export function buildOrderPayload(input: OrderPayloadInput): OrderPayload {
  const units = input.items.reduce((sum, i) => sum + i.quantity, 0)
  const priced =
    input.vatRate != null && input.items.length > 0 && input.items.every((i) => i.unit_price_net != null)
      ? priceTotals(input.items.map((i) => ({ quantity: i.quantity, unit_price_net: Number(i.unit_price_net) })), Number(input.vatRate))
      : null
  return {
    schema: ORDER_SCHEMA_VERSION,
    order_number: input.orderNumber,
    created_at: input.createdAt,
    customer: input.customer,
    delivery: { address: input.delivery, requested_date: input.requestedDate },
    items: input.items.map((i, idx) => ({
      line: idx + 1,
      sku: i.sku,
      name: i.name,
      quantity: i.quantity,
      unit: 'ks' as const,
      ...(priced ? { unit_price_net: Number(i.unit_price_net), line_net: lineNet({ quantity: i.quantity, unit_price_net: Number(i.unit_price_net) }) } : {}),
    })),
    totals: { units, crates: Math.floor(units / input.crateSize), crate_size: input.crateSize },
    ...(input.crate?.sku
      ? { packaging: { sku: input.crate.sku, name: input.crate.name, quantity: Math.floor(units / input.crateSize), unit: 'ks' as const } }
      : {}),
    ...(input.recurrence
      ? {
          standing: {
            interval: input.recurrence,
            label: RECURRENCE_LABEL[input.recurrence],
            replaces_order_number: input.replacesOrderNumber ?? null,
          },
        }
      : {}),
    ...(priced ? { pricing: { currency: 'EUR' as const, ...priced } } : {}),
    note: input.note.trim() ? input.note.trim() : null,
  }
}
