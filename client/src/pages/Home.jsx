import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Search, MessageCircle, Layers, Palette } from 'lucide-react'
import { getCategories } from '../api/products'
import { buildWaLink } from '../utils/format'

/**
 * Halaman Utama (/)
 * Langsung menyuguhkan kolom kategori produk yang dapat diklik
 * dan seluruh kategorinya diatur dari halaman Admin.
 */
function Home() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchText, setSearchText] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getCategories()
        setCategories(res.data?.data || [])
      } catch (err) {
        console.error('Gagal memuat kategori:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchCategories()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const q = searchText.trim()
    navigate(q ? `/katalog?search=${encodeURIComponent(q)}` : '/katalog')
  }

  return (
    <div className="pt-14 sm:pt-16 min-h-screen">
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Header Ringkas */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
              Kategori Produk
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Pilih kategori untuk melihat daftar produk, pilihan bahan/ukuran, dan katalog design.
            </p>
          </div>

          {/* Search ringkas */}
          <form onSubmit={handleSearch} className="relative w-full sm:w-64 shrink-0">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            />
            <input
              type="text"
              placeholder="Cari produk atau layanan..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-line rounded-xl text-xs sm:text-sm text-ink placeholder-muted/70 focus:outline-none focus:ring-2 focus:ring-pine-600/20 focus:border-pine-600"
            />
          </form>
        </div>

        {/* Grid Kolom Kategori Produk (langsung muncul saat buka web) */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
            {Array(4)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="bg-white border border-line rounded-2xl overflow-hidden"
                >
                  <div className="aspect-[3/4] skeleton" />
                  <div className="p-3.5 space-y-2">
                    <div className="skeleton h-4 rounded w-2/3" />
                    <div className="skeleton h-3 rounded w-full" />
                  </div>
                </div>
              ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/kategori/${cat.slug}`}
                className="group bg-white border border-line rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-pine-500 hover:shadow-md hover:shadow-pine-900/5"
              >
                {/* Gambar kategori 3:4 */}
                <div className="aspect-[3/4] relative overflow-hidden bg-sand">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-pine-50 text-pine-700 font-bold text-2xl">
                      {cat.name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}

                  {/* Gradient halus bawah untuk keterbacaan badge */}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/65 to-transparent pointer-events-none" />

                  {/* Jumlah produk & katalog design */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/95 text-ink">
                      <Layers size={10} className="text-pine-600" />
                      {cat.productCount ?? 0} Produk
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-pine-600/95 text-white">
                      <Palette size={10} />
                      {cat.designCount ?? 0} Design
                    </span>
                  </div>
                </div>

                {/* Info kategori */}
                <div className="p-3 sm:p-4 flex flex-col flex-grow justify-between gap-2.5">
                  <div>
                    <h2 className="font-bold text-ink text-sm sm:text-base leading-snug group-hover:text-pine-700 transition-colors">
                      {cat.name}
                    </h2>
                    {cat.description && (
                      <p className="text-muted text-[11px] sm:text-xs leading-relaxed mt-1 line-clamp-2">
                        {cat.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-line/70 text-xs font-semibold text-pine-600 group-hover:text-pine-700">
                    <span>Buka Kategori</span>
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-line rounded-2xl p-10 text-center">
            <p className="text-sm font-semibold text-ink mb-1">
              Belum ada kategori produk
            </p>
            <p className="text-xs text-muted mb-4">
              Silakan hubungi kami via WhatsApp untuk informasi produk terbaru.
            </p>
            <a
              href={buildWaLink('Halo DigintaraID, saya ingin bertanya tentang katalog.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              <MessageCircle size={15} />
              <span>Hubungi WhatsApp</span>
            </a>
          </div>
        )}

        {/* Baris bantuan sederhana di bawah kategori */}
        <div className="mt-8 bg-white border border-line rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink">
              Tidak yakin pilih paket atau ukuran yang pas?
            </p>
            <p className="text-xs text-muted mt-0.5">
              Bisa lihat semua produk sekaligus atau langsung tanya admin lewat WhatsApp.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link to="/katalog" className="btn-outline text-xs py-2 px-3.5">
              Semua Produk
            </Link>
            <a
              href={buildWaLink(
                'Halo DigintaraID, saya ingin konsultasi kebutuhan cetak/design.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp text-xs py-2 px-3.5"
            >
              <MessageCircle size={14} />
              <span>Tanya Admin</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
