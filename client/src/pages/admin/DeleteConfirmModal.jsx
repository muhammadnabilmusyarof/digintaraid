import { Trash2, AlertTriangle, X } from 'lucide-react'

/**
 * DeleteConfirmModal — Konfirmasi hapus untuk Produk, Kategori, atau Design
 */
export default function DeleteConfirmModal({
  title = 'Hapus Item Ini?',
  subtitle = 'Tindakan ini tidak dapat dibatalkan.',
  itemName = '',
  itemMeta = '',
  image = '',
  onClose,
  onConfirm,
  loading = false,
  product, // backward compat
}) {
  const displayName = itemName || product?.name || ''
  const displayMeta =
    itemMeta || (product?.category ? `Kategori: ${product.category}` : '')
  const displayImage = image || product?.image || ''

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-line rounded-2xl shadow-xl p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted hover:text-ink p-1"
          aria-label="Tutup"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-copper-50 border border-copper-200 flex items-center justify-center text-copper-600 shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 className="font-bold text-ink text-base">{title}</h3>
            <p className="text-xs text-muted">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-paper border border-line mb-5">
          {displayImage && (
            <div className="w-11 aspect-[3/4] rounded-md overflow-hidden bg-sand shrink-0">
              <img src={displayImage} alt="" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-ink truncate">
              {displayName}
            </p>
            {displayMeta && (
              <p className="text-[11px] text-muted truncate">{displayMeta}</p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-outline text-xs py-2 px-4"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-copper-600 hover:bg-copper-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
          >
            <Trash2 size={14} />
            <span>{loading ? 'Menghapus...' : 'Ya, Hapus'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
