import { useState, useEffect, useRef } from 'react'
import { X, Upload, Plus, Trash2, Check, AlertCircle } from 'lucide-react'
import { uploadImage } from '../../api/products'
import { PRODUCT_TYPE_OPTIONS } from '../../utils/format'

/**
 * ProductFormModal — Tambah / Edit Produk dengan field adaptif per tipe:
 * - banner   : dimensi ukuran & harga, harga per m², bahan, finishing
 * - lanyard  : isi paket, varian lanyard/ID card/frame, harga grosir
 * - document : ukuran kertas, jenis kertas, mode cetak, jilid
 * - design   : paket design (nama, harga, revisi, waktu, output)
 * - general  : deskripsi, harga label & spesifikasi umum
 */
export default function ProductFormModal({
  product = null,
  categories = [],
  onClose,
  onSubmit,
  loading = false,
}) {
  const isEdit = Boolean(product)
  const fileRef = useRef(null)

  // General fields
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [productType, setProductType] = useState('general')
  const [price, setPrice] = useState('')
  const [basePrice, setBasePrice] = useState('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState('')
  const [featured, setFeatured] = useState(false)
  const [needsDesign, setNeedsDesign] = useState(true)
  const [specList, setSpecList] = useState([{ key: '', val: '' }])

  // Banner fields
  const [dimensionOptions, setDimensionOptions] = useState([])
  const [customEnabled, setCustomEnabled] = useState(true)
  const [pricePerSqm, setPricePerSqm] = useState(25000)
  const [minArea, setMinArea] = useState(1)
  const [customNote, setCustomNote] = useState('')
  const [materialOptions, setMaterialOptions] = useState([])
  const [finishingText, setFinishingText] = useState('')

  // Lanyard fields
  const [packageItemsText, setPackageItemsText] = useState('')
  const [lanyardOptions, setLanyardOptions] = useState([])
  const [idCardOptions, setIdCardOptions] = useState([])
  const [frameOptions, setFrameOptions] = useState([])
  const [tierPrices, setTierPrices] = useState([])

  // Document fields
  const [paperSizes, setPaperSizes] = useState([])
  const [paperTypes, setPaperTypes] = useState([])
  const [printModes, setPrintModes] = useState([])
  const [bindingOptions, setBindingOptions] = useState([])

  // Design fields
  const [packages, setPackages] = useState([])

  const [uploading, setUploading] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (product) {
      setName(product.name || '')
      setCategory(product.category || '')
      setProductType(product.productType || 'general')
      setPrice(product.price || '')
      setBasePrice(product.basePrice ?? '')
      setDescription(product.description || '')
      setImage(product.image || '')
      setFeatured(Boolean(product.featured))
      setNeedsDesign(
        product.needsDesign !== undefined
          ? Boolean(product.needsDesign)
          : product.productType === 'lanyard' || product.productType === 'banner'
      )

      const specs = Object.entries(product.specifications || {}).map(
        ([key, val]) => ({ key, val })
      )
      setSpecList(specs.length > 0 ? specs : [{ key: '', val: '' }])

      // Banner
      setDimensionOptions(product.dimensionOptions || [])
      setCustomEnabled(Boolean(product.customDimension?.enabled))
      setPricePerSqm(product.customDimension?.pricePerSqm ?? product.basePrice ?? 25000)
      setMinArea(product.customDimension?.minArea ?? 1)
      setCustomNote(product.customDimension?.note || '')
      setMaterialOptions(product.materialOptions || [])
      setFinishingText((product.finishingOptions || []).join('\n'))

      // Lanyard
      setPackageItemsText((product.packageItems || []).join('\n'))
      setLanyardOptions(product.lanyardOptions || [])
      setIdCardOptions(product.idCardOptions || [])
      setFrameOptions(product.frameOptions || [])
      setTierPrices(product.tierPrices || [])

      // Document
      setPaperSizes(product.paperSizes || [])
      setPaperTypes(product.paperTypes || [])
      setPrintModes(product.printModes || [])
      setBindingOptions(product.bindingOptions || [])

      // Design
      setPackages(product.packages || [])
    } else {
      const firstCat = categories[0]
      setName('')
      setCategory(firstCat?.name || '')
      const initialType = firstCat?.productType || 'general'
      setProductType(initialType)
      applyDefaultTemplate(initialType)
      setPrice('')
      setBasePrice('')
      setDescription('')
      setImage('')
      setFeatured(false)
      setNeedsDesign(initialType === 'lanyard' || initialType === 'banner')
      setSpecList([{ key: 'Estimasi Pengerjaan', val: '1–3 hari kerja' }])
    }
  }, [product, categories])

  const applyDefaultTemplate = (type) => {
    if (type === 'banner') {
      setDimensionOptions([
        { label: '1 × 1 meter', width: 1, height: 1, unit: 'm', price: 25000 },
        { label: '2 × 1 meter', width: 2, height: 1, unit: 'm', price: 50000 },
      ])
      setCustomEnabled(true)
      setPricePerSqm(25000)
      setMinArea(1)
      setCustomNote('Harga tertera untuk hitungan 1×1 meter (1 m²).')
      setMaterialOptions([
        { label: 'Flexi China 280gr', pricePerSqm: 25000 },
        { label: 'Flexi China 340gr', pricePerSqm: 32000 },
        { label: 'Flexi Korea 440gr', pricePerSqm: 45000 },
      ])
      setFinishingText('Mata Ayam / Ring (4 sudut)\nSelongsong\nLipat Lem Polos')
    } else if (type === 'lanyard') {
      setPackageItemsText(
        'ID Card PVC 0.76mm (2 Sisi)\nKalung Lanyard Custom + Pengait\nFrame / Holder ID Card'
      )
      setLanyardOptions([
        { label: 'Tissue 2 cm (Full Color 2 Sisi)', extraPrice: 0 },
        { label: 'Tissue 2.5 cm (Full Color 2 Sisi)', extraPrice: 3000 },
      ])
      setIdCardOptions([{ label: 'PVC Tebal 0.76mm (2 Sisi)', extraPrice: 0 }])
      setFrameOptions([
        { label: 'Plastik Mika Bening', extraPrice: 0 },
        { label: 'Hardcase Plastik', extraPrice: 3000 },
      ])
      setTierPrices([
        { minQty: 1, maxQty: 9, price: 32000 },
        { minQty: 10, maxQty: 49, price: 27000 },
        { minQty: 50, maxQty: 99, price: 23000 },
        { minQty: 100, maxQty: 9999, price: 20000 },
      ])
    } else if (type === 'document') {
      setPaperSizes([
        { label: 'A4 (21 × 29.7 cm)', extraPrice: 0 },
        { label: 'F4 (21.5 × 33 cm)', extraPrice: 100 },
      ])
      setPaperTypes([
        { label: 'HVS 70gr', extraPrice: 0 },
        { label: 'HVS 80gr', extraPrice: 150 },
      ])
      setPrintModes([
        { label: 'Hitam Putih (1 Sisi)', pricePerSheet: 500 },
        { label: 'Warna Standar (1 Sisi)', pricePerSheet: 1500 },
      ])
      setBindingOptions([
        { label: 'Tanpa Jilid', extraPrice: 0 },
        { label: 'Jilid Lakban', extraPrice: 5000 },
        { label: 'Jilid Spiral Kawat', extraPrice: 12000 },
      ])
    } else if (type === 'design') {
      setPackages([
        {
          name: 'Paket Basic',
          price: 50000,
          revisions: '2× revisi',
          turnaround: '1 hari kerja',
          deliverables: 'PDF Print-Ready + JPG/PNG HD',
        },
      ])
    }
  }

  const handleCategoryChange = (catName) => {
    setCategory(catName)
    const found = categories.find((c) => c.name === catName)
    if (!isEdit && found?.productType) {
      setProductType(found.productType)
      applyDefaultTemplate(found.productType)
    }
  }

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setFormError('')
    try {
      const res = await uploadImage(file)
      if (res.data?.url) setImage(res.data.url)
    } catch (err) {
      setFormError(
        err.response?.data?.error || 'Gagal mengupload gambar (JPG/PNG/WebP max 5MB).'
      )
    } finally {
      setUploading(false)
    }
  }

  // Generic array updater
  const updateRow = (setter, list, idx, key, value) => {
    setter(list.map((item, i) => (i === idx ? { ...item, [key]: value } : item)))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')

    if (!name.trim() || !category.trim() || !description.trim()) {
      setFormError('Nama produk, kategori, dan deskripsi wajib diisi.')
      return
    }
    if (!image.trim()) {
      setFormError('Gambar produk wajib diupload atau diisi URL-nya.')
      return
    }

    const specifications = {}
    specList.forEach((s) => {
      if (s.key.trim() && s.val.trim()) {
        specifications[s.key.trim()] = s.val.trim()
      }
    })

    const payload = {
      name: name.trim(),
      category: category.trim(),
      productType,
      price: price.trim(),
      basePrice: Number(basePrice) || 0,
      description: description.trim(),
      image: image.trim(),
      images: [image.trim()],
      specifications,
      featured,
      needsDesign,
    }

    if (productType === 'banner') {
      payload.dimensionOptions = dimensionOptions
        .filter((d) => d.label.trim())
        .map((d) => ({
          label: d.label.trim(),
          width: Number(d.width) || 1,
          height: Number(d.height) || 1,
          unit: d.unit || 'm',
          price: Number(d.price) || 0,
        }))
      payload.customDimension = {
        enabled: customEnabled,
        pricePerSqm: Number(pricePerSqm) || 0,
        minArea: Number(minArea) || 1,
        unit: 'm',
        note: customNote.trim(),
      }
      payload.materialOptions = materialOptions
        .filter((m) => m.label.trim())
        .map((m) => ({
          label: m.label.trim(),
          ...(m.pricePerSqm !== '' && m.pricePerSqm !== undefined
            ? { pricePerSqm: Number(m.pricePerSqm) || 0 }
            : {}),
          ...(m.extraPrice !== '' && m.extraPrice !== undefined
            ? { extraPrice: Number(m.extraPrice) || 0 }
            : {}),
        }))
      payload.finishingOptions = finishingText
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean)
    }

    if (productType === 'lanyard') {
      payload.packageItems = packageItemsText
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean)
      const cleanOpts = (arr) =>
        arr
          .filter((o) => o.label.trim())
          .map((o) => ({ label: o.label.trim(), extraPrice: Number(o.extraPrice) || 0 }))
      payload.lanyardOptions = cleanOpts(lanyardOptions)
      payload.idCardOptions = cleanOpts(idCardOptions)
      payload.frameOptions = cleanOpts(frameOptions)
      payload.tierPrices = tierPrices
        .filter((t) => Number(t.price) > 0)
        .map((t) => ({
          minQty: Number(t.minQty) || 1,
          maxQty: Number(t.maxQty) || 9999,
          price: Number(t.price) || 0,
        }))
    }

    if (productType === 'document') {
      const cleanExtra = (arr) =>
        arr
          .filter((o) => o.label.trim())
          .map((o) => ({ label: o.label.trim(), extraPrice: Number(o.extraPrice) || 0 }))
      payload.paperSizes = cleanExtra(paperSizes)
      payload.paperTypes = cleanExtra(paperTypes)
      payload.printModes = printModes
        .filter((m) => m.label.trim())
        .map((m) => ({
          label: m.label.trim(),
          pricePerSheet: Number(m.pricePerSheet) || 0,
        }))
      payload.bindingOptions = cleanExtra(bindingOptions)
    }

    if (productType === 'design') {
      payload.packages = packages
        .filter((p) => p.name.trim())
        .map((p) => ({
          name: p.name.trim(),
          price: Number(p.price) || 0,
          revisions: (p.revisions || '').trim(),
          turnaround: (p.turnaround || '').trim(),
          deliverables: (p.deliverables || '').trim(),
        }))
    }

    onSubmit(payload)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-ink/60 backdrop-blur-sm overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white border border-line rounded-2xl shadow-xl overflow-hidden my-auto flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-line bg-paper/60 shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-ink">
              {isEdit ? 'Edit Produk' : 'Tambah Produk Baru'}
            </h2>
            <p className="text-xs text-muted">
              Atur foto 3:4, kategori, tipe produk (Banner / Lanyard / Dokumen / Design), dan rincian harganya.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 text-muted hover:text-ink rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-1">
          {formError && (
            <div className="p-3 rounded-xl bg-copper-50 border border-copper-200 text-copper-700 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Image 3:4 */}
            <div className="md:col-span-4 space-y-2.5">
              <label className="block text-xs font-semibold text-ink">
                Foto Produk (3:4 Portrait) <span className="text-copper-500">*</span>
              </label>
              <div className="aspect-[3/4] rounded-xl overflow-hidden bg-sand border border-dashed border-line relative flex items-center justify-center">
                {image ? (
                  <img src={image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-muted text-center px-4">
                    Belum ada foto produk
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
                <span>Upload dari Laptop/HP</span>
              </button>
              <input
                type="url"
                placeholder="Atau tempel URL gambar..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="form-input py-1.5 text-xs"
              />
            </div>

            {/* Right Basic Fields */}
            <div className="md:col-span-8 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Nama Produk <span className="text-copper-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Banner & Spanduk Flexi Custom Ukuran"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Kategori <span className="text-copper-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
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
                    Format / Tipe Produk
                  </label>
                  <select
                    value={productType}
                    onChange={(e) => {
                      const val = e.target.value
                      setProductType(val)
                      if (!isEdit) applyDefaultTemplate(val)
                    }}
                    className="form-input text-xs"
                  >
                    {PRODUCT_TYPE_OPTIONS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Label Harga (Tampil di Card)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Rp 25.000 / m² (1×1 m)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Harga Dasar Angka (Rp)
                  </label>
                  <input
                    type="number"
                    placeholder="25000"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    className="form-input font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Deskripsi <span className="text-copper-500">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Jelaskan detail produk dan kegunaannya..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="form-input text-xs resize-none"
                  required
                />
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-pine-600 w-4 h-4"
                  />
                  <span>Tandai sebagai produk unggulan</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needsDesign}
                    onChange={(e) => setNeedsDesign(e.target.checked)}
                    className="accent-pine-600 w-4 h-4"
                  />
                  <span>Butuh pilihan template / design</span>
                </label>
              </div>
            </div>
          </div>

          {/* ── BAGIAN KHUSUS: BANNER ──────────────────────────────────── */}
          {productType === 'banner' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-paper border border-line space-y-5">
              <h3 className="text-sm font-bold text-pine-700">
                Pengaturan Khusus Banner (Dimensi Ukuran, Bahan & Finishing)
              </h3>

              {/* Custom Dimensi per m2 */}
              <div className="bg-white rounded-xl border border-line p-4 space-y-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customEnabled}
                    onChange={(e) => setCustomEnabled(e.target.checked)}
                    className="accent-pine-600"
                  />
                  <span>Aktifkan kalkulator ukuran custom (Panjang × Lebar meter)</span>
                </label>

                {customEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-muted mb-1">
                        Harga Acuan 1×1 m (Rp/m²)
                      </label>
                      <input
                        type="number"
                        value={pricePerSqm}
                        onChange={(e) => setPricePerSqm(e.target.value)}
                        className="form-input py-1.5 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-muted mb-1">
                        Minimal Hitungan (m²)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={minArea}
                        onChange={(e) => setMinArea(e.target.value)}
                        className="form-input py-1.5 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-muted mb-1">
                        Catatan Ukuran
                      </label>
                      <input
                        type="text"
                        placeholder="Pembulatan min 1 m²"
                        value={customNote}
                        onChange={(e) => setCustomNote(e.target.value)}
                        className="form-input py-1.5 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Preset Dimensi */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">
                    Daftar Dimensi Ukuran & Harga
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDimensionOptions([
                        ...dimensionOptions,
                        { label: '', width: 1, height: 1, unit: 'm', price: 0 },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-pine-700 hover:underline"
                  >
                    <Plus size={13} /> Tambah Ukuran
                  </button>
                </div>
                {dimensionOptions.map((d, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Label (mis. 1 × 1 meter)"
                      value={d.label}
                      onChange={(e) =>
                        updateRow(setDimensionOptions, dimensionOptions, i, 'label', e.target.value)
                      }
                      className="col-span-4 form-input py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      step="0.1"
                      placeholder="P"
                      value={d.width}
                      onChange={(e) =>
                        updateRow(setDimensionOptions, dimensionOptions, i, 'width', e.target.value)
                      }
                      className="col-span-2 form-input py-1.5 font-mono text-xs"
                    />
                    <input
                      type="number"
                      step="0.1"
                      placeholder="L"
                      value={d.height}
                      onChange={(e) =>
                        updateRow(setDimensionOptions, dimensionOptions, i, 'height', e.target.value)
                      }
                      className="col-span-2 form-input py-1.5 font-mono text-xs"
                    />
                    <select
                      value={d.unit || 'm'}
                      onChange={(e) =>
                        updateRow(setDimensionOptions, dimensionOptions, i, 'unit', e.target.value)
                      }
                      className="col-span-1 form-input py-1.5 px-1 text-xs"
                    >
                      <option value="m">m</option>
                      <option value="cm">cm</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Harga"
                      value={d.price}
                      onChange={(e) =>
                        updateRow(setDimensionOptions, dimensionOptions, i, 'price', e.target.value)
                      }
                      className="col-span-2 form-input py-1.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDimensionOptions(dimensionOptions.filter((_, idx) => idx !== i))
                      }
                      className="col-span-1 p-1.5 text-muted hover:text-copper-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Bahan */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">
                    Pilihan Bahan (isi Harga/m² atau Tambahan Harga)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setMaterialOptions([
                        ...materialOptions,
                        { label: '', pricePerSqm: '', extraPrice: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-pine-700 hover:underline"
                  >
                    <Plus size={13} /> Tambah Bahan
                  </button>
                </div>
                {materialOptions.map((m, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Nama Bahan (mis. Flexi Korea 440gr)"
                      value={m.label}
                      onChange={(e) =>
                        updateRow(setMaterialOptions, materialOptions, i, 'label', e.target.value)
                      }
                      className="col-span-5 form-input py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Rp/m² (opsional)"
                      value={m.pricePerSqm ?? ''}
                      onChange={(e) =>
                        updateRow(
                          setMaterialOptions,
                          materialOptions,
                          i,
                          'pricePerSqm',
                          e.target.value
                        )
                      }
                      className="col-span-3 form-input py-1.5 font-mono text-xs"
                    />
                    <input
                      type="number"
                      placeholder="+Extra Rp"
                      value={m.extraPrice ?? ''}
                      onChange={(e) =>
                        updateRow(
                          setMaterialOptions,
                          materialOptions,
                          i,
                          'extraPrice',
                          e.target.value
                        )
                      }
                      className="col-span-3 form-input py-1.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setMaterialOptions(materialOptions.filter((_, idx) => idx !== i))
                      }
                      className="col-span-1 p-1.5 text-muted hover:text-copper-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Finishing */}
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Opsi Finishing (1 baris per opsi)
                </label>
                <textarea
                  rows={3}
                  value={finishingText}
                  onChange={(e) => setFinishingText(e.target.value)}
                  placeholder={'Mata Ayam / Ring (4 sudut)\nSelongsong\nLipat Lem Polos'}
                  className="form-input text-xs resize-none"
                />
              </div>
            </div>
          )}

          {/* ── BAGIAN KHUSUS: PAKET LANYARD ───────────────────────────── */}
          {productType === 'lanyard' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-paper border border-line space-y-5">
              <h3 className="text-sm font-bold text-pine-700">
                Pengaturan Khusus Paket Lanyard (ID Card + Kalung + Frame)
              </h3>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Isi Paket (1 baris per komponen)
                </label>
                <textarea
                  rows={3}
                  value={packageItemsText}
                  onChange={(e) => setPackageItemsText(e.target.value)}
                  placeholder={'ID Card PVC 0.76mm\nKalung Lanyard Custom\nFrame ID Card'}
                  className="form-input text-xs resize-none"
                />
              </div>

              {/* Reusable option editor */}
              {[
                { label: 'Pilihan Kalung Lanyard', state: lanyardOptions, setter: setLanyardOptions },
                { label: 'Pilihan ID Card', state: idCardOptions, setter: setIdCardOptions },
                { label: 'Pilihan Frame / Holder', state: frameOptions, setter: setFrameOptions },
              ].map((group) => (
                <div key={group.label} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">{group.label}</span>
                    <button
                      type="button"
                      onClick={() => group.setter([...group.state, { label: '', extraPrice: 0 }])}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-pine-700 hover:underline"
                    >
                      <Plus size={13} /> Tambah
                    </button>
                  </div>
                  {group.state.map((o, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Nama varian"
                        value={o.label}
                        onChange={(e) => updateRow(group.setter, group.state, i, 'label', e.target.value)}
                        className="col-span-8 form-input py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="+/- Rp"
                        value={o.extraPrice}
                        onChange={(e) =>
                          updateRow(group.setter, group.state, i, 'extraPrice', e.target.value)
                        }
                        className="col-span-3 form-input py-1.5 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => group.setter(group.state.filter((_, idx) => idx !== i))}
                        className="col-span-1 p-1.5 text-muted hover:text-copper-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              ))}

              {/* Harga Grosir / Tier */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">
                    Harga Grosir per Jumlah Set
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setTierPrices([...tierPrices, { minQty: 1, maxQty: 50, price: 25000 }])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-pine-700 hover:underline"
                  >
                    <Plus size={13} /> Tambah Tier
                  </button>
                </div>
                {tierPrices.map((t, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="number"
                      placeholder="Min"
                      value={t.minQty}
                      onChange={(e) => updateRow(setTierPrices, tierPrices, i, 'minQty', e.target.value)}
                      className="col-span-3 form-input py-1.5 font-mono text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={t.maxQty}
                      onChange={(e) => updateRow(setTierPrices, tierPrices, i, 'maxQty', e.target.value)}
                      className="col-span-3 form-input py-1.5 font-mono text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Harga / set"
                      value={t.price}
                      onChange={(e) => updateRow(setTierPrices, tierPrices, i, 'price', e.target.value)}
                      className="col-span-5 form-input py-1.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setTierPrices(tierPrices.filter((_, idx) => idx !== i))}
                      className="col-span-1 p-1.5 text-muted hover:text-copper-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── BAGIAN KHUSUS: CETAK DOKUMEN ───────────────────────────── */}
          {productType === 'document' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-paper border border-line space-y-4">
              <h3 className="text-sm font-bold text-pine-700">
                Pengaturan Khusus Cetak Dokumen
              </h3>

              {[
                { label: 'Ukuran Kertas', state: paperSizes, setter: setPaperSizes, priceKey: 'extraPrice', ph: '+Rp/lbr' },
                { label: 'Jenis Kertas', state: paperTypes, setter: setPaperTypes, priceKey: 'extraPrice', ph: '+Rp/lbr' },
                { label: 'Mode Cetak (HP/Warna)', state: printModes, setter: setPrintModes, priceKey: 'pricePerSheet', ph: 'Rp/lbr' },
                { label: 'Opsi Jilid', state: bindingOptions, setter: setBindingOptions, priceKey: 'extraPrice', ph: '+Rp/buku' },
              ].map((group) => (
                <div key={group.label} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">{group.label}</span>
                    <button
                      type="button"
                      onClick={() =>
                        group.setter([...group.state, { label: '', [group.priceKey]: 0 }])
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-pine-700 hover:underline"
                    >
                      <Plus size={13} /> Tambah
                    </button>
                  </div>
                  {group.state.map((o, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Label opsi"
                        value={o.label}
                        onChange={(e) =>
                          updateRow(group.setter, group.state, i, 'label', e.target.value)
                        }
                        className="col-span-8 form-input py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        placeholder={group.ph}
                        value={o[group.priceKey]}
                        onChange={(e) =>
                          updateRow(
                            group.setter,
                            group.state,
                            i,
                            group.priceKey,
                            e.target.value
                          )
                        }
                        className="col-span-3 form-input py-1.5 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => group.setter(group.state.filter((_, idx) => idx !== i))}
                        className="col-span-1 p-1.5 text-muted hover:text-copper-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* ── BAGIAN KHUSUS: JASA DESIGN ─────────────────────────────── */}
          {productType === 'design' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-paper border border-line space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-pine-700">
                  Daftar Paket Jasa Design
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setPackages([
                      ...packages,
                      {
                        name: '',
                        price: 0,
                        revisions: '2× revisi',
                        turnaround: '1–2 hari kerja',
                        deliverables: 'PDF + PNG + JPG',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-pine-700 hover:underline"
                >
                  <Plus size={13} /> Tambah Paket
                </button>
              </div>
              {packages.map((p, i) => (
                <div key={i} className="bg-white border border-line rounded-xl p-3 space-y-2">
                  <div className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      placeholder="Nama Paket"
                      value={p.name}
                      onChange={(e) => updateRow(setPackages, packages, i, 'name', e.target.value)}
                      className="col-span-7 form-input py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Harga (Rp)"
                      value={p.price}
                      onChange={(e) => updateRow(setPackages, packages, i, 'price', e.target.value)}
                      className="col-span-4 form-input py-1.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setPackages(packages.filter((_, idx) => idx !== i))}
                      className="col-span-1 p-1.5 text-muted hover:text-copper-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Revisi (mis. 3× revisi)"
                      value={p.revisions}
                      onChange={(e) =>
                        updateRow(setPackages, packages, i, 'revisions', e.target.value)
                      }
                      className="form-input py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Estimasi (mis. 1–2 hari)"
                      value={p.turnaround}
                      onChange={(e) =>
                        updateRow(setPackages, packages, i, 'turnaround', e.target.value)
                      }
                      className="form-input py-1.5 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Output file (mis. PDF Print-Ready, AI/CDR, PNG)"
                    value={p.deliverables}
                    onChange={(e) =>
                      updateRow(setPackages, packages, i, 'deliverables', e.target.value)
                    }
                    className="form-input py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          {/* ── Spesifikasi Umum (selalu tersedia) ─────────────────────── */}
          <div className="pt-4 border-t border-line space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ink">
                Tabel Spesifikasi Tambahan
              </span>
              <button
                type="button"
                onClick={() => setSpecList([...specList, { key: '', val: '' }])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-pine-700 hover:underline"
              >
                <Plus size={13} /> Tambah Baris
              </button>
            </div>
            {specList.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Label (mis. Resolusi)"
                  value={s.key}
                  onChange={(e) => updateRow(setSpecList, specList, i, 'key', e.target.value)}
                  className="w-1/3 form-input py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Nilai (mis. 720–1440 dpi)"
                  value={s.val}
                  onChange={(e) => updateRow(setSpecList, specList, i, 'val', e.target.value)}
                  className="flex-1 form-input py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setSpecList(specList.filter((_, idx) => idx !== i))}
                  className="p-1.5 text-muted hover:text-copper-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-line bg-paper/60 shrink-0">
          <button type="button" onClick={onClose} className="btn-outline text-xs">
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || uploading}
            className="btn-primary text-xs disabled:opacity-50"
          >
            <Check size={15} />
            <span>{loading ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Produk'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
