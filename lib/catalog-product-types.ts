export function normalizeProductType(value: string) {
  const name = value.trim().toLowerCase()
  if (name === "керамическая плитка" || name === "плитка") return "Плитка"
  if (name === "мозаика") return "Мозаика"
  if (name === "керамогранит") return "Керамогранит"
  if (name === "ступени" || name === "ступень") return "Ступень"
  return value.trim()
}

export function readProductTypes(params: Pick<URLSearchParams, "getAll">): string[] {
  return [...new Set(params.getAll("product_type").map(normalizeProductType).filter(Boolean))]
}

export function withProductTypes(url: URL, values: string[]) {
  const params = new URLSearchParams(url.search)
  params.delete("product_type")
  for (const value of [...new Set(values.map(normalizeProductType).filter(Boolean))]) {
    params.append("product_type", value)
  }
  return params
}

type CatalogProductType = { product_type: string; name: string; material_type?: string }

export function matchesProductType(product: CatalogProductType, values: string[]) {
  if (!values.length) return true
  const types = values.map(normalizeProductType)
  const type = normalizeProductType(product.product_type)
  if (types.includes(type)) return true

  // Some imported items explicitly named «Плитка» have a generic porcelain
  // category and no material. Keep them discoverable as tile too, without
  // changing their stored classification or matching an explicit porcelain item.
  const name = product.name.trim()
  if (types.includes("Мозаика") && type === "Керамогранит" && /(?:^|[^а-яё])мозаика(?:$|[^а-яё])/i.test(name)) return true

  const material = product.material_type?.trim()
  return types.includes("Плитка")
    && type === "Керамогранит"
    && (!material || normalizeProductType(material) === "Плитка")
    && /^плитка(?:\s|$)/i.test(name)
    && !/керамогранит/i.test(name)
}
