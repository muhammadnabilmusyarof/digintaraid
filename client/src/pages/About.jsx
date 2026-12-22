import { Link } from 'react-router-dom'
import { MessageCircle, ArrowRight } from 'lucide-react'
import { buildWaLink } from '../utils/format'

/**
 * Halaman Tentang (/tentang) — Sederhana dan informatif
 */
function About() {
  const focusList = [
    {
      title: 'Paket Lanyard',
      desc: 'Set lengkap ID Card PVC, kalung lanyard custom full color, dan frame/holder ID card untuk kantor, sekolah, maupun event.',
    },
    {
      title: 'Banner & Spanduk',
      desc: 'Cetak sesuai ukuran (per 1×1 meter atau ukuran custom), pilihan bahan Flexi / Albatros, serta finishing mata ayam atau selongsong.',
    },
    {
      title: 'Cetak Dokumen',
      desc: 'Print A4, F4, dan A3 hitam putih atau warna, tersedia pilihan kertas HVS hingga Art Paper dan aneka jilid rapi.',
    },
    {
      title: 'Jasa Design',
      desc: 'Bantuan desain logo, layout banner, ID card & lanyard, hingga materi promosi agar siap naik cetak tanpa ribet.',
    },
  ]

  return (
    <div className="pt-14 sm:pt-16 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-3">
          Tentang DigintaraID
        </h1>
        <p className="text-sm text-muted leading-relaxed max-w-2xl mb-8">
          DigintaraID adalah studio percetakan dan jasa design yang fokus memudahkan pemesanan tanpa alur rumit. Anda cukup memilih kategori produk, mengecek estimasi spesifikasi/harga serta katalog design, lalu menghubungi kami langsung lewat WhatsApp.
        </p>

        <h2 className="text-base font-bold text-ink mb-4">Fokus Layanan Kami</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          {focusList.map((item) => (
            <div key={item.title} className="surface-card p-5">
              <h3 className="font-semibold text-sm text-pine-700 mb-1.5">
                {item.title}
              </h3>
              <p className="text-xs text-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="surface-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm text-ink">Cara Order</h3>
            <p className="text-xs text-muted mt-1">
              Pilih kategori & produk → tentukan ukuran/bahan/design → klik Pesan via WhatsApp → konfirmasi & proses produksi.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link to="/" className="btn-outline text-xs">
              <span>Lihat Kategori</span>
              <ArrowRight size={14} />
            </Link>
            <a
              href={buildWaLink('Halo DigintaraID, saya ingin konsultasi order.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp text-xs"
            >
              <MessageCircle size={14} />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default About
