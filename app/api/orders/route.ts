import { NextRequest, NextResponse } from 'next/server'
import { deliverLead } from '../../../lib/lead-delivery'

type OrderItem = { name: string; price: number; quantity: number }

function isOrderItem(item: unknown): item is OrderItem {
  const value = item as Partial<OrderItem> | null
  return typeof value?.name === 'string' && value.name.trim().length > 0
    && typeof value.price === 'number' && Number.isFinite(value.price) && value.price >= 0
    && typeof value.quantity === 'number' && Number.isFinite(value.quantity) && value.quantity > 0
    && Number.isFinite(value.price * value.quantity)
}

export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID()
  const body = await request.json().catch(() => null)
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const contactValue = typeof body?.contactValue === 'string' ? body.contactValue.trim() : ''
  const contactLabels = { phone: 'Телефон', telegram: 'Telegram', email: 'Email' }
  const method: unknown = body?.contactMethod
  const items: unknown = body?.items

  if (!Array.isArray(items) || !items.length || !items.every(isOrderItem)
    || !name || !contactValue || (method !== 'phone' && method !== 'telegram' && method !== 'email')
    || typeof body.total !== 'number' || !Number.isFinite(body.total) || body.total < 0) {
    return NextResponse.json({ error: 'Проверьте товары и контактные данные', requestId }, { status: 400 })
  }

  const itemsList = items.map((item) =>
    `${item.name} × ${item.quantity} — ${(item.price * item.quantity).toLocaleString('ru-RU')} ₽`)
  const text = [
    '🛒 НОВЫЙ ЗАПРОС НА ЗАКАЗ',
    `Имя: ${name}`,
    `${contactLabels[method]}: ${contactValue}`,
    '',
    ...itemsList,
    '',
    `Итого без доставки: ${body.total.toLocaleString('ru-RU')} ₽`,
    'Доставка: рассчитывается индивидуально',
    'Сумма по данным корзины; окончательную цену подтверждает менеджер.',
  ].join('\n')

  if (!await deliverLead({ id: requestId, kind: 'order', text })) {
    return NextResponse.json({ error: 'Не удалось подтвердить отправку заказа', requestId }, { status: 503 })
  }

  return NextResponse.json({ success: true, message: 'Заказ успешно отправлен', orderId: requestId, requestId })
}
