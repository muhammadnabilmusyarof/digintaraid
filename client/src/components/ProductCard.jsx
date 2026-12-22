import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import SkeletonCard from './SkeletonCard'
import { buildWaLink, PRODUCT_TYPE_LABELS } from '../utils/format'

/**
 * ProductCard — Card produk rasio 3:4 yang ringkas dan jelas
 */
function ProductCard({ product, onImageClick }) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)

  const waLink = buildWaLink(
    `Halo DigintaraID, saya tertarik dengan produk *${product.name}* (${product.category}). Bisa info detailnya?`
  )

  const typeLabel =
    product.productType && product.productType !== 'general'
      ? PRODUCT_TYPE_LABELS[product.productType]
      : null

  return (
    <article className="group bg-white border border-line rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-pine-300 hover:shadow-md hover:shadow-pine-900/5">
      {/* Gambar 3:4 */}
      <div
        className="aspect-[3/4] relative overflow-hidden bg-sand cursor-pointer"
        onClick={() => (onImageClick ? onImageClick(product) : null)}
      >
        {!imageLoaded && !imageError && <SkeletonCard />}

        {!imageError ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              setImageError(true)
              setImageLoaded(true)
            }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-sand text-muted text-xs px-4 text-center">
            Gambar belum tersedia
          </div>
        )}

        {/* Badge Kategori */}
        <span className="absolute top-2.5 left-2.5 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/95 text-ink border border-line/80 shadow-sm">
          {product.category}
        </span>

        {typeLabel === 'Banner / Spanduk' && product.customDimension?.enabled && (
          <span className="absolute bottom-2.5 left-2.5 text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-pine-600/95 text-white">
            Hitung per ukuran
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3 sm:p-3.5 flex flex-col flex-grow justify-between gap-2.5">
        <div>
          <Link to={`/katalog/${product.id}`}>
            <h3 className="font-semibold text-ink text-xs sm:text-sm leading-snug line-clamp-2 group-hover:text-pine-700 transition-colors">
              {product.name}
            </h3>
          </Link>
          {product.price && (
            <p className="font-mono font-medium text-copper-600 text-xs mt-1">
              {product.price}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            to={`/katalog/${product.id}`}
            className="flex-1 py-2 px-2 bg-sand/70 hover:bg-sand text-ink text-xs font-medium rounded-lg text-center transition-colors"
          >
            Pilih & Cek Harga
          </Link>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            title="Pesan via WhatsApp"
            aria-label={`Pesan ${product.name} via WhatsApp`}
            className="p-2 bg-wa-500 hover:bg-wa-600 text-white rounded-lg transition-colors shrink-0"
          >
            <MessageCircle size={15} />
          </a>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
