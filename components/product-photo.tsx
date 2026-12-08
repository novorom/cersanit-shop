"use client"

import { useState } from "react"
import type { ImgHTMLAttributes } from "react"
import { ImageOff } from "lucide-react"
import { productImageCandidates } from "@/lib/product-image-sources"

type NativePhotoProps = Pick<ImgHTMLAttributes<HTMLImageElement>, "alt" | "className" | "loading" | "fetchPriority" | "width" | "height">

interface ProductPhotoProps extends NativePhotoProps {
  sources: ReadonlyArray<string | null | undefined>
  sourceWidth: number
  quality?: number
  compact?: boolean
}

export function ProductPhoto({ sources, sourceWidth, quality, ...props }: ProductPhotoProps) {
  const candidates = productImageCandidates(sources, sourceWidth, quality)
  // Reset failures when a different product or gallery slide reuses the component.
  return <PhotoWithFallback key={JSON.stringify(candidates)} candidates={candidates} {...props} />
}

function PhotoWithFallback({ candidates, compact, ...props }: NativePhotoProps & { candidates: string[]; compact?: boolean }) {
  const [index, setIndex] = useState(0)
  const src = candidates[index]
  if (!src) {
    return (
      <div
        role="img"
        aria-label={props.alt ? `Фото недоступно: ${props.alt}` : "Фото недоступно"}
        className={`grid h-full min-h-12 w-full place-content-center justify-items-center text-center bg-muted text-muted-foreground ${compact ? "gap-0.5 p-1 text-[9px] leading-none" : "gap-2 p-3 text-xs"}`}
      >
        <ImageOff className={compact ? "h-4 w-4" : "h-7 w-7"} aria-hidden="true" />
        <span>Фото недоступно</span>
      </div>
    )
  }
  return <img key={src} {...props} src={src} decoding="async" onError={() => setIndex(index + 1)} />
}
