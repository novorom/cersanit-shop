import type { Metadata } from "next"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { products } from "@/lib/products-data"
import { getCollectionSeo } from "@/lib/collection-seo"
import { ProductPageClient } from "./product-client"
import { ProductCard } from "@/components/product-card"
import { notFound } from "next/navigation"
import { getLincerPilotOffer, LINCER_PILOT_CHECKED_ON, withLincerPilotOffer } from "@/lib/lincer-pilot-offers"

const SITE_URL = "https://www.opt-plitki-spb.ru"

function schemaIdentifier(value?: string, maxLength = 70) {
  return value && value.length <= maxLength && !/\s/.test(value) ? value : undefined
}

export async function generateStaticParams() {
  return products
    .filter((p) => p.slug)
    .map((p) => ({ slug: p.slug as string }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const catalogProduct = products.find((p) => p.slug === slug)
  const product = catalogProduct && withLincerPilotOffer(catalogProduct)

  if (!product) {
    return { title: "Товар не найден", robots: { index: false, follow: true } }
  }

  const isUnit = ["Мозаика", "Ступень", "Плинтус", "Вставка", "Панно"].includes(product.product_type ?? "")
  const priceUnit = isUnit ? "₽/шт" : "₽/м²"
  const hasPrice = product.price_retail > 0
  const pricePrefix = getLincerPilotOffer(product) ? `Цена поставщика на ${LINCER_PILOT_CHECKED_ON}` : "Актуальная цена"
  const priceText = hasPrice
    ? `${pricePrefix}: ${product.price_retail.toLocaleString("ru-RU")} ${priceUnit}.`
    : "Уточните актуальную цену и наличие у менеджера."
  const cleanName = product.name.replace(/\s*\([^)]*\)\s*$/, "").trim()
  const includes = (part?: string) => Boolean(part && cleanName.toLowerCase().includes(part.toLowerCase()))
  const productFormat = product.format && !includes(product.format) && /\d/.test(product.format) ? ` ${product.format}` : ""
  const productBrand = product.brand && !includes(product.brand) ? ` — ${product.brand}` : ""
  const title = `${cleanName}${productFormat}${productBrand} — купить в СПб`

  // Уникальное описание: комбинируем характеристики + SEO текст коллекции
  const collectionSeo = product.collection ? getCollectionSeo(product.collection) : null
  const appText = collectionSeo?.application
    ? ` ${collectionSeo.application.slice(0, 120)}...`
    : ""
  const description =
    `Купить ${product.name} в Санкт-Петербурге оптом и в розницу. ${priceText}` +
    `${product.surface ? ` Поверхность: ${product.surface}.` : ""}` +
    `${product.color ? ` Цвет: ${product.color}.` : ""}` +
    `${product.format ? ` Формат ${product.format} см.` : ""}` +
    `${appText}` +
    ((product.stock_yanino ?? 0) > 0
      ? " Самовывоз со склада в Янино; доставку по СПб и ЛО уточняйте."
      : " Наличие и срок поставки уточняйте.")

  return {
    title,
    description: description.slice(0, 300),
    alternates: { canonical: `${SITE_URL}/catalog/${product.slug}` },
    ...(product.slug === "-" ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title,
      description: description.slice(0, 300),
      url: `${SITE_URL}/catalog/${product.slug}`,
      siteName: "Керамогранит Опт",
      locale: "ru_RU",
      type: "website",
      images: product.main_image
        ? [{ url: product.main_image, alt: product.name }]
        : [],
    },
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const catalogProduct = products.find((p) => p.slug === slug)
  const product = catalogProduct && withLincerPilotOffer(catalogProduct)

  if (!product) {
    notFound()
  }

  const isUnit = ["Мозаика", "Ступень", "Плинтус", "Вставка", "Панно"].includes(product.product_type ?? "")
  const priceUnit = isUnit ? "₽/шт" : "₽/м²"
  const collectionSeo = product.collection ? getCollectionSeo(product.collection) : null
  const collectionSlug = product.collection
    ? product.collection.toLowerCase().replace(/\s+/g, "-").replace(/[^a-zа-яё0-9-]/gi, "")
    : null

  // Preload главного фото через weserv
  const rawImage = product.main_image || (product.images && product.images[0])
  const preloadUrl = rawImage
    ? `https://images.weserv.nl/?url=${rawImage.replace("https://", "").replace("http://", "")}&w=900&output=webp&q=80&il`
    : null

  const supplierPilot = getLincerPilotOffer(product)
  const displayPrice = product.price_retail > 0
    ? `${supplierPilot ? `Цена Lincer на ${LINCER_PILOT_CHECKED_ON}` : "Цена"}: ${product.price_retail} ${priceUnit}.`
    : "Цена по запросу."
  // Do not publish dated public supplier prices as live merchant Offer data.
  const productSchema = product.price_retail > 0 && !supplierPilot ? {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: `${product.name}. Цена и наличие указаны на странице товара.`,
    ...(schemaIdentifier(product.sku || product.id, 50) ? { sku: schemaIdentifier(product.sku || product.id, 50) } : {}),
    ...(schemaIdentifier(product.bsu) ? { mpn: schemaIdentifier(product.bsu) } : {}),
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    ...(product.main_image ? { image: [product.main_image] } : {}),
    offers: {
      "@type": "Offer",
      "price": product.price_retail,
      "priceCurrency": "RUB",
      "itemCondition": "https://schema.org/NewCondition",
      ...((product.stock_yanino ?? 0) > 0 ? { availability: "https://schema.org/InStock" } : {}),
      "seller": {
        "@type": "Organization",
        "name": "Керамогранит Опт",
        "url": SITE_URL,
      },
      "url": `${SITE_URL}/catalog/${product.slug}`,
      "hasMerchantReturnPolicy": {
        "@type": "MerchantReturnPolicy",
        "applicableCountry": "RU",
        "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
        "merchantReturnDays": 14,
        "returnMethod": "https://schema.org/ReturnInStore",
        "returnFees": "https://schema.org/FreeReturn",
        "description": "Бесплатный возврат принимается на складе в Янино при условии, что товарный вид упаковки не нарушен.",
      },
    },
    ...(product.color ? { color: product.color } : {}),
    ...(product.material_type ? { material: product.material_type } : {}),
    ...(product.width && product.length
      ? { 
          width: { "@type": "QuantitativeValue", value: parseFloat(product.width), unitCode: "CMT" },
          height: { "@type": "QuantitativeValue", value: parseFloat(product.length), unitCode: "CMT" }
        }
      : {}),
  } : null

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Главная", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Каталог", item: `${SITE_URL}/catalog` },
      ...(product.collection && collectionSlug
        ? [{ "@type": "ListItem", position: 3, name: product.collection, item: `${SITE_URL}/collections/${collectionSlug}` }]
        : []),
      { "@type": "ListItem", position: product.collection ? 4 : 3, name: product.name, item: `${SITE_URL}/catalog/${product.slug}` },
    ],
  }

  return (
    <>
      {/* Preload главного фото */}
      {preloadUrl && (
        <link rel="preload" as="image" href={preloadUrl} fetchPriority="high" />
      )}

      {/* Schema.org — SSR, Яндекс видит без JS */}
      {productSchema && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, "\\u003c") }}
      />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c") }}
      />

      {/* Breadcrumb — SSR */}
      <div className="bg-muted/50 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground flex-wrap">
            <Link href="/" className="hover:text-primary transition-colors">Главная</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/catalog" className="hover:text-primary transition-colors">Каталог</Link>
            {product.collection && collectionSlug && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <Link href={`/collections/${collectionSlug}`} className="hover:text-primary transition-colors">
                  {product.collection}
                </Link>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground font-medium line-clamp-1">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Основной клиентский компонент */}
      <ProductPageClient slug={slug} />

      {/* SEO-блок с текстом коллекции — SSR, Яндекс читает без JS */}
      {collectionSeo && (
        <section className="bg-muted/30 border-t border-border py-10">
          <div className="mx-auto max-w-4xl px-4">
            <h2 className="text-lg font-bold text-foreground mb-3">
              О коллекции {product.collection}
            </h2>
            <div className="flex flex-col gap-3 text-sm text-foreground/75 leading-relaxed">
              <p>{collectionSeo.about}</p>
              <p>{collectionSeo.application}</p>
              <p>
                Купить <strong>{product.name}</strong> в Санкт-Петербурге с доставкой на склад Янино.
                {displayPrice}
                {product.surface ? ` Поверхность: ${product.surface}.` : ""}
                {product.wear_class ? ` Класс износостойкости: ${product.wear_class}.` : ""}
                {product.slip_class ? ` Класс скользкости: ${product.slip_class}.` : ""}
                {" "}Доставка по Санкт-Петербургу и Ленинградской области от 1 рабочего дня.
              </p>
            </div>
            <div className="mt-4">
              <Link
                href={`/collections/${collectionSlug}`}
                className="text-sm text-primary hover:underline"
              >
                Все товары коллекции {product.collection} →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Если нет текста коллекции — общий SEO-блок */}
      {!collectionSeo && (
        <section className="bg-muted/30 border-t border-border py-10">
          <div className="mx-auto max-w-4xl px-4">
            <h2 className="text-lg font-bold text-foreground mb-3">
              {product.name} — купить в СПб
            </h2>
            <p className="text-sm text-foreground/75 leading-relaxed">
              {product.name} — {product.product_type?.toLowerCase() || "керамическая плитка"} от 
              производителя {product.brand || "Керамогранит Опт"}.
              {product.format ? ` Формат ${product.format} см.` : ""}
              {product.surface ? ` Поверхность ${product.surface.toLowerCase()}.` : ""}
              {product.color ? ` Цвет: ${product.color}.` : ""}
              {" "}Сертифицирована в России. {(product.stock_yanino ?? 0) > 0 ? "В наличии на складе в Янино-1 (СПб)." : "Наличие и срок поставки уточняйте перед заказом."}
              Самовывоз бесплатный. Доставка по Санкт-Петербургу и Ленинградской области
              от 1 рабочего дня. {displayPrice} Артикул: {product.sku}.
            </p>
          </div>
        </section>
      )}
    </>
  )
}
