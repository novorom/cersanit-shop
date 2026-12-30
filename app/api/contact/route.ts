import { NextRequest, NextResponse } from 'next/server'
import { deliverLead } from '../../../lib/lead-delivery'

export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID()
  const body = await request.json().catch(() => null)
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : ''
  const message = typeof body?.message === 'string' ? body.message.trim() : ''

  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Заполните имя, email и сообщение', requestId }, { status: 400 })
  }

  const text = [
    '📧 НОВОЕ СООБЩЕНИЕ С САЙТА',
    `Имя: ${name}`,
    `Email: ${email}`,
    ...(phone ? [`Телефон: ${phone}`] : []),
    '',
    message,
  ].join('\n')

  if (!await deliverLead({ id: requestId, kind: 'contact', text })) {
    return NextResponse.json({ error: 'Не удалось подтвердить отправку сообщения', requestId }, { status: 503 })
  }

  return NextResponse.json({ success: true, message: 'Сообщение успешно отправлено', requestId })
}
