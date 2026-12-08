import type { Product } from "@/lib/products-data"

export const LINCER_PILOT_CHECKED_ON = "2026-12-08"

// Public supplier listing snapshot, not a dealer discount or a live Opt warehouse balance.
const offers = [
  {
    "id": "lincer-400345",
    "slug": "-sg934900ngr-30x30x08-kerama-marazzi-",
    "article": "SG934900N\\GR",
    "supplierItemCode": "УТ-00004106",
    "source": "https://lincer.ru/catalog/plitka/sg934900n_gr_stupen_frontalnaya_boreale_seryy/",
    "collection": "Бореале",
    "type": "Ступень",
    "format": "30x30",
    "thickness": "8",
    "width": "30",
    "length": "30",
    "unit": "piece",
    "price": 1589,
    "piecesPerBox": 4,
    "availability": "by_order"
  },
  {
    "id": "lincer-400346",
    "slug": "-sg934900ngran-30x30x08-kerama-marazzi-",
    "article": "SG934900N\\GR\\AN",
    "supplierItemCode": "УТ-00002814",
    "source": "https://lincer.ru/catalog/plitka/sg934900n_gr_an_stupen_uglovaya_boreale_seryy/",
    "collection": "Бореале",
    "type": "Ступень",
    "format": "30x30",
    "thickness": "8",
    "width": "30",
    "length": "30",
    "unit": "piece",
    "price": 2066,
    "piecesPerBox": 4,
    "availability": "by_order"
  },
  {
    "id": "lincer-404745",
    "slug": "-sg23032n-20x231x07-kerama-marazzi-",
    "article": "SG23032N",
    "supplierItemCode": "00038969",
    "source": "https://lincer.ru/catalog/plitka/puatu_miks_sg23032n_kg_20_23_1_kerama_maratstsi/",
    "collection": "Пуату",
    "type": "Керамогранит",
    "format": "20x23,1",
    "thickness": "7",
    "width": "20",
    "length": "23.1",
    "unit": "m2",
    "price": 2107,
    "piecesPerBox": 22,
    "sqmPerBox": 0.76,
    "availability": "supplier_stock",
    "quantityAtSupplier": 23.535
  }
] as const

export function getLincerPilotOffer(product: Pick<Product, "id" | "slug">) {
  return offers.find((offer) => offer.id === product.id && offer.slug === product.slug)
}

export function withLincerPilotOffer(product: Product): Product {
  const offer = getLincerPilotOffer(product)
  if (!offer) return product
  return {
    ...product,
    sku: offer.article,
    brand: "Kerama Marazzi",
    collection: offer.collection,
    product_type: offer.type,
    format: offer.format,
    color: "Серый",
    surface: "Матовая",
    material_type: "Керамогранит",
    width: offer.width,
    length: offer.length,
    thickness: offer.thickness,
    unit: offer.unit === "piece" ? "шт." : "м²",
    price_retail: offer.price,
    price_official: undefined,
    is_discount: false,
    pieces_per_box: offer.piecesPerBox,
    sqm_per_box: "sqmPerBox" in offer ? offer.sqmPerBox : undefined,
    stock_yanino: undefined,
    stock_factory: undefined,
    bsu: undefined,
    weight_box: undefined,
    specs: [],
    description: `${product.name}. Артикул производителя: ${offer.article}. Код поставщика Lincer: ${offer.supplierItemCode}. Цену и наличие подтверждаем при заказе.`,
  }
}
