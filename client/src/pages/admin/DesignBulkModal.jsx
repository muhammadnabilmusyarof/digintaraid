import { useState, useRef, useEffect } from 'react'
import {
  X,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Images,
} from 'lucide-react'
import { uploadImage, createDesign } from '../../api/products'

const MAX_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

// Ambil judul design bersih dari nama file (tanpa ekstensi)
const filenameToTitle = (filename = '') =>
  filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * DesignBulkModal — Upload masal Katalog Design ke 1 kategori terpilih
 * Judul design otomatis diambil dari nama file masing-masing.
 */
export default function DesignBulkModal({
  categories = [],
  defaultCategory = '',
  token,
  onClose,
  onComplete,
}) {
  const fileRef = useRef(null)

  const [category, setCategory] = useState(
    defaultCategory || categories[0]?.name || ''
  )
  const [tagsText, setTagsText] = useState('')
  const [items, setItems] = useState([]) // { id, file, preview, title, status: 'ready'|'uploading'|'done'|'error', error }
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)

  // Cleanup object URLs saat modal ditutup
  useEffect(() => {
    return () => {
      items.forEach((it) => {
        if (it.preview) URL.revokeObjectURL(it.preview)
      })
    }
  }, [])

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || [])
    if (incoming.length === 0) return

    const mapped = incoming.map((file, idx) => {
      let status = 'ready'
      let error = ''
      if (!ALLOWED_TYPES.includes(file.type)) {
        status = 'error'
        error = 'Format harus JPG/PNG/WebP'
      } else if (file.size > MAX_SIZE) {
        status = 'error'
        error = 'Ukuran melebihi 5MB'
      }

      return {
        id: `${Date.now()}-${idx}-${file.name}`,
        file,
        preview: URL.createObjectURL(file),
        title: filenameToTitle(file.name) || file.name,
        status,
        error,
      }
    })

    setItems((prev) => [...prev, ...mapped])
    setFinished(false)
  }

  const handleFileChange = (e) => {
    addFiles(e.target.files)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    if (running) return
    addFiles(e.dataTransfer.files)
  }

  const updateTitle = (id, nextTitle) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, title: nextTitle } : it))
    )
  }

  const removeItem = (id) => {
    setItems((prev) => {
      const target = prev.find((it) => it.id === id)
      if (target?.preview) URL.revokeObjectURL(target.preview)
      return prev.filter((it) => it.id !== id)
    })
  }

  const handleStartUpload = async () => {
    if (!category) return
    const readyItems = items.filter((it) => it.status === 'ready')
    if (readyItems.length === 0) return

    setRunning(true)
    setFinished(false)

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    let successCount = 0

    for (const item of readyItems) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id ? { ...it, status: 'uploading', error: '' } : it
        )
      )

      try {
        const upRes = await uploadImage(item.file, token)
        const imageUrl = upRes.data?.url
        if (!imageUrl) {
          throw new Error('URL gambar tidak dikembalikan server')
        }

        await createDesign(
          {
            title: item.title.trim() || filenameToTitle(item.file.name),
            category,
            image: imageUrl,
            tags,
          },
          token
        )

        successCount++
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id ? { ...it, status: 'done' } : it
          )
        )
      } catch (err) {
        const msg =
          err.response?.data?.error || err.message || 'Gagal mengunggah'
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id ? { ...it, status: 'error', error: msg } : it
          )
        )
      }
    }

    setRunning(false)
    setFinished(true)
    if (successCount > 0 && onComplete) {
      onComplete(successCount)
    }
  }

  const readyCount = items.filter((i) => i.status === 'ready').length
  const doneCount = items.filter((i) => i.status === 'done').length
  const errorCount = items.filter((i) => i.status === 'error').length

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-ink/60 backdrop-blur-sm overflow-y-auto animate-fade-in"
      onClick={() => !running && onClose()}
    >
      <div
        className="w-full max-w-4xl bg-white border border-line rounded-2xl shadow-xl overflow-hidden my-auto flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-line bg-paper/60 shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-ink">
              Upload Masal Katalog Design
            </h2>
            <p className="text-xs text-muted">
              Pilih 1 kategori tujuan, lalu pilih banyak file sekaligus. Judul design otomatis diambil dari nama file.
            </p>
          </div>
          <button
            type="button"
            onClick={() => !running && onClose()}
            disabled={running}
            className="p-1.5 text-muted hover:text-ink rounded-lg disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-5 flex-1">
          {/* Pilihan 1 Kategori + Tag opsional */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Kategori Tujuan (Hanya 1 Kategori) <span className="text-copper-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={running}
                className="form-input text-xs font-medium"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-muted mt-1">
                Semua file di batch ini masuk ke kategori <strong>{category}</strong>.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Tag Massal (Opsional, pisahkan dengan koma)
              </label>
              <input
                type="text"
                placeholder="Contoh: Minimalis, Full Color"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                disabled={running}
                className="form-input text-xs"
              />
            </div>
          </div>

          {/* Dropzone / Multi-file Picker */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => !running && fileRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors ${
              running
                ? 'border-line bg-paper/40 cursor-not-allowed opacity-60'
                : 'border-pine-300 bg-pine-50/30 hover:bg-pine-50/60 cursor-pointer'
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
              disabled={running}
            />
            <Images size={28} className="mx-auto text-pine-600 mb-2" />
            <p className="text-xs sm:text-sm font-semibold text-ink">
              Klik untuk pilih banyak gambar, atau tarik & lepas ke sini
            </p>
            <p className="text-[11px] text-muted mt-1">
              Format JPG, PNG, WebP (maks 5MB per file). Nama file otomatis menjadi judul design.
            </p>
          </div>

          {/* Daftar Antrean File */}
          {items.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">
                  Daftar File ({items.length})
                </span>
                <div className="flex items-center gap-3 text-[11px] text-muted">
                  <span>Siap: {readyCount}</span>
                  {doneCount > 0 && (
                    <span className="text-pine-700 font-semibold">
                      Berhasil: {doneCount}
                    </span>
                  )}
                  {errorCount > 0 && (
                    <span className="text-copper-600 font-semibold">
                      Gagal: {errorCount}
                    </span>
                  )}
                </div>
              </div>

              <div className="divide-y divide-line border border-line rounded-xl overflow-hidden bg-white">
                {items.map((it) => (
                  <div
                    key={it.id}
                    className="p-2.5 flex items-center gap-3 text-xs"
                  >
                    <div className="w-10 aspect-[3/4] rounded-md overflow-hidden bg-sand shrink-0 border border-line">
                      <img
                        src={it.preview}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <input
                        type="text"
                        value={it.title}
                        onChange={(e) => updateTitle(it.id, e.target.value)}
                        disabled={running || it.status === 'done'}
                        className="w-full px-2.5 py-1 bg-paper border border-line rounded-lg text-xs font-medium text-ink focus:outline-none focus:border-pine-600 disabled:opacity-70"
                      />
                      <div className="flex items-center gap-2 text-[10px] text-muted">
                        <span className="truncate">{it.file.name}</span>
                        <span>•</span>
                        <span>{(it.file.size / 1024).toFixed(0)} KB</span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      {it.status === 'ready' && (
                        <span className="text-[11px] px-2 py-0.5 rounded bg-sand text-ink">
                          Siap
                        </span>
                      )}
                      {it.status === 'uploading' && (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-pine-50 text-pine-700">
                          <Loader2 size={12} className="animate-spin" />
                          Upload...
                        </span>
                      )}
                      {it.status === 'done' && (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-pine-50 text-pine-700 font-semibold">
                          <CheckCircle2 size={12} />
                          Berhasil
                        </span>
                      )}
                      {it.status === 'error' && (
                        <span
                          title={it.error}
                          className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-copper-50 text-copper-700 max-w-[160px] truncate"
                        >
                          <AlertCircle size={12} className="shrink-0" />
                          {it.error}
                        </span>
                      )}

                      {!running && it.status !== 'done' && (
                        <button
                          type="button"
                          onClick={() => removeItem(it.id)}
                          className="p-1 text-muted hover:text-copper-600"
                          title="Hapus dari daftar"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-line bg-paper/60 shrink-0">
          <span className="text-[11px] text-muted">
            {finished
              ? `Selesai: ${doneCount} design berhasil ditambahkan ke ${category}.`
              : `Kategori terpilih: ${category || '-'}`}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={running}
              className="btn-outline text-xs disabled:opacity-50"
            >
              {finished ? 'Tutup' : 'Batal'}
            </button>
            {readyCount > 0 && (
              <button
                type="button"
                onClick={handleStartUpload}
                disabled={running || !category}
                className="btn-primary text-xs disabled:opacity-50"
              >
                {running ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Mengunggah...</span>
                  </>
                ) : (
                  <>
                    <Upload size={14} />
                    <span>Upload {readyCount} Design ke {category}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
