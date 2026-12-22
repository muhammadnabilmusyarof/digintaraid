import { useState } from 'react'
import { MessageCircle, ZoomIn } from 'lucide-react'
import SkeletonCard from './SkeletonCard'
import { buildWaLink } from '../utils/format'

/**
 * DesignCard — Card item Katalog Design (rasio 3:4) per kategori
 */
export default function DesignCard({
  design,
  onPreview,
  onSelectDesign,
  selectLabel = 'Pakai Template Ini',
  isSelected = false,
}) {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)

  const waLink = buildWaLink(
    `Halo DigintaraID, saya tertarik dengan template design *${design.title}* (Kode: ${design.code}) untuk kategori *${design.category}*.`
  )

  return (
    <article
      className={`group bg-white rounded-2xl overflow-hidden flex flex-col justify-between transition-all border ${
        isSelected
          ? 'border-pine-600 ring-2 ring-pine-600/20 shadow-md'
          : 'border-line hover:border-pine-300 hover:shadow-md hover:shadow-pine-900/5'
      }`}
    >
      {/* Preview 3:4 */}
      <div
        onClick={() => onPreview && onPreview(design)}
        className="aspect-[3/4] relative overflow-hidden bg-sand cursor-pointer"
      >
        {!loaded && !error && <SkeletonCard />}
        {!error ? (
          <img
            src={design.image}
            alt={design.title}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setLoaded(true)}
            onError={() => {
              setError(true)
              setLoaded(true)
            }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-sand text-muted text-xs">
            Preview tidak tersedia
          </div>
        )}

        {/* Kode design */}
        <span className="absolute top-2.5 left-2.5 font-mono text-[10px] font-medium px-2 py-0.5 rounded-md bg-ink/85 text-white">
          {design.code}
        </span>

        {/* Zoom hint */}
        <div className="absolute inset-0 bg-ink/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="inline-flex items-center gap-1 bg-white/95 text-ink text-[11px] font-medium px-2.5 py-1 rounded-full shadow">
            <ZoomIn size={13} />
            Lihat
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-2">
        <div>
          <h4 className="font-semibold text-ink text-xs sm:text-sm line-clamp-1">
            {design.title}
          </h4>
          {design.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {design.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-sand/70 text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {onSelectDesign ? (
            <button
              type="button"
              onClick={() => onSelectDesign(design)}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors ${
                isSelected
                  ? 'bg-pine-600 text-white'
                  : 'bg-pine-50 hover:bg-pine-100 text-pine-700'
              }`}
            >
              {isSelected ? 'Terpilih' : selectLabel}
            </button>
          ) : (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-wa-500 hover:bg-wa-600 text-white text-xs font-semibold transition-colors"
            >
              <MessageCircle size={13} />
              <span>Pilih Design</span>
            </a>
          )}

          {onSelectDesign && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              title="Tanya template ini via WhatsApp"
              aria-label={`Tanya template ${design.title} via WhatsApp`}
              className="p-1.5 rounded-lg bg-wa-500 hover:bg-wa-600 text-white transition-colors shrink-0"
            >
              <MessageCircle size={14} />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
