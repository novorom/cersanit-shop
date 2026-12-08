const MISSING_IMAGE_PATHS = new Set(["/placeholder.jpg", "/images/tiles/placeholder.jpg"])

export function normalizeProductImages(urls: ReadonlyArray<string | null | undefined>): string[] {
  return [...new Set(urls.flatMap((url) => (url || "").split(/;(?=\s*(?:https?:\/\/|\/[^/]))/i))
    .map((url) => url.trim())
    .filter((url) => /^(?:https?:\/\/[^/\s]+\/|\/[^/])/i.test(url) && !MISSING_IMAGE_PATHS.has(url)))]
}

export function productImageCandidates(urls: ReadonlyArray<string | null | undefined>, width: number, quality = 80): string[] {
  return [...new Set(normalizeProductImages(urls).flatMap((url) => {
    if (url.startsWith("/") || /^https?:\/\/images\.weserv\.nl\//i.test(url)) return [url]
    const clean = url.replace(/^https?:\/\//i, "")
    const source = /[&?#]/.test(clean) ? encodeURIComponent(clean) : clean
    return [`https://images.weserv.nl/?url=${source}&w=${width}&output=webp&q=${quality}&il`, url]
  }))]
}
