import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, X, ArrowRight } from 'lucide-react'
import { getProducts, getCategories } from '../api/products'
import ProductCard from '../components/ProductCard'
import { SkeletonProductCard } from '../components/SkeletonCard'
import Lightbox from '../components/Lightbox'

/**
 * Halaman Semua Produk (/katalog)
 * Filter berdasarkan kategori yang diatur admin + search bar
 */
function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [lightboxProduct, setLightboxProduct] = useState(null)

  const [activeCategory, setActiveCategory] = useState(
    searchParams.get('category') || 'Semua'
  )
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getCategories({ includeAll: 'true' })
        setCategories(res.data?.data || [])
      } catch (err) {
        console.error('Gagal memuat kategori:', err)
      }
    }
    fetchCategories()
  }, [])

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      try {
        const params = {}
        if (activeCategory !== 'Semua') params.category = activeCategory
        if (debouncedSearch) params.search = debouncedSearch

        const res = await getProducts(params)
        setProducts(res.data?.data || [])
      } catch (err) {
        console.error('Gagal memuat produk:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()

    const newParams = {}
    if (activeCategory !== 'Semua') newParams.category = activeCategory
    if (debouncedSearch) newParams.search = debouncedSearch
    setSearchParams(newParams, { replace: true })
  }, [activeCategory, debouncedSearch])

  const selectedCatObj = categories.find(
    (c) => c.name.toLowerCase() === activeCategory.toLowerCase()
  )

  const handleReset = () => {
    setActiveCategory('Semua')
    setSearchQuery('')
  }

  return (
    <div className="pt-14 sm:pt-16 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-5">
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Semua Produk
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Telusuri seluruh layanan cetak & design, atau filter per kategori.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-line rounded-2xl p-3.5 sm:p-4 mb-6 space-y-3">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            />
            <input
              type="text"
              placeholder="Cari produk... (lanyard, banner, cetak dokumen, logo)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input pl-10 pr-9"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                aria-label="Hapus pencarian"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
            {categories.map((cat) => {
              const active = activeCategory === cat.name
              return (
                <button
                  key={cat.id || cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-pine-600 text-white border-pine-600'
                      : 'bg-paper text-muted border-line hover:text-ink hover:border-pine-300'
                  }`}
                >
                  {cat.name}{' '}
                  <span className={active ? 'text-pine-100' : 'text-muted/70'}>
                    ({cat.productCount ?? cat.count ?? 0})
                  </span>
                </button>
              )
            })}
            {(activeCategory !== 'Semua' || searchQuery) && (
              <button
                onClick={handleReset}
                className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-copper-600 bg-copper-50 hover:bg-copper-100"
              >
                <X size={12} />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Shortcut ke halaman kategori & Katalog Design */}
        {selectedCatObj && selectedCatObj.slug && selectedCatObj.id !== 'all' && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-pine-50 border border-pine-200 flex items-center justify-between gap-3">
            <span className="text-xs text-pine-800">
              Ingin melihat <strong>Katalog Design</strong> khusus untuk kategori{' '}
              <strong>{selectedCatObj.name}</strong>?
            </span>
            <Link
              to={`/kategori/${selectedCatObj.slug}?tab=design`}
              className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-pine-700 hover:underline"
            >
              <span>Buka Katalog Design</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        )}

        {/* Grid Produk */}
        {!loading && (
          <p className="text-xs text-muted mb-4">
            Menampilkan <strong className="text-ink">{products.length}</strong> produk
            {activeCategory !== 'Semua' ? ` di "${activeCategory}"` : ''}
            {debouncedSearch ? ` untuk "${debouncedSearch}"` : ''}
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {Array(8)
              .fill(0)
              .map((_, i) => (
                <SkeletonProductCard key={i} />
              ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onImageClick={setLightboxProduct}
              />
            ))}
          </div>
        ) : (
          <div className="surface-card p-10 text-center">
            <h3 className="text-sm font-bold text-ink mb-1">
              Produk tidak ditemukan
            </h3>
            <p className="text-xs text-muted mb-4">
              Coba ubah kata kunci atau pilih kategori lain.
            </p>
            <button onClick={handleReset} className="btn-primary text-xs">
              Tampilkan Semua Produk
            </button>
          </div>
        )}
      </div>

      {lightboxProduct && (
        <Lightbox
          product={lightboxProduct}
          onClose={() => setLightboxProduct(null)}
        />
      )}
    </div>
  )
}

export default Catalog
