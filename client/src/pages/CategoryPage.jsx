import { useState, useEffect } from 'react'
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Search, Layers, Palette, MessageCircle, X, ArrowRight } from 'lucide-react'
import {
  getCategories,
  getCategoryBySlug,
  getProducts,
  getDesigns,
} from '../api/products'
import ProductCard from '../components/ProductCard'
import DesignCard from '../components/DesignCard'
import { SkeletonProductCard } from '../components/SkeletonCard'
import Lightbox from '../components/Lightbox'
import { buildWaLink } from '../utils/format'

/**
 * CategoryPage (/kategori/:slug)
 * Menampilkan Daftar Produk & Katalog Design khusus dalam kategori tersebut.
 */
export default function CategoryPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') === 'design' ? 'design' : 'produk'

  const [allCategories, setAllCategories] = useState([])
  const [category, setCategory] = useState(null)
  const [products, setProducts] = useState([])
  const [designs, setDesigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const [designSearch, setDesignSearch] = useState('')
  const [lightboxProduct, setLightboxProduct] = useState(null)
  const [lightboxDesign, setLightboxDesign] = useState(null)
  const [pickProductForDesign, setPickProductForDesign] = useState(null)

  useEffect(() => {
    const loadCategoryData = async () => {
      setLoading(true)
      setError(false)
      try {
        const [catsRes, catRes] = await Promise.all([
          getCategories(),
          getCategoryBySlug(slug),
        ])
        setAllCategories(catsRes.data?.data || [])
        const currentCat = catRes.data?.data
        setCategory(currentCat)

        if (currentCat) {
          const [prodRes, dsgRes] = await Promise.all([
            getProducts({ category: currentCat.name, limit: 100 }),
            getDesigns({ category: currentCat.name }),
          ])
          setProducts(prodRes.data?.data || [])
          setDesigns(dsgRes.data?.data || [])
        }
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } catch (err) {
        console.error('Gagal memuat kategori:', err)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    loadCategoryData()
    setDesignSearch('')
    setPickProductForDesign(null)
  }, [slug])

  const setTab = (tab) => {
    if (tab === 'design') {
      setSearchParams({ tab: 'design' }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }

  // Saat user memilih template dari Katalog Design, arahkan langsung ke produknya
  const handleUseDesignTemplate = (design) => {
    if (products.length === 1) {
      navigate(`/katalog/${products[0].id}?design=${design.id}`)
      return
    }
    if (products.length > 1) {
      setPickProductForDesign(design)
      return
    }
    // Jika kategori belum punya produk, arahkan langsung ke WA
    window.open(
      buildWaLink(
        `Halo DigintaraID, saya ingin pesan *${category.name}* dengan template design *${design.title}* (Kode: ${design.code}).`
      ),
      '_blank'
    )
  }

  const filteredDesigns = designs.filter((d) => {
    if (!designSearch.trim()) return true
    const q = designSearch.toLowerCase()
    return (
      (d.title || '').toLowerCase().includes(q) ||
      (d.code || '').toLowerCase().includes(q) ||
      (d.description || '').toLowerCase().includes(q) ||
      (d.tags || []).some((t) => t.toLowerCase().includes(q))
    )
  })

  if (loading) {
    return (
      <div className="pt-20 max-w-5xl mx-auto px-4 sm:px-6 pb-12">
        <div className="skeleton h-5 w-32 rounded mb-4" />
        <div className="skeleton h-8 w-64 rounded mb-2" />
        <div className="skeleton h-4 w-96 max-w-full rounded mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {Array(4)
            .fill(0)
            .map((_, i) => (
              <SkeletonProductCard key={i} />
            ))}
        </div>
      </div>
    )
  }

  if (error || !category) {
    return (
      <div className="pt-24 max-w-md mx-auto px-4 text-center pb-16">
        <div className="surface-card p-8">
          <h1 className="text-lg font-bold text-ink mb-2">
            Kategori tidak ditemukan
          </h1>
          <p className="text-xs text-muted mb-5">
            Kategori yang Anda pilih mungkin telah diubah atau dihapus oleh admin.
          </p>
          <Link to="/" className="btn-primary">
            Kembali ke Daftar Kategori
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-14 sm:pt-16 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1 hover:text-pine-700 transition-colors"
          >
            <ArrowLeft size={13} />
            <span>Kategori</span>
          </Link>
          <span>/</span>
          <span className="text-ink font-medium">{category.name}</span>
        </div>

        {/* Switcher cepat antar kategori */}
        {allCategories.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-2 mb-4">
            {allCategories.map((c) => {
              const active = c.slug === category.slug
              return (
                <Link
                  key={c.id}
                  to={`/kategori/${c.slug}`}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-pine-600 text-white border-pine-600'
                      : 'bg-white text-muted border-line hover:text-ink hover:border-pine-300'
                  }`}
                >
                  {c.name}
                </Link>
              )
            })}
          </div>
        )}

        {/* Header Kategori */}
        <div className="bg-white border border-line rounded-2xl p-5 sm:p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-xs sm:text-sm text-muted mt-1 max-w-2xl leading-relaxed">
                {category.description}
              </p>
            )}
          </div>
          <a
            href={buildWaLink(
              `Halo DigintaraID, saya ingin tanya / pesan kategori *${category.name}*.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp text-xs py-2.5 px-4 shrink-0"
          >
            <MessageCircle size={15} />
            <span>Tanya {category.name}</span>
          </a>
        </div>

        {/* Tab: Daftar Produk vs Katalog Design */}
        <div className="flex items-center gap-2 border-b border-line mb-6">
          <button
            type="button"
            onClick={() => setTab('produk')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors -mb-px ${
              activeTab === 'produk'
                ? 'border-pine-600 text-pine-700'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            <Layers size={15} />
            <span>Daftar Produk</span>
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-sand text-ink">
              {products.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('design')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors -mb-px ${
              activeTab === 'design'
                ? 'border-pine-600 text-pine-700'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            <Palette size={15} />
            <span>Katalog Design</span>
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-sand text-ink">
              {designs.length}
            </span>
          </button>
        </div>

        {/* Tab Content: Produk */}
        {activeTab === 'produk' && (
          <div>
            {products.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {products.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onImageClick={setLightboxProduct}
                  />
                ))}
              </div>
            ) : (
              <div className="surface-card p-10 text-center">
                <p className="text-sm font-semibold text-ink mb-1">
                  Belum ada produk di kategori ini
                </p>
                <p className="text-xs text-muted">
                  Admin dapat menambahkan produk baru untuk kategori {category.name}.
                </p>
              </div>
            )}

            {/* Preview Katalog Design di bawah daftar produk */}
            {designs.length > 0 && (
              <div className="mt-12 pt-8 border-t border-line">
                <div className="flex items-end justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-ink">
                      Template Katalog Design {category.name}
                    </h2>
                    <p className="text-xs text-muted mt-0.5">
                      Klik <strong>Pakai Template Ini</strong> untuk langsung memasangnya pada produk yang ingin dipesan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('design')}
                    className="text-xs font-semibold text-pine-600 hover:text-pine-700 shrink-0"
                  >
                    Lihat semua ({designs.length}) →
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                  {designs.slice(0, 4).map((d) => (
                    <DesignCard
                      key={d.id}
                      design={d}
                      onPreview={setLightboxDesign}
                      onSelectDesign={handleUseDesignTemplate}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Katalog Design */}
        {activeTab === 'design' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <p className="text-xs sm:text-sm text-muted">
                Pilih template yang Anda suka atau klik gambar untuk memperbesar. Jika punya design sendiri / ingin request custom, pilih produk dulu lalu atur di halaman produk.
              </p>
              <div className="relative w-full sm:w-64 shrink-0">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                />
                <input
                  type="text"
                  placeholder="Cari kode / nama design..."
                  value={designSearch}
                  onChange={(e) => setDesignSearch(e.target.value)}
                  className="form-input pl-9 py-2 text-xs"
                />
              </div>
            </div>

            {filteredDesigns.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {filteredDesigns.map((d) => (
                  <DesignCard
                    key={d.id}
                    design={d}
                    onPreview={setLightboxDesign}
                    onSelectDesign={handleUseDesignTemplate}
                  />
                ))}
              </div>
            ) : (
              <div className="surface-card p-10 text-center">
                <p className="text-sm font-semibold text-ink mb-1">
                  {designSearch
                    ? 'Design tidak ditemukan'
                    : `Belum ada katalog design untuk ${category.name}`}
                </p>
                <p className="text-xs text-muted">
                  {designSearch
                    ? 'Coba kata kunci atau kode lain.'
                    : 'Anda bisa pakai design sendiri atau request design custom saat memesan produk.'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal pilih produk saat ada >1 produk di kategori untuk template ini */}
      {pickProductForDesign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setPickProductForDesign(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-line rounded-2xl p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="font-bold text-sm text-ink">
                  Pilih Produk untuk Template Ini
                </h3>
                <p className="text-xs text-muted mt-0.5">
                  Design:{' '}
                  <strong className="text-ink">{pickProductForDesign.title}</strong>{' '}
                  (<span className="font-mono">{pickProductForDesign.code}</span>)
                </p>
              </div>
              <button
                onClick={() => setPickProductForDesign(null)}
                className="p-1 text-muted hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              {products.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    navigate(`/katalog/${p.id}?design=${pickProductForDesign.id}`)
                    setPickProductForDesign(null)
                  }}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl border border-line hover:border-pine-500 hover:bg-pine-50/40 text-left transition-colors"
                >
                  <div className="w-11 aspect-[3/4] rounded-md overflow-hidden bg-sand shrink-0">
                    <img src={p.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-ink line-clamp-1">{p.name}</p>
                    {p.price && (
                      <p className="font-mono text-[11px] text-copper-600">{p.price}</p>
                    )}
                  </div>
                  <ArrowRight size={15} className="text-pine-600 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Produk */}
      {lightboxProduct && (
        <Lightbox
          product={lightboxProduct}
          onClose={() => setLightboxProduct(null)}
        />
      )}

      {/* Lightbox Design */}
      {lightboxDesign && (
        <Lightbox
          design={lightboxDesign}
          onClose={() => setLightboxDesign(null)}
        />
      )}
    </div>
  )
}
