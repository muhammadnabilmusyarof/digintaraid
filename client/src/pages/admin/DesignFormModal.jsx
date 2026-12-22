import { useState, useEffect, useRef } from 'react'
import { X, Upload, Check, AlertCircle } from 'lucide-react'
import { uploadImage } from '../../api/products'

/**
 * DesignFormModal — Tambah / Edit item Katalog Design per Kategori
 */
export default function DesignFormModal({
  design = null,
  categories = [],
  defaultCategory = '',
  onClose,
  onSubmit,
  loading = false,
}) {
  const isEdit = Boolean(design)
  const fileRef = useRef(null)

  const [title, setTitle] = useState('')
  const [code, setCode] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [tagsText, setTagsText] = useState('')
  const [image, setImage] = useState('')

  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (design) {
      setTitle(design.title || '')
      setCode(design.code || '')
      setCategory(design.category || '')
      setDescription(design.description || '')
      setTagsText((design.tags || []).join(', '))
      setImage(design.image || '')
    } else {
      setTitle('')
      setCode('')
      setCategory(defaultCategory || categories[0]?.name || '')
      setDescription('')
      setTagsText('')
      setImage('')
    }
  }, [design, categories, defaultCategory])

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
    if (!title.trim() || !category.trim() || !image.trim()) {
      setError('Judul, kategori, dan gambar design wajib diisi.')
      return
    }
    onSubmit({
      title: title.trim(),
      code: code.trim(),
      category: category.trim(),
      description: description.trim(),
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      image: image.trim(),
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
              {isEdit ? 'Edit Item Katalog Design' : 'Tambah Design ke Katalog'}
            </h2>
            <p className="text-xs text-muted">
              Contoh template / portofolio yang bisa dipilih customer di dalam kategori.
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
            {/* Gambar Preview 3:4 */}
            <div className="md:col-span-5 space-y-2.5">
              <label className="block text-xs font-semibold text-ink">
                Gambar Design (3:4) <span className="text-copper-500">*</span>
              </label>
              <div className="aspect-[3/4] rounded-xl overflow-hidden bg-sand border border-dashed border-line relative flex items-center justify-center">
                {image ? (
                  <img src={image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-muted text-center px-3">
                    Upload atau tempel URL gambar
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
                <span>Upload Gambar</span>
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
            <div className="md:col-span-7 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Judul Design <span className="text-copper-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Minimalis Korporat Teal"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Kategori <span className="text-copper-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="form-input text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Kode Design
                  </label>
                  <input
                    type="text"
                    placeholder="Otomatis jika kosong"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="form-input font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Tag / Gaya (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Minimalis, Korporat, Full Color"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Catatan / Deskripsi Singkat
                </label>
                <textarea
                  rows={3}
                  placeholder="Cocok untuk kebutuhan apa..."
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
              <span>{loading ? 'Menyimpan...' : isEdit ? 'Simpan Design' : 'Tambah Design'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
