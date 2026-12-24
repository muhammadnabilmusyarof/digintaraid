import { Link, useLocation } from 'react-router-dom'
import { Printer, Phone, Instagram, MapPin } from 'lucide-react'
import { buildWaLink, isAdminPath } from '../utils/format'

/**
 * Footer — Ringkas, bersih, selaras dengan tema kertas hangat
 */
function Footer() {
  const location = useLocation()
  const currentYear = new Date().getFullYear()

  if (isAdminPath(location.pathname)) {
    return null
  }

  return (
    <footer className="bg-sand/70 border-t border-line pb-20 md:pb-8 mt-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-1.5">
              <div className="w-7 h-7 bg-pine-600 rounded-lg flex items-center justify-center">
                <Printer size={14} className="text-white" />
              </div>
              <span className="font-bold text-base text-ink">
                Digintara<span className="text-copper-500">ID</span>
              </span>
            </Link>
            <p className="text-xs text-muted max-w-xs">
              Paket Lanyard, Banner, Cetak Dokumen, dan Jasa Design. Order mudah langsung via WhatsApp.
            </p>
            <p className="text-[11px] text-muted mt-1.5 flex items-center gap-1">
              <MapPin size={12} className="text-pine-600 shrink-0" />
              <span>Alamat Produksi: Toroh, Grobogan, Jawa Tengah 58171</span>
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted">
            <Link to="/" className="hover:text-pine-700 transition-colors">
              Kategori
            </Link>
            <Link to="/katalog" className="hover:text-pine-700 transition-colors">
              Semua Produk
            </Link>
            <Link to="/tentang" className="hover:text-pine-700 transition-colors">
              Tentang
            </Link>
            <Link to="/kontak" className="hover:text-pine-700 transition-colors">
              Kontak
            </Link>
            <a
              href={buildWaLink('Halo DigintaraID, saya ingin bertanya tentang katalog.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-wa-500 hover:text-wa-600 font-semibold"
            >
              <Phone size={13} />
              WhatsApp
            </a>
            <a
              href="https://instagram.com/digintara_id"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-pine-700"
            >
              <Instagram size={13} />
              @digintara_id
            </a>
            <a
              href="https://www.tiktok.com/@digintara.id"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-pine-700"
            >
              TikTok @digintara.id
            </a>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-line/80 text-[11px] text-muted flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {currentYear} DigintaraID. Katalog Percetakan & Jasa Design.</span>
          <span>Harga dan spesifikasi dapat berubah sewaktu-waktu.</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
