import 'server-only'
import { createServiceClient, isSupabaseConfigured } from '@/lib/supabase/server'
import type { Settings } from '@/lib/types'

export const DEFAULT_SETTINGS: Settings = {
  order_email: 'objednavky@vita-pro.sk',
  registration_notify_email: 'objednavky@vita-pro.sk',
  sales_name: 'Obchodné oddelenie',
  sales_email: 'objednavky@vita-pro.sk',
  sales_phone: '',
  auto_approve_known_ico: false,
  crate_size: 12,
  cancel_window_minutes: 120,
  crate_sku: '80000225',
  crate_erp_name: 'VITAPRO prepravka na 12 ks',
  vat_rate: 5,
  crate_fee: 20,
}

/** Ceny bez DPH podľa product_id. Volať LEN pre schváleného klienta alebo admina. */
export async function getProductPrices(): Promise<Record<string, number>> {
  if (!isSupabaseConfigured()) return {}
  const { data, error } = await createServiceClient().from('product_prices').select('product_id, price_net')
  if (error) {
    // Pred spustením migrácie 0006 tabuľka neexistuje – web ide ďalej bez cien.
    console.error('[prices]', error.message)
    return {}
  }
  return Object.fromEntries((data ?? []).map((r) => [r.product_id as string, Number(r.price_net)]))
}

export async function getSettings(): Promise<Settings> {
  if (!isSupabaseConfigured()) return DEFAULT_SETTINGS
  const { data } = await createServiceClient().from('settings').select('*').eq('id', 1).maybeSingle<Settings>()
  const merged = { ...DEFAULT_SETTINGS, ...(data ?? {}) }
  // numeric stĺpce môžu prísť ako text
  return { ...merged, vat_rate: Number(merged.vat_rate), crate_fee: Number(merged.crate_fee) }
}

export const COMPANY = {
  name: 'AQUA PRO EUROPE, a.s.',
  street: 'Pod Furčou 7',
  city: '040 01 Košice',
  ico: '50886771',
  dic: '2120511745',
  icDph: 'SK2120511745',
  register: 'Obchodnom registri Mestského súdu Košice, oddiel Sa, vložka č. 1695/V',
  producer: 'Výskumný ústav ovocných a okrasných drevín a.s., Prievidzská 1457/73, 972 01 Bojnice',
}
