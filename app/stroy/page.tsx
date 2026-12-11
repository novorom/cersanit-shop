import { readFileSync } from "node:fs"
import { join } from "node:path"
import type { Metadata } from "next"
import Script from "next/script"
import sourceItems from "./iltima-snapshot.json"

const SITE_URL = "https://www.opt-plitki-spb.ru"
const title = "Плитка и керамогранит для строителей в СПб"
const description = "Каталог плитки и керамогранита для подрядчиков. Уточните цену и наличие, запросите расчёт для объекта."
const source = readFileSync(join(process.cwd(), "data/tf-keramika-landing-v4.html"), "utf8")
const body = source.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? ""

const htmlEntities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (char) => htmlEntities[char] ?? char)
}

const countText = (n: number) => `Найдено: ${n} ${n % 10 === 1 && n % 100 !== 11 ? "позиция" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "позиции" : "позиций"}`
const firstRows = sourceItems.slice(0, 40).map(({ img, n, s, b, g, a }, index) => {
  const visual = img
    ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(n)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
    : '<span>Фото по запросу</span>'
  return `<button class="row" data-i="${index}"><div class="sw">${visual}</div><div><div class="nm">${escapeHtml(n)}</div><div class="sub">${escapeHtml([s, b, g].filter(Boolean).join(", "))}</div>${a ? `<div class="sub">Артикул: ${escapeHtml(a)}</div>` : ""}</div><div class="price ask">Уточнить цену и наличие</div></button>`
}).join("")
const landingMarkup = body.replace("<!--STROY_FIRST_ROWS-->", () => firstRows).replace("<!--STROY_COUNT-->", () => countText(sourceItems.length))

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/stroy` },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: `${SITE_URL}/stroy`, siteName: "Керамогранит Опт", locale: "ru_RU", type: "website" },
  twitter: { card: "summary", title, description },
}

export default function StroyPage() {
  return (
    <>
      <link rel="stylesheet" href="/stroy/landing.css" />
      <script id="stroy-source-items" type="application/json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sourceItems).replace(/</g, "\\u003c") }} />
      <div id="tf-stroy-landing" dangerouslySetInnerHTML={{ __html: landingMarkup }} />
      <Script src="/stroy/landing.js" strategy="afterInteractive" />
    </>
  )
}
