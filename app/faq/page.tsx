import type { Metadata } from "next"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

const SITE_URL = "https://www.opt-plitki-spb.ru"
const PHONE = "+7 (905) 205-09-00"
const PHONE_RAW = "+79052050900"

export const metadata: Metadata = {
  title: "Вопросы и ответы о плитке и керамограните | Керамогранит Опт",
  description: "Ответы на частые вопросы о плитке и керамограните: доставка, оплата, возврат, расчёт количества, укладка. Официальный дилер в Санкт-Петербурге.",
  alternates: { canonical: `${SITE_URL}/faq` },
  openGraph: {
    title: "Вопросы и ответы о плитке и керамограните | Керамогранит Опт",
    description: "Ответы на частые вопросы: доставка, оплата, возврат, расчёт количества плитки. Официальный дилер ведущих брендов в Санкт-Петербурге.",
    url: `${SITE_URL}/faq`,
    siteName: "Керамогранит Опт",
    locale: "ru_RU",
    type: "website",
  },
}

const faqs = [
  {
    category: "Заказ и оплата",
    items: [
      { q: "Как оформить заказ?", a: "Добавьте товары в корзину и оформите заказ онлайн, или позвоните нам по телефону +7 (905) 205-09-00. Менеджер подтвердит наличие и согласует удобное время доставки." },
      { q: "Какие способы оплаты вы принимаете?", a: "Доступный способ оплаты согласуем при подтверждении заказа. Для юридических лиц возможна оплата по счёту." },
      { q: "Можно ли забрать заказ самовывозом?", a: "Да, самовывоз со склада в Янино (Ленинградская обл.). Склад работает Пн–Пт 10:00–16:45. Перед приездом рекомендуем позвонить и подтвердить наличие." },
    ]
  },
  {
    category: "Доставка",
    items: [
      { q: "Как быстро вы доставляете?", a: "Срок доставки по Санкт-Петербургу и Ленинградской области согласуем при подтверждении заказа. Он зависит от наличия товара, объёма заказа и адреса." },
      { q: "Сколько стоит доставка?", a: "Стоимость доставки рассчитывается индивидуально в зависимости от адреса и объёма заказа. В корзине указана сумма без доставки. Менеджер согласует её стоимость отдельно." },
      { q: "Доставляете ли вы в регионы?", a: "Да, отправляем заказы транспортными компаниями по всей России. Стоимость и сроки рассчитываются индивидуально." },
    ]
  },
  {
    category: "Возврат и обмен",
    items: [
      { q: "Можно ли вернуть плитку?", a: "Да, принимаем возврат неиспользованной плитки в оригинальной упаковке в течение 14 дней с момента покупки. Плитка должна быть в товарном состоянии." },
      { q: "Что делать если пришла битая плитка?", a: "При получении товара обязательно проверьте упаковку. Если обнаружите повреждения — зафиксируйте это в накладной и сразу свяжитесь с нами. Заменим за наш счёт." },
      { q: "Можно ли обменять плитку одного цвета на другой?", a: "Да, обмен возможен при наличии нужного товара на складе. Плитка должна быть в оригинальной упаковке и без следов использования." },
    ]
  },
  {
    category: "Выбор и расчёт",
    items: [
      { q: "Как рассчитать количество плитки?", a: "Измерьте площадь укладки в м², добавьте 10–15% на подрезку. Для диагональной укладки добавьте 20%. Наши менеджеры помогут с расчётом бесплатно." },
      { q: "Какую плитку выбрать для ванной?", a: "Для стен подойдёт любая настенная плитка или керамогранит. Для пола обязательно выбирайте нескользкую поверхность (R9 и выше). Рекомендуем коллекции Calacatta, Lofthouse, Deco." },
      { q: "Какой формат плитки лучше для маленькой ванной?", a: "Для маленьких помещений хорошо работает крупный формат 60x60 или 30x60 — он визуально увеличивает пространство. Маленькая плитка 20x40 создаёт обратный эффект." },
      { q: "Есть ли у вас образцы плитки?", a: "Да, образцы можно посмотреть в нашем шоуруме. Также при заказе от определённой суммы возможна отправка образцов. Уточните у менеджера." },
    ]
  },
  {
    category: "Укладка и уход",
    items: [
      { q: "Какой клей использовать для плитки?", a: "Для настенной плитки подойдёт стандартный плиточный клей С1. Для крупного формата и напольного керамогранита рекомендуем С2. Для влажных помещений — влагостойкий клей." },
      { q: "Через сколько можно ходить по плитке после укладки?", a: "По керамограниту можно ходить через 24 часа после укладки. Полную нагрузку давать через 72 часа. Затирку швов делать не раньше чем через 24 часа." },
      { q: "Чем мыть керамогранит?", a: "Для повседневного ухода достаточно воды и нейтрального моющего средства. Не используйте кислоты и абразивы. Для удаления известкового налёта — специализированные средства для керамогранита." },
    ]
  },
]

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-muted/50 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Главная</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground font-medium">Вопросы и ответы</span>
          </nav>
        </div>
      </div>

      <section className="bg-primary text-primary-foreground py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h1 className="text-3xl lg:text-4xl font-bold">Вопросы и ответы</h1>
          <p className="mt-4 text-primary-foreground/80 text-lg max-w-2xl">Ответы на частые вопросы о плитке, доставке, оплате и укладке.</p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl mx-auto space-y-12">
            {faqs.map((section) => (
              <div key={section.category}>
                <h2 className="text-xl font-bold text-foreground mb-6 pb-3 border-b border-border">{section.category}</h2>
                <div className="space-y-6">
                  {section.items.map((item, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-6">
                      <h3 className="font-semibold text-foreground text-lg mb-3">{item.q}</h3>
                      <p className="text-muted-foreground leading-relaxed">{item.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="max-w-3xl mx-auto mt-12 rounded-xl bg-primary text-primary-foreground p-8 text-center">
            <h2 className="text-xl font-bold mb-3">Не нашли ответ?</h2>
            <p className="text-primary-foreground/80 mb-6">Позвоните нам или напишите — поможем с выбором плитки и оформлением заказа.</p>
            <a href={`tel:${PHONE_RAW}`} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-foreground font-medium hover:bg-white/90 transition-colors">
              {PHONE}
            </a>
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
              <Link href="/delivery" className="underline underline-offset-4">Доставка и самовывоз</Link>
              <Link href="/contacts" className="underline underline-offset-4">Контакты и часы работы</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
