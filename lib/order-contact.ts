const WHATSAPP = "https://wa.me/79052050900"
export const SALES_PHONE = "+79052050900"

export function whatsappHref(message: string) {
  return `${WHATSAPP}?text=${encodeURIComponent(message)}`
}

export function roundOrderQuantity(value: number, step: number) {
  const count = Number.isFinite(value) ? Math.max(1, Math.ceil(Number((value / step).toFixed(10)))) : 1
  return Number((count * step).toFixed(4))
}
