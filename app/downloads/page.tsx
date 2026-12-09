import type { Metadata } from "next"
import Link from "next/link"
import { ChevronRight, Download, FileText, Shield, BookOpen } from "lucide-react"
const SITE_URL = "https://www.opt-plitki-spb.ru"
export const metadata: Metadata = {
  title: "Документы, сертификаты и инструкции по укладке",
  description: "Как запросить документы на плитку и керамогранит. Инструкции по укладке и ссылки на каталог.",
  alternates: { canonical: `${SITE_URL}/downloads` },
  openGraph: { title: "Документы и сертификаты", url: `${SITE_URL}/downloads`, siteName: "Керамогранит Опт", locale: "ru_RU", type: "website" },
}
const sections = [
  {
    icon: Shield,
    title: "Сертификаты качества",
    desc: "Нужен сертификат или декларация на конкретный товар? Сообщите менеджеру артикул и производителя.",
    items: [
      { name: "Запросить документ на товар", format: "Контакты", url: "/contacts", ext: false, highlight: true },
    ],
  },
  {
    icon: BookOpen,
    title: "Инструкции по укладке",
    desc: "Материалы по укладке плитки и керамогранита.",
    items: [
      { name: "Инструкция по укладке керамогранита", format: "Статья", url: "/blog/kak-ukladyvat-plitku", ext: false },
      { name: "Инструкция по укладке керамической мозаики на сетке", format: "Статья", url: "/blog/kak-ukladyvat-mozaiku", ext: false },
      { name: "Рекомендации по затирке швов", format: "Статья", url: "/blog/rekomendatsii-po-zatirke", ext: false },
    ],
  },
  {
    icon: FileText,
    title: "Каталоги продукции",
    desc: "Актуальный ассортимент плитки с характеристиками и изображениями.",
    items: [
      { name: "Онлайн-каталог: проверьте наличие в карточке товара", format: "Онлайн", url: "/catalog", ext: false, highlight: true },
      { name: "Каталог коллекций Lincer с описаниями", format: "Онлайн", url: "/collections", ext: false },
    ],
  },
]
export default function DownloadsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-muted/50 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Главная</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground font-medium">Документы и загрузки</span>
          </nav>
        </div>
      </div>
      <section className="bg-primary text-primary-foreground py-12">
        <div className="mx-auto max-w-7xl px-4">
          <h1 className="text-3xl lg:text-4xl font-bold mb-3">Документы, сертификаты и инструкции</h1>
          <p className="text-primary-foreground/80 text-lg max-w-2xl">Как запросить документы на товар, где посмотреть каталог и прочитать инструкции по укладке.</p>
        </div>
      </section>
      <div className="mx-auto max-w-4xl px-4 py-12 lg:py-16">
        <div className="flex flex-col gap-10">
          {sections.map(section => (
            <div key={section.title}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <section.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">{section.title}</h2>
                  <p className="text-sm text-muted-foreground">{section.desc}</p>
                </div>
              </div>
              <div className="flex flex-col gap-2 ml-13">
                {section.items.map(item => (
                  <a key={item.name}
                    href={item.url}
                    target={item.ext ? "_blank" : undefined}
                    rel={item.ext ? "noopener noreferrer" : undefined}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all hover:shadow-sm group ${item.highlight ? "border-primary/30 bg-primary/5 hover:border-primary/50" : "border-border bg-card hover:border-primary/30"}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <Download className="h-4 w-4 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                      <span className={`text-sm font-medium leading-snug ${item.highlight ? "text-primary" : "text-foreground"}`}>{item.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full ml-3 shrink-0">{item.format}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <p className="text-muted-foreground mb-4">Не нашли нужный документ? Свяжитесь с нами</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="tel:+79052050900" className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors">
              +7 (905) 205-09-00
            </a>
            <Link href="/catalog" className="inline-flex items-center justify-center gap-2 border border-border text-foreground px-6 py-3 rounded-xl font-medium hover:bg-muted transition-colors">
              Перейти в каталог
            </Link>
          </div>
        </div>
      </div>
      {/* Ссылка на статью блога */}
      <div className="mx-auto max-w-4xl mt-8 mb-4 px-4">
        <div className="flex items-center gap-4 p-5 rounded-xl border border-border bg-muted/30 hover:border-primary transition-colors">
          <div className="flex-shrink-0 text-3xl">📖</div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Статья по теме</p>
            <a href="/blog/sertifikaty-kachestva" className="font-semibold text-foreground hover:text-primary transition-colors">
              Сертификаты качества Lincer — что они означают и зачем нужны
            </a>
            <p className="text-sm text-muted-foreground mt-1">Узнайте, какие стандарты подтверждают качество плитки</p>
          </div>
        </div>
      </div>
    </div>
  )
}
