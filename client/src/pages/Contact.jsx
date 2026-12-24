import { MessageCircle, Instagram, MapPin, Clock } from 'lucide-react'
import { buildWaLink } from '../utils/format'

/**
 * Halaman Kontak (/kontak) — Sederhana dan jelas
 */
function Contact() {
  const waLink = buildWaLink(
    'Halo DigintaraID! Saya ingin bertanya tentang harga dan pemesanan.'
  )

  return (
    <div className="pt-14 sm:pt-16 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-2">
          Kontak Kami
        </h1>
        <p className="text-sm text-muted mb-8">
          Pemesanan, konsultasi ukuran, bahan, dan pengiriman dilakukan langsung melalui WhatsApp.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="surface-card p-5 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-wa-500/10 text-wa-500 flex items-center justify-center mb-3">
                <MessageCircle size={20} />
              </div>
              <h2 className="font-bold text-ink text-sm">WhatsApp</h2>
              <p className="font-mono text-sm text-ink mt-1">+62 813-2683-1526</p>
              <p className="text-xs text-muted mt-1 mb-4">
                Paling cepat untuk kirim file cetak & konfirmasi harga.
              </p>
            </div>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp w-full text-xs"
            >
              Chat WhatsApp Sekarang
            </a>
          </div>

          <div className="surface-card p-5 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-copper-50 text-copper-500 flex items-center justify-center mb-3">
                <Instagram size={20} />
              </div>
              <h2 className="font-bold text-ink text-sm">Instagram</h2>
              <p className="font-mono text-sm text-ink mt-1">@digintara_id</p>
              <p className="text-xs text-muted mt-1 mb-4">
                Lihat hasil cetak terbaru & contoh katalog design.
              </p>
            </div>
            <a
              href="https://instagram.com/digintara_id"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline w-full text-xs"
            >
              Buka Instagram
            </a>
          </div>

          <div className="surface-card p-5 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-pine-50 text-pine-600 flex items-center justify-center mb-3 font-bold text-sm">
                TT
              </div>
              <h2 className="font-bold text-ink text-sm">TikTok</h2>
              <p className="font-mono text-sm text-ink mt-1">@digintara.id</p>
              <p className="text-xs text-muted mt-1 mb-4">
                Lihat video proses produksi & hasil cetak kami.
              </p>
            </div>
            <a
              href="https://www.tiktok.com/@digintara.id"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline w-full text-xs"
            >
              Buka TikTok
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="surface-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Clock size={16} className="text-pine-600" />
              <h3 className="font-bold text-sm text-ink">Jam Operasional</h3>
            </div>
            <ul className="space-y-2 text-xs">
              <li className="flex justify-between py-1.5 border-b border-line/70">
                <span className="font-medium text-ink">Senin – Jumat</span>
                <span className="text-muted font-mono">08:00 – 17:00 WIB</span>
              </li>
              <li className="flex justify-between py-1.5 border-b border-line/70">
                <span className="font-medium text-ink">Sabtu</span>
                <span className="text-muted font-mono">08:00 – 14:00 WIB</span>
              </li>
              <li className="flex justify-between py-1.5">
                <span className="font-medium text-ink">Minggu / Libur</span>
                <span className="text-muted">Slow response via WA</span>
              </li>
            </ul>
          </div>

          <div className="surface-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <MapPin size={16} className="text-pine-600" />
              <h3 className="font-bold text-sm text-ink">Alamat Produksi & Pengiriman</h3>
            </div>
            <ul className="space-y-2 text-xs text-muted leading-relaxed">
              <li>
                • <strong className="text-ink">Alamat Produksi:</strong> Toroh, Grobogan, Jawa Tengah, Kode Pos <span className="font-mono text-ink">58171</span>.
              </li>
              <li>• Melayani pengiriman ke seluruh Indonesia via ekspedisi.</li>
              <li>• File siap cetak disarankan format PDF, AI, CDR, PSD, atau JPG/PNG resolusi tinggi (300 DPI).</li>
              <li>• Belum punya file? Pilih referensi di <strong className="text-ink">Katalog Design</strong> masing-masing kategori.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
