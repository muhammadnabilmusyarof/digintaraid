import { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { getDesigns, getCategories } from '../api/products'
import DesignCard from '../components/DesignCard'
import { SkeletonProductCard } from '../components/SkeletonCard'
import Lightbox from '../components/Lightbox'

/**
 * Halaman Katalog Design (/design)
 * Menampilkan semua template design dengan filter kategori & pencarian
 */
export default function Designs() {
  const [designs, setDesigns] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [lightboxDesign, setLightboxDesign] = useState(null)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        const [dsgRes, catRes] = await Promise.all([
          getDesigns(),
          getCategories({ includeAll: 'true' }),
        ])
        setDesigns(dsgRes.data?.data || [])
        setCategories(catRes.data?.data || [])
      } catch (err) {
        console.error('Gagal memuat katalog design:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const filteredDesigns = designs.filter((d) => {
    const matchCat =
      activeCategory === 'Semua' ||
      (d.category || '').toLowerCase() === activeCategory.toLowerCase()
    const q = searchQuery.trim().toLowerCase()
    const matchSearch =
      !q ||
      (d.title || '').toLowerCase().includes(q) ||
      (d.code || '').toLowerCase().includes(q) ||
      (d.description || '').toLowerCase().includes(q) ||
      (d.tags || []).some((t) => t.toLowerCase().includes(q))
    return matchCat && matchSearch
  })

  return (
    <div className="pt-14 sm:pt-16 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-5">
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Katalog Design
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Pilih referensi atau template design yang tersedia per kategori.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="bg-white border border-line rounded-2xl p-3.5 sm:p-4 mb-6 space-y-3">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            />
            <input
              type="text"
              placeholder="Cari kode atau nama design... (LNY-01, BNR-01)"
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
                    ({cat.designCount ?? 0})
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Grid Design */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {Array(8)
              .fill(0)
              .map((_, i) => (
                <SkeletonProductCard key={i} />
              ))}
          </div>
        ) : filteredDesigns.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredDesigns.map((d) => (
              <DesignCard
                key={d.id}
                design={d}
                onPreview={setLightboxDesign}
              />
            ))}
          </div>
        ) : (
          <div className="surface-card p-10 text-center">
            <h3 className="text-sm font-bold text-ink mb-1">
              Design tidak ditemukan
            </h3>
            <p className="text-xs text-muted mb-4">
              Coba ubah kata kunci atau pilih kategori lain.
            </p>
            <button
              onClick={() => {
                setActiveCategory('Semua')
                setSearchQuery('')
              }}
              className="btn-primary text-xs"
            >
              Tampilkan Semua Design
            </button>
          </div>
        )}
      </div>

      {lightboxDesign && (
        <Lightbox
          design={lightboxDesign}
          onClose={() => setLightboxDesign(null)}
        />
      )}
    </div>
  )
}
