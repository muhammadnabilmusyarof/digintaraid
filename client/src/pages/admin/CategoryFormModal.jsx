import { useState, useEffect, useRef } from 'react'
import { X, Upload, Check, AlertCircle } from 'lucide-react'
import { uploadImage } from '../../api/products'
import { PRODUCT_TYPE_OPTIONS, slugify } from '../../utils/format'

/**
 * CategoryFormModal — Tambah / Edit Kategori Produk
 */
export default function CategoryFormModal({
  category = null,
  onClose,
  onSubmit,
  loading = false,
}) {
  const isEdit = Boolean(category)
  const fileRef = useRef(null)

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [productType, setProductType] = useState('general')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState('')
  const [sortOrder, setSortOrder] = useState(1)

  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (category) {
      setName(category.name || '')
      setSlug(category.slug || '')
      setSlugTouched(true)
      setProductType(category.productType || 'general')
      setDescription(category.description || '')
      setImage(category.image || '')
      setSortOrder(category.sortOrder ?? 1)
    } else {
      setName('')
      setSlug('')
      setSlugTouched(false)
      setProductType('general')
      setDescription('')
      setImage('')
      setSortOrder(10)
    }
  }, [category])

  const handleNameChange = (val) => {
    setName(val)
    if (!slugTouched) {
      setSlug(slugify(val))
    }
  }

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const res = await uploadImage(file)
      if (res.data?.url) setImage(res.data.url)
    } catch (err) {
      setError(
        err.response?.data?.error || 'Gagal mengupload gambar (JPG/PNG/WebP max 5MB).'
      )
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) {
      setError('Nama kategori wajib diisi.')
      return
    }
    onSubmit({
      name: name.trim(),
      slug: slugify(slug || name),
      productType,
      description: description.trim(),
      image: image.trim(),
      sortOrder: Number(sortOrder) || 1,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-line rounded-2xl shadow-xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-line bg-paper/60">
          <div>
            <h2 className="text-base font-bold text-ink">
              {isEdit ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </h2>
            <p className="text-xs text-muted">
              Kategori tampil langsung di halaman utama dan mengatur template form produk.
            </p>
          </div>
          <button onClick={onClose} className="p-1 text-muted hover:text-ink">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-copper-50 border border-copper-200 text-copper-700 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Gambar Kategori 3:4 */}
            <div className="md:col-span-4 space-y-2.5">
              <label className="block text-xs font-semibold text-ink">
                Foto Kategori (3:4)
              </label>
              <div className="aspect-[3/4] rounded-xl overflow-hidden bg-sand border border-dashed border-line relative flex items-center justify-center">
                {image ? (
                  <img src={image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-muted text-center px-3">
                    Belum ada foto
                  </span>
                )}
                {uploading && (
                  <div className="absolute inset-0 bg-ink/60 text-white text-xs flex items-center justify-center">
                    Mengunggah...
                  </div>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleUpload}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="w-full btn-outline text-xs py-2"
              >
                <Upload size={14} />
                <span>Upload Foto</span>
              </button>
              <input
                type="url"
                placeholder="Atau tempel URL gambar..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="form-input py-1.5 text-xs"
              />
            </div>

            {/* Fields */}
            <div className="md:col-span-8 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Nama Kategori <span className="text-copper-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Paket Lanyard, Banner, Cetak Dokumen"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Slug URL
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true)
                      setSlug(slugify(e.target.value))
                    }}
                    placeholder="paket-lanyard"
                    className="form-input font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="form-input font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Template Form Produk
                </label>
                <select
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  className="form-input text-xs"
                >
                  {PRODUCT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.desc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={3}
                  placeholder="Jelaskan isi layanan di kategori ini..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="form-input text-xs resize-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-line">
            <button type="button" onClick={onClose} className="btn-outline text-xs">
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || uploading}
              className="btn-primary text-xs disabled:opacity-50"
            >
              <Check size={15} />
              <span>{loading ? 'Menyimpan...' : isEdit ? 'Simpan Kategori' : 'Tambah Kategori'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
