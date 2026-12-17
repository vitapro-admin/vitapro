// Výpočet cien objednávky. Počíta sa v centoch, aby nevznikali chyby
// zaokrúhľovania; DPH sa počíta zo súčtu bez DPH (ako na faktúre).

export type PricedLine = { quantity: number; unit_price_net: number }

export type PriceTotals = { vat_rate: number; total_net: number; total_vat: number; total_gross: number }

const toCents = (eur: number) => Math.round(eur * 100)

export function priceTotals(lines: PricedLine[], vatRate: number): PriceTotals {
  const netCents = lines.reduce((sum, l) => sum + l.quantity * toCents(l.unit_price_net), 0)
  const vatCents = Math.round((netCents * vatRate) / 100)
  return { vat_rate: vatRate, total_net: netCents / 100, total_vat: vatCents / 100, total_gross: (netCents + vatCents) / 100 }
}

export function lineNet(l: PricedLine): number {
  return (l.quantity * toCents(l.unit_price_net)) / 100
}

/** Cena s DPH za kus (na zobrazenie). */
export function withVat(priceNet: number, vatRate: number): number {
  return Math.round(toCents(priceNet) * (1 + vatRate / 100)) / 100
}

const EUR = new Intl.NumberFormat('sk-SK', { style: 'currency', currency: 'EUR' })

export function formatEur(eur: number): string {
  return EUR.format(eur)
}

/** „5 %“ bez zbytočných desatinných miest. */
export function formatRate(rate: number): string {
  return `${new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 2 }).format(rate)} %`
}
