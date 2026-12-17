import { formatEur, formatRate, lineNet, priceTotals, withVat } from './pricing'

describe('pricing', () => {
  it('computes VAT from the net total, rounded to cents', () => {
    expect(priceTotals([{ quantity: 12, unit_price_net: 1.9 }], 5)).toEqual({ vat_rate: 5, total_net: 22.8, total_vat: 1.14, total_gross: 23.94 })
    expect(priceTotals([{ quantity: 18, unit_price_net: 1.9 }, { quantity: 6, unit_price_net: 1.9 }], 5).total_gross).toBe(47.88)
  })

  it('avoids floating point drift', () => {
    expect(lineNet({ quantity: 3, unit_price_net: 0.1 })).toBe(0.3)
    expect(withVat(1.9, 5)).toBe(2)
  })

  it('formats euros and rates the Slovak way', () => {
    expect(formatEur(23.94).replace(/\s/g, ' ')).toBe('23,94 €')
    expect(formatRate(5)).toBe('5 %')
  })
})

import { priceSchema, settingsSchema } from './validation'

describe('price input', () => {
  it('accepts Slovak decimal comma and empty for no price', () => {
    expect(priceSchema.parse('1,90')).toBe(1.9)
    expect(priceSchema.parse(' 1.9 ')).toBe(1.9)
    expect(priceSchema.parse('')).toBeNull()
    expect(priceSchema.safeParse('abc').success).toBe(false)
    expect(priceSchema.safeParse('1,999').success).toBe(false)
    expect(priceSchema.safeParse('-1').success).toBe(false)
  })

  it('parses VAT and crate fee in settings', () => {
    const r = settingsSchema.parse({
      order_email: 'a@b.sk', registration_notify_email: 'a@b.sk', sales_name: 'X', sales_email: 'a@b.sk', sales_phone: '',
      auto_approve_known_ico: false, crate_sku: '', crate_erp_name: '', cancel_window_minutes: '120', vat_rate: '5', crate_fee: '20,00',
    })
    expect(r.vat_rate).toBe(5)
    expect(r.crate_fee).toBe(20)
  })
})
