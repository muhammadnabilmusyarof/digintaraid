/**
 * Format helper — Rupiah, WhatsApp link, product type label
 */

export const formatRupiah = (amount) => {
  const num = Number(amount)
  if (!Number.isFinite(num)) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num)
}

export const getWaNumber = () =>
  import.meta.env.VITE_WA_NUMBER || '6281326831526'

export const ADMIN_PATH =
  import.meta.env.VITE_ADMIN_PATH || '/panel-dgt-94x'

export const isAdminPath = (pathname = '') =>
  pathname.startsWith(ADMIN_PATH)

export const buildWaLink = (message) =>
  `https://wa.me/${getWaNumber()}?text=${encodeURIComponent(message)}`

export const PRODUCT_TYPE_OPTIONS = [
  {
    value: 'lanyard',
    label: 'Paket Lanyard',
    desc: 'ID Card + Kalung Lanyard + Frame & harga grosir per qty',
  },
  {
    value: 'banner',
    label: 'Banner / Spanduk',
    desc: 'Dimensi ukuran (mis. 1×1 m), bahan & finishing',
  },
  {
    value: 'document',
    label: 'Cetak Dokumen',
    desc: 'Ukuran kertas, jenis kertas, mode cetak & jilid',
  },
  {
    value: 'design',
    label: 'Jasa Design',
    desc: 'Paket revisi, estimasi pengerjaan & format file',
  },
  {
    value: 'general',
    label: 'Produk Umum',
    desc: 'Deskripsi, harga label & tabel spesifikasi biasa',
  },
]

export const PRODUCT_TYPE_LABELS = PRODUCT_TYPE_OPTIONS.reduce((acc, item) => {
  acc[item.value] = item.label
  return acc
}, {})

export const slugify = (text = '') =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
