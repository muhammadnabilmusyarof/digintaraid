import { useEffect, useState, useCallback } from 'react'
import { X, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react'
import { buildWaLink } from '../utils/format'

/**
 * Lightbox — Modal preview gambar 3:4 untuk Produk maupun Katalog Design
 */
function Lightbox({ product, design, onClose }) {
  const item = product || design
  const isDesign = Boolean(design)
  const images = isDesign
    ? [design.image]
    : product?.images?.length
    ? product.images
    : product?.image
    ? [product.image]
    : []

  const [currentIndex, setCurrentIndex] = useState(0)

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }, [images.length])

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
  }, [images.length])

  useEffect(() => {
    if (!item) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (images.length > 1 && e.key === 'ArrowRight') handleNext()
      if (images.length > 1 && e.key === 'ArrowLeft') handlePrev()
    }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [item, images.length, handleNext, handlePrev, onClose])

  if (!item) return null

  const title = isDesign ? design.title : product.name
  const waMessage = isDesign
    ? `Halo DigintaraID, saya ingin pesan *${design.category}* dengan kode design *${design.code}* (${design.title}).`
    : `Halo DigintaraID, saya tertarik dengan produk *${product.name}* (${product.category}).`

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-ink/90 lightbox-backdrop"
      onClick={onClose}
    >
      <div
        className="relative max-w-md w-full flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="self-end mb-2 p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
          aria-label="Tutup"
        >
          <X size={20} />
        </button>

        <div className="w-full aspect-[3/4] relative rounded-2xl overflow-hidden bg-sand shadow-2xl">
          <img
            src={images[currentIndex]}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover"
          />
          {isDesign && design.code && (
            <span className="absolute top-3 left-3 font-mono text-xs font-medium px-2.5 py-1 rounded-md bg-ink/85 text-white">
              {design.code}
            </span>
          )}
        </div>

        <div className="w-full mt-3 text-center text-white">
          <p className="font-semibold text-sm sm:text-base">{title}</p>
          {isDesign && design.description && (
            <p className="text-xs text-white/75 mt-1">{design.description}</p>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex items-center gap-4 mt-3">
            <button
              onClick={handlePrev}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Sebelumnya"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-white/80 text-xs font-mono">
              {currentIndex + 1} / {images.length}
            </span>
            <button
              onClick={handleNext}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
              aria-label="Berikutnya"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        <a
          href={buildWaLink(waMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 w-full btn-whatsapp"
        >
          <MessageCircle size={16} />
          <span>{isDesign ? `Pilih Design ${design.code} via WA` : 'Pesan Produk via WA'}</span>
        </a>
      </div>
    </div>
  )
}

export default Lightbox
