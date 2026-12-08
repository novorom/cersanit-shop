import type { Product } from "@/lib/products-data"

const VERIFIED_PHOTOS: Partial<Record<string, { slug: string; legacyPath: string; original: string }>> = {
  // SG934900N\GR: https://lincer.ru/catalog/plitka/sg934900n_gr_stupen_frontalnaya_boreale_seryy/
  "lincer-400345": {
    slug: "-sg934900ngr-30x30x08-kerama-marazzi-",
    legacyPath: "/iblock/991/991f22d3b7aff2c7c720ea411afb175b.webp",
    original: "https://lincer.ru/upload/iblock/991/991f22d3b7aff2c7c720ea411afb175b.jpg",
  },
  // SG934900N\GR\AN: https://lincer.ru/catalog/plitka/sg934900n_gr_an_stupen_uglovaya_boreale_seryy/
  "lincer-400346": {
    slug: "-sg934900ngran-30x30x08-kerama-marazzi-",
    legacyPath: "/iblock/d9f/d9f80755edccf46a9f5d20144af28def.webp",
    original: "https://lincer.ru/upload/iblock/d9f/d9f80755edccf46a9f5d20144af28def.jpg",
  },
  // SG23032N: https://lincer.ru/catalog/plitka/puatu_miks_sg23032n_kg_20_23_1_kerama_maratstsi/
  "lincer-404745": {
    slug: "-sg23032n-20x231x07-kerama-marazzi-",
    legacyPath: "/resize_cache/iblock/a0c/400_400_1/a0cd03ce6b8bf25de63a3f73af1e0089.webp",
    original: "https://lincer.ru/upload/iblock/a0c/a0cd03ce6b8bf25de63a3f73af1e0089.jpg",
  },
}

const LEGACY_PREFIX = "https://lincer.ru/upload/dev2fun.imagecompress/webp"

export function withVerifiedLincerPhoto<T extends Pick<Product, "id" | "slug" | "main_image" | "images">>(product: T): T {
  const match = Object.prototype.hasOwnProperty.call(VERIFIED_PHOTOS, product.id) ? VERIFIED_PHOTOS[product.id] : undefined
  if (!match || match.slug !== product.slug) return product
  const legacy = LEGACY_PREFIX + match.legacyPath
  const replaceLegacy = (url: string) => url.split(";").map((part) => part.trim() === legacy ? match.original : part).join(";")
  const main_image = product.main_image === legacy ? match.original : product.main_image
  const images = product.images?.map(replaceLegacy)
  return { ...product, main_image, images }
}
