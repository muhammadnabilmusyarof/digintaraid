import { useState, useEffect, useMemo } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  MessageCircle,
  ZoomIn,
  Check,
  Ruler,
  Package,
  Palette,
  FileCheck2,
  Sparkles,
  AlertCircle,
} from 'lucide-react'
import {
  getProductById,
  getCategories,
  getDesigns,
} from '../api/products'
import Lightbox from '../components/Lightbox'
import DesignCard from '../components/DesignCard'
import { formatRupiah, buildWaLink, slugify } from '../utils/format'

/**
 * ProductDetail (/katalog/:id)
 * Konfigurator adaptif per tipe produk + pemilihan Design (Template Katalog / Design Sendiri / Request Custom)
 * Pesan WA otomatis menyertakan Nama Produk dan Nama Design.
 */
function ProductDetail() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const initialDesignId = searchParams.get('design') || ''

  const [product, setProduct] = useState(null)
  const [categoryObj, setCategoryObj] = useState(null)
  const [relatedDesigns, setRelatedDesigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const [activeImage, setActiveImage] = useState(0)
  const [lightboxProduct, setLightboxProduct] = useState(null)
  const [lightboxDesign, setLightboxDesign] = useState(null)

  // Design selection states: 'template' | 'own' | 'custom'
  const [designChoice, setDesignChoice] = useState('template')
  const [selectedDesign, setSelectedDesign] = useState(null)
  const [customDesignBrief, setCustomDesignBrief] = useState('')
  const [ownDesignNote, setOwnDesignNote] = useState('')
  const [designWarning, setDesignWarning] = useState(false)
  const [notes, setNotes] = useState('')

  // Banner state
  const [selectedMaterialIdx, setSelectedMaterialIdx] = useState(0)
  const [dimensionMode, setDimensionMode] = useState('preset') // 'preset' | 'custom'
  const [selectedDimIdx, setSelectedDimIdx] = useState(0)
  const [customWidth, setCustomWidth] = useState('2')
  const [customHeight, setCustomHeight] = useState('1')
  const [selectedFinishing, setSelectedFinishing] = useState('')
  const [bannerQty, setBannerQty] = useState(1)

  // Lanyard state
  const [lanyardIdx, setLanyardIdx] = useState(0)
  const [idCardIdx, setIdCardIdx] = useState(0)
  const [frameIdx, setFrameIdx] = useState(0)
  const [lanyardQty, setLanyardQty] = useState(10)

  // Document state
  const [paperSizeIdx, setPaperSizeIdx] = useState(0)
  const [paperTypeIdx, setPaperTypeIdx] = useState(0)
  const [printModeIdx, setPrintModeIdx] = useState(0)
  const [bindingIdx, setBindingIdx] = useState(0)
  const [docPages, setDocPages] = useState(10)
  const [docCopies, setDocCopies] = useState(1)

  // Design package state
  const [designPkgIdx, setDesignPkgIdx] = useState(0)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(false)
      try {
        const res = await getProductById(id)
        const prod = res.data?.data
        setProduct(prod)
        setActiveImage(0)
        setNotes('')
        setCustomDesignBrief('')
        setOwnDesignNote('')
        setDesignWarning(false)

        // Reset pilihan default
        setSelectedMaterialIdx(0)
        setSelectedDimIdx(0)
        setDimensionMode(
          prod?.dimensionOptions?.length > 0
            ? 'preset'
            : prod?.customDimension?.enabled
            ? 'custom'
            : 'preset'
        )
        setSelectedFinishing(prod?.finishingOptions?.[0] || '')
        setBannerQty(1)

        setLanyardIdx(0)
        setIdCardIdx(0)
        setFrameIdx(0)
        setLanyardQty(prod?.tierPrices?.[0]?.minQty || 1)

        setPaperSizeIdx(0)
        setPaperTypeIdx(0)
        setPrintModeIdx(0)
        setBindingIdx(0)
        setDocPages(10)
        setDocCopies(1)

        setDesignPkgIdx(0)

        const [catsRes, dsgRes] = await Promise.all([
          getCategories(),
          getDesigns({ category: prod.category }),
        ])
        const matchedCat = (catsRes.data?.data || []).find(
          (c) =>
            c.name.toLowerCase() === (prod.category || '').toLowerCase() ||
            c.slug === slugify(prod.category)
        )
        setCategoryObj(matchedCat || null)

        const dsgList = dsgRes.data?.data || []
        setRelatedDesigns(dsgList)

        // Jika datang dari Katalog Design (?design=dsg-xxx), langsung pilih template tersebut
        if (initialDesignId) {
          const matchedDsg = dsgList.find((d) => d.id === initialDesignId)
          if (matchedDsg) {
            setDesignChoice('template')
            setSelectedDesign(matchedDsg)
          } else {
            setSelectedDesign(null)
          }
        } else {
          setSelectedDesign(null)
          setDesignChoice(dsgList.length > 0 ? 'template' : 'custom')
        }

        window.scrollTo({ top: 0, behavior: 'smooth' })
      } catch (err) {
        console.error('Produk tidak ditemukan:', err)
        setError(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, initialDesignId])

  // Apakah produk membutuhkan pemilihan design
  const requiresDesign = useMemo(() => {
    if (!product) return false
    if (product.needsDesign !== undefined) return Boolean(product.needsDesign)
    return (
      product.productType === 'lanyard' ||
      product.productType === 'banner' ||
      (product.productType !== 'design' && relatedDesigns.length > 0)
    )
  }, [product, relatedDesigns.length])

  // Ringkasan Nama Design untuk pesan WA
  const designSummary = useMemo(() => {
    if (!requiresDesign) return null
    if (designChoice === 'template') {
      if (selectedDesign) {
        return {
          name: `${selectedDesign.title} (Kode: ${selectedDesign.code})`,
          extra: null,
        }
      }
      return {
        name: 'Belum pilih template (diskusi via WA)',
        extra: null,
      }
    }
    if (designChoice === 'own') {
      return {
        name: 'Design Sendiri (Sudah punya file siap cetak)',
        extra: ownDesignNote.trim()
          ? `Keterangan File Design: ${ownDesignNote.trim()}`
          : null,
      }
    }
    return {
      name: 'Request Design Custom (Belum ada di katalog)',
      extra: customDesignBrief.trim()
        ? `Konsep Design Custom: ${customDesignBrief.trim()}`
        : null,
    }
  }, [
    requiresDesign,
    designChoice,
    selectedDesign,
    ownDesignNote,
    customDesignBrief,
  ])

  // ── Kalkulasi Harga & Ringkasan WA Dinamis ────────────────────────────────
  const calculation = useMemo(() => {
    if (!product) return { total: 0, unitText: '', lines: [] }
    const type = product.productType || 'general'

    if (type === 'banner') {
      const mat = product.materialOptions?.[selectedMaterialIdx]
      const dim = product.dimensionOptions?.[selectedDimIdx]
      const customEnabled = Boolean(product.customDimension?.enabled)
      const minArea = Number(product.customDimension?.minArea) || 1
      const qty = Math.max(1, Number(bannerQty) || 1)

      let singlePrice = Number(product.basePrice) || 0
      let dimLabel = '-'
      let areaNote = ''

      if (dimensionMode === 'custom' && customEnabled) {
        const w = Math.max(0.1, Number(customWidth) || 0)
        const h = Math.max(0.1, Number(customHeight) || 0)
        const rawArea = w * h
        const billedArea = Math.max(minArea, rawArea)
        const rate =
          Number(mat?.pricePerSqm) ||
          Number(product.customDimension?.pricePerSqm) ||
          Number(product.basePrice) ||
          0
        singlePrice = Math.round(billedArea * rate)
        dimLabel = `${w} × ${h} ${product.customDimension?.unit || 'm'} (Custom)`
        areaNote =
          rawArea < minArea
            ? `Luas ${rawArea.toFixed(2)} m² (dihitung minimal ${minArea} m² × ${formatRupiah(rate)})`
            : `Luas ${rawArea.toFixed(2)} m² × ${formatRupiah(rate)}/m²`
      } else if (dim) {
        dimLabel = dim.label
        if (mat?.pricePerSqm && dim.unit === 'm') {
          const rawArea = Number(dim.width) * Number(dim.height)
          const billedArea = Math.max(minArea, rawArea)
          singlePrice = Math.round(billedArea * Number(mat.pricePerSqm))
          areaNote = `${rawArea.toFixed(2)} m² × ${formatRupiah(mat.pricePerSqm)}/m²`
        } else {
          singlePrice =
            (Number(dim.price) || Number(product.basePrice) || 0) +
            (Number(mat?.extraPrice) || 0)
        }
      }

      const total = singlePrice * qty
      return {
        total,
        singlePrice,
        unitText: qty > 1 ? `${formatRupiah(singlePrice)} / pcs` : areaNote,
        lines: [
          `Dimensi: ${dimLabel}`,
          mat ? `Bahan: ${mat.label}` : null,
          selectedFinishing ? `Finishing: ${selectedFinishing}` : null,
          `Jumlah: ${qty} pcs`,
          notes.trim() ? `Catatan: ${notes.trim()}` : null,
        ].filter(Boolean),
      }
    }

    if (type === 'lanyard') {
      const qty = Math.max(1, Number(lanyardQty) || 1)
      const tiers = [...(product.tierPrices || [])].sort(
        (a, b) => a.minQty - b.minQty
      )
      let basePerSet = Number(product.basePrice) || 0
      if (tiers.length > 0) {
        const matched = tiers.find(
          (t) => qty >= Number(t.minQty) && qty <= Number(t.maxQty || 999999)
        )
        if (matched) {
          basePerSet = Number(matched.price)
        } else if (qty < Number(tiers[0].minQty)) {
          basePerSet = Number(tiers[0].price)
        } else {
          basePerSet = Number(tiers[tiers.length - 1].price)
        }
      }

      const lan = product.lanyardOptions?.[lanyardIdx]
      const card = product.idCardOptions?.[idCardIdx]
      const frm = product.frameOptions?.[frameIdx]
      const perSet =
        basePerSet +
        (Number(lan?.extraPrice) || 0) +
        (Number(card?.extraPrice) || 0) +
        (Number(frm?.extraPrice) || 0)
      const total = Math.max(0, perSet) * qty

      return {
        total,
        singlePrice: Math.max(0, perSet),
        unitText: `${formatRupiah(Math.max(0, perSet))} / set`,
        lines: [
          lan ? `Kalung Lanyard: ${lan.label}` : null,
          card ? `ID Card: ${card.label}` : null,
          frm ? `Frame ID Card: ${frm.label}` : null,
          `Jumlah: ${qty} set`,
          notes.trim() ? `Catatan: ${notes.trim()}` : null,
        ].filter(Boolean),
      }
    }

    if (type === 'document') {
      const pages = Math.max(1, Number(docPages) || 1)
      const copies = Math.max(1, Number(docCopies) || 1)
      const size = product.paperSizes?.[paperSizeIdx]
      const paper = product.paperTypes?.[paperTypeIdx]
      const mode = product.printModes?.[printModeIdx]
      const bind = product.bindingOptions?.[bindingIdx]

      const perSheet =
        (Number(mode?.pricePerSheet) || Number(product.basePrice) || 0) +
        (Number(size?.extraPrice) || 0) +
        (Number(paper?.extraPrice) || 0)
      const bindingPrice = Number(bind?.extraPrice) || 0
      const perCopy = Math.max(0, perSheet) * pages + bindingPrice
      const total = perCopy * copies

      return {
        total,
        singlePrice: perCopy,
        unitText: `${formatRupiah(Math.max(0, perSheet))}/lbr • ${formatRupiah(perCopy)}/rangkap`,
        lines: [
          size ? `Ukuran Kertas: ${size.label}` : null,
          paper ? `Jenis Kertas: ${paper.label}` : null,
          mode ? `Mode Cetak: ${mode.label}` : null,
          bind ? `Jilid: ${bind.label}` : null,
          `Jumlah: ${pages} halaman × ${copies} rangkap`,
          notes.trim() ? `Catatan: ${notes.trim()}` : null,
        ].filter(Boolean),
      }
    }

    if (type === 'design') {
      const pkg = product.packages?.[designPkgIdx]
      const total = Number(pkg?.price) || Number(product.basePrice) || 0
      return {
        total,
        singlePrice: total,
        unitText: pkg ? `${pkg.revisions} • ${pkg.turnaround}` : '',
        lines: [
          pkg ? `Paket: ${pkg.name}` : null,
          pkg?.deliverables ? `Output: ${pkg.deliverables}` : null,
          notes.trim() ? `Brief/Catatan: ${notes.trim()}` : null,
        ].filter(Boolean),
      }
    }

    return {
      total: Number(product.basePrice) || 0,
      unitText: '',
      lines: [notes.trim() ? `Catatan: ${notes.trim()}` : null].filter(Boolean),
    }
  }, [
    product,
    selectedMaterialIdx,
    dimensionMode,
    selectedDimIdx,
    customWidth,
    customHeight,
    selectedFinishing,
    bannerQty,
    lanyardIdx,
    idCardIdx,
    frameIdx,
    lanyardQty,
    paperSizeIdx,
    paperTypeIdx,
    printModeIdx,
    bindingIdx,
    docPages,
    docCopies,
    designPkgIdx,
    notes,
  ])

  const handleSelectDesignTemplate = (dsg) => {
    setDesignChoice('template')
    setSelectedDesign(dsg)
    setDesignWarning(false)
    const el = document.getElementById('design-selector')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const handleOrderClick = (e) => {
    if (
      requiresDesign &&
      designChoice === 'template' &&
      relatedDesigns.length > 0 &&
      !selectedDesign
    ) {
      e.preventDefault()
      setDesignWarning(true)
      const el = document.getElementById('design-selector')
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  if (loading) {
    return (
      <div className="pt-20 max-w-5xl mx-auto px-4 sm:px-6 pb-16">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="aspect-[3/4] skeleton rounded-2xl" />
          <div className="space-y-4">
            <div className="skeleton h-6 w-1/3 rounded" />
            <div className="skeleton h-8 w-3/4 rounded" />
            <div className="skeleton h-40 w-full rounded-xl" />
            <div className="skeleton h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="pt-24 max-w-md mx-auto px-4 text-center pb-16">
        <div className="surface-card p-8">
          <h1 className="text-lg font-bold text-ink mb-2">Produk tidak ditemukan</h1>
          <p className="text-xs text-muted mb-5">
            Produk ini mungkin sudah dihapus atau alamat URL tidak valid.
          </p>
          <Link to="/" className="btn-primary">
            Kembali ke Kategori
          </Link>
        </div>
      </div>
    )
  }

  const images =
    product.images?.length > 0
      ? product.images
      : product.image
      ? [product.image]
      : []

  const waMessageLines = [
    `Halo DigintaraID, saya ingin memesan:`,
    `Produk: *${product.name}*`,
    designSummary ? `Design: *${designSummary.name}*` : null,
    designSummary?.extra ? designSummary.extra : null,
    `Kategori: ${product.category}`,
    ...calculation.lines.map((l) => `- ${l}`),
    calculation.total > 0
      ? `Estimasi Harga: *${formatRupiah(calculation.total)}*`
      : null,
    ``,
    `Mohon info ketersediaan & langkah selanjutnya. Terima kasih!`,
  ].filter((v) => v !== null)

  const waLink = buildWaLink(waMessageLines.join('\n'))

  return (
    <div className="pt-14 sm:pt-16 pb-28 md:pb-16 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <div className="flex items-center flex-wrap gap-1.5 text-xs text-muted mb-5">
          <Link
            to={categoryObj ? `/kategori/${categoryObj.slug}` : '/'}
            className="inline-flex items-center gap-1 hover:text-pine-700"
          >
            <ArrowLeft size={13} />
            <span>{categoryObj ? categoryObj.name : 'Kategori'}</span>
          </Link>
          <span>/</span>
          <span className="text-ink font-medium truncate max-w-[260px] sm:max-w-none">
            {product.name}
          </span>
        </div>

        <div className="grid md:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* ── Kolom Kiri: Gambar 3:4 ─────────────────────────────────── */}
          <div className="md:col-span-5">
            <div
              onClick={() => setLightboxProduct(product)}
              className="aspect-[3/4] rounded-2xl overflow-hidden bg-sand border border-line relative group cursor-zoom-in"
            >
              {images[activeImage] ? (
                <img
                  src={images[activeImage]}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted text-xs">
                  Gambar tidak tersedia
                </div>
              )}
              <div className="absolute bottom-3 right-3 bg-white/95 text-ink px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1 border border-line shadow-sm">
                <ZoomIn size={13} />
                <span>Perbesar</span>
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`shrink-0 w-16 aspect-[3/4] rounded-lg overflow-hidden border-2 transition-colors ${
                      i === activeImage ? 'border-pine-600' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Kolom Kanan: Detail, Konfigurator & Pilih Design ──────── */}
          <div className="md:col-span-7 space-y-5" id="config-panel">
            <div>
              <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-pine-50 text-pine-700 border border-pine-200 mb-2">
                {product.category}
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-ink leading-snug">
                {product.name}
              </h1>
              {product.price && (
                <p className="font-mono text-base sm:text-lg font-medium text-copper-600 mt-1">
                  {product.price}
                </p>
              )}
              <p className="text-xs sm:text-sm text-muted leading-relaxed mt-3">
                {product.description}
              </p>
            </div>

            {/* ── KONFIGURATOR KHUSUS: BANNER ──────────────────────────── */}
            {product.productType === 'banner' && (
              <div className="surface-card p-4 sm:p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Ruler size={16} className="text-pine-600" />
                  <span>1. Pilih Ukuran, Bahan & Finishing</span>
                </div>

                {product.materialOptions?.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-2">
                      Bahan Banner
                    </label>
                    <div className="grid grid-cols-1 gap-1.5">
                      {product.materialOptions.map((m, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedMaterialIdx(idx)}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs text-left transition-colors ${
                            selectedMaterialIdx === idx
                              ? 'border-pine-600 bg-pine-50 text-pine-800 font-semibold'
                              : 'border-line bg-paper/50 text-ink hover:border-pine-300'
                          }`}
                        >
                          <span>{m.label}</span>
                          <span className="font-mono text-[11px] shrink-0 ml-2">
                            {m.pricePerSqm
                              ? `${formatRupiah(m.pricePerSqm)}/m²`
                              : Number(m.extraPrice) > 0
                              ? `+${formatRupiah(m.extraPrice)}`
                              : 'Standar'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-ink">
                      Dimensi Ukuran
                    </label>
                    {product.customDimension?.enabled &&
                      product.dimensionOptions?.length > 0 && (
                        <div className="inline-flex rounded-lg bg-sand p-0.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setDimensionMode('preset')}
                            className={`px-2.5 py-1 rounded-md font-medium ${
                              dimensionMode === 'preset'
                                ? 'bg-white text-ink shadow-sm'
                                : 'text-muted'
                            }`}
                          >
                            Ukuran Jadi
                          </button>
                          <button
                            type="button"
                            onClick={() => setDimensionMode('custom')}
                            className={`px-2.5 py-1 rounded-md font-medium ${
                              dimensionMode === 'custom'
                                ? 'bg-white text-ink shadow-sm'
                                : 'text-muted'
                            }`}
                          >
                            Ukuran Custom
                          </button>
                        </div>
                      )}
                  </div>

                  {dimensionMode === 'preset' && product.dimensionOptions?.length > 0 ? (
                    <div className="grid grid-cols-2 gap-1.5">
                      {product.dimensionOptions.map((d, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedDimIdx(idx)}
                          className={`px-3 py-2 rounded-xl border text-xs text-left transition-colors ${
                            selectedDimIdx === idx
                              ? 'border-pine-600 bg-pine-50 text-pine-800 font-semibold'
                              : 'border-line bg-paper/50 text-ink hover:border-pine-300'
                          }`}
                        >
                          <span className="block">{d.label}</span>
                          {!product.materialOptions?.[selectedMaterialIdx]?.pricePerSqm && d.price ? (
                            <span className="font-mono text-[10px] text-copper-600">
                              {formatRupiah(d.price)}
                            </span>
                          ) : null}
                        </button>
                      ))}
                    </div>
                  ) : product.customDimension?.enabled ? (
                    <div className="bg-paper rounded-xl p-3 border border-line space-y-2">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-muted mb-1">
                            Panjang ({product.customDimension.unit || 'm'})
                          </label>
                          <input
                            type="number"
                            min="0.5"
                            step="0.1"
                            value={customWidth}
                            onChange={(e) => setCustomWidth(e.target.value)}
                            className="form-input py-2 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-muted mb-1">
                            Lebar / Tinggi ({product.customDimension.unit || 'm'})
                          </label>
                          <input
                            type="number"
                            min="0.5"
                            step="0.1"
                            value={customHeight}
                            onChange={(e) => setCustomHeight(e.target.value)}
                            className="form-input py-2 font-mono text-xs"
                          />
                        </div>
                      </div>
                      {product.customDimension.note && (
                        <p className="text-[11px] text-muted">
                          {product.customDimension.note}
                        </p>
                      )}
                    </div>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {product.finishingOptions?.length > 0 && (
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Finishing
                      </label>
                      <select
                        value={selectedFinishing}
                        onChange={(e) => setSelectedFinishing(e.target.value)}
                        className="form-input py-2 text-xs"
                      >
                        {product.finishingOptions.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Jumlah (pcs)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={bannerQty}
                      onChange={(e) => setBannerQty(e.target.value)}
                      className="form-input py-2 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── KONFIGURATOR KHUSUS: PAKET LANYARD ───────────────────── */}
            {product.productType === 'lanyard' && (
              <div className="surface-card p-4 sm:p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Package size={16} className="text-pine-600" />
                  <span>1. Konfigurasi Paket Lanyard</span>
                </div>

                {product.packageItems?.length > 0 && (
                  <div className="bg-pine-50/70 border border-pine-200 rounded-xl p-3">
                    <p className="text-[11px] font-semibold text-pine-800 mb-1.5">
                      Sudah Termasuk di Dalam Paket:
                    </p>
                    <ul className="space-y-1">
                      {product.packageItems.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-1.5 text-xs text-pine-900"
                        >
                          <Check size={13} className="text-pine-600 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-3">
                  {product.lanyardOptions?.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Pilihan Kalung Lanyard
                      </label>
                      <select
                        value={lanyardIdx}
                        onChange={(e) => setLanyardIdx(Number(e.target.value))}
                        className="form-input py-2 text-xs"
                      >
                        {product.lanyardOptions.map((o, i) => (
                          <option key={i} value={i}>
                            {o.label}
                            {Number(o.extraPrice) > 0
                              ? ` (+${formatRupiah(o.extraPrice)})`
                              : Number(o.extraPrice) < 0
                              ? ` (${formatRupiah(o.extraPrice)})`
                              : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {product.idCardOptions?.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Pilihan ID Card
                      </label>
                      <select
                        value={idCardIdx}
                        onChange={(e) => setIdCardIdx(Number(e.target.value))}
                        className="form-input py-2 text-xs"
                      >
                        {product.idCardOptions.map((o, i) => (
                          <option key={i} value={i}>
                            {o.label}
                            {Number(o.extraPrice) > 0
                              ? ` (+${formatRupiah(o.extraPrice)})`
                              : Number(o.extraPrice) < 0
                              ? ` (${formatRupiah(o.extraPrice)})`
                              : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {product.frameOptions?.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Pilihan Frame / Holder ID Card
                      </label>
                      <select
                        value={frameIdx}
                        onChange={(e) => setFrameIdx(Number(e.target.value))}
                        className="form-input py-2 text-xs"
                      >
                        {product.frameOptions.map((o, i) => (
                          <option key={i} value={i}>
                            {o.label}
                            {Number(o.extraPrice) > 0
                              ? ` (+${formatRupiah(o.extraPrice)})`
                              : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Jumlah Pesanan (set)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={lanyardQty}
                      onChange={(e) => setLanyardQty(e.target.value)}
                      className="form-input py-2 font-mono text-xs w-40"
                    />
                  </div>
                </div>

                {product.tierPrices?.length > 0 && (
                  <div className="pt-2 border-t border-line">
                    <p className="text-[11px] font-semibold text-muted mb-2">
                      Daftar Harga Dasar per Jumlah:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {product.tierPrices.map((t, i) => {
                        const qty = Number(lanyardQty) || 0
                        const isActive =
                          qty >= Number(t.minQty) && qty <= Number(t.maxQty || 999999)
                        return (
                          <div
                            key={i}
                            className={`p-2 rounded-lg border text-center ${
                              isActive
                                ? 'border-pine-600 bg-pine-50'
                                : 'border-line bg-paper/60'
                            }`}
                          >
                            <span className="block text-[10px] text-muted">
                              {t.maxQty >= 9000
                                ? `≥ ${t.minQty} set`
                                : `${t.minQty}–${t.maxQty} set`}
                            </span>
                            <span className="font-mono font-medium text-xs text-ink">
                              {formatRupiah(t.price)}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── KONFIGURATOR KHUSUS: CETAK DOKUMEN ───────────────────── */}
            {product.productType === 'document' && (
              <div className="surface-card p-4 sm:p-5 space-y-3.5">
                <p className="text-sm font-bold text-ink">
                  Pengaturan Cetak Dokumen
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.paperSizes?.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Ukuran Kertas
                      </label>
                      <select
                        value={paperSizeIdx}
                        onChange={(e) => setPaperSizeIdx(Number(e.target.value))}
                        className="form-input py-2 text-xs"
                      >
                        {product.paperSizes.map((o, i) => (
                          <option key={i} value={i}>
                            {o.label}
                            {Number(o.extraPrice) > 0
                              ? ` (+${formatRupiah(o.extraPrice)}/lbr)`
                              : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {product.paperTypes?.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Jenis Kertas
                      </label>
                      <select
                        value={paperTypeIdx}
                        onChange={(e) => setPaperTypeIdx(Number(e.target.value))}
                        className="form-input py-2 text-xs"
                      >
                        {product.paperTypes.map((o, i) => (
                          <option key={i} value={i}>
                            {o.label}
                            {Number(o.extraPrice) > 0
                              ? ` (+${formatRupiah(o.extraPrice)}/lbr)`
                              : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {product.printModes?.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Mode Cetak
                      </label>
                      <select
                        value={printModeIdx}
                        onChange={(e) => setPrintModeIdx(Number(e.target.value))}
                        className="form-input py-2 text-xs"
                      >
                        {product.printModes.map((o, i) => (
                          <option key={i} value={i}>
                            {o.label} ({formatRupiah(o.pricePerSheet)}/lbr)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {product.bindingOptions?.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Finishing / Jilid
                      </label>
                      <select
                        value={bindingIdx}
                        onChange={(e) => setBindingIdx(Number(e.target.value))}
                        className="form-input py-2 text-xs"
                      >
                        {product.bindingOptions.map((o, i) => (
                          <option key={i} value={i}>
                            {o.label}
                            {Number(o.extraPrice) > 0
                              ? ` (+${formatRupiah(o.extraPrice)}/rangkap)`
                              : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Jumlah Halaman / Lembar
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={docPages}
                      onChange={(e) => setDocPages(e.target.value)}
                      className="form-input py-2 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Jumlah Rangkap / Copy
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={docCopies}
                      onChange={(e) => setDocCopies(e.target.value)}
                      className="form-input py-2 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── KONFIGURATOR KHUSUS: JASA DESIGN ─────────────────────── */}
            {product.productType === 'design' && product.packages?.length > 0 && (
              <div className="surface-card p-4 sm:p-5 space-y-3">
                <p className="text-sm font-bold text-ink">Pilih Paket Design</p>
                <div className="space-y-2">
                  {product.packages.map((pkg, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDesignPkgIdx(i)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                        designPkgIdx === i
                          ? 'border-pine-600 bg-pine-50/70'
                          : 'border-line bg-paper/50 hover:border-pine-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-xs sm:text-sm text-ink">
                          {pkg.name}
                        </span>
                        <span className="font-mono font-semibold text-xs sm:text-sm text-copper-600 shrink-0">
                          {formatRupiah(pkg.price)}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted mt-1">
                        {pkg.revisions} • Estimasi {pkg.turnaround}
                      </p>
                      {pkg.deliverables && (
                        <p className="text-[11px] text-ink/80 mt-0.5">
                          Output: {pkg.deliverables}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── PILIH DESIGN / TEMPLATE (untuk Lanyard, Banner, dll) ─── */}
            {requiresDesign && (
              <div
                id="design-selector"
                className={`surface-card p-4 sm:p-5 space-y-3.5 ${
                  designWarning ? 'border-copper-500 ring-2 ring-copper-500/20' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-ink">
                    <Palette size={16} className="text-pine-600" />
                    <span>2. Pilih Design yang Digunakan</span>
                  </div>
                  {categoryObj && relatedDesigns.length > 0 && (
                    <Link
                      to={`/kategori/${categoryObj.slug}?tab=design`}
                      className="text-[11px] font-semibold text-pine-600 hover:underline shrink-0"
                    >
                      Buka Katalog Design →
                    </Link>
                  )}
                </div>

                {designWarning && (
                  <div className="p-2.5 rounded-xl bg-copper-50 border border-copper-200 text-copper-700 text-xs flex items-center gap-2">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>
                      Pilih salah satu template design di bawah, atau ganti ke <strong>Design Sendiri</strong> / <strong>Request Custom</strong>.
                    </span>
                  </div>
                )}

                {/* 3 Opsi Cara Design */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDesignChoice('template')
                      setDesignWarning(false)
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-colors ${
                      designChoice === 'template'
                        ? 'border-pine-600 bg-pine-50 text-pine-800'
                        : 'border-line bg-paper/50 text-ink hover:border-pine-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      <Palette size={13} />
                      <span>Template Katalog</span>
                    </div>
                    <p className="text-[10px] text-muted mt-0.5">
                      Pilih dari contoh design tersedia
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDesignChoice('own')
                      setDesignWarning(false)
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-colors ${
                      designChoice === 'own'
                        ? 'border-pine-600 bg-pine-50 text-pine-800'
                        : 'border-line bg-paper/50 text-ink hover:border-pine-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      <FileCheck2 size={13} />
                      <span>Design Sendiri</span>
                    </div>
                    <p className="text-[10px] text-muted mt-0.5">
                      Sudah punya file siap cetak
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDesignChoice('custom')
                      setDesignWarning(false)
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-colors ${
                      designChoice === 'custom'
                        ? 'border-pine-600 bg-pine-50 text-pine-800'
                        : 'border-line bg-paper/50 text-ink hover:border-pine-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      <Sparkles size={13} />
                      <span>Design Custom</span>
                    </div>
                    <p className="text-[10px] text-muted mt-0.5">
                      Belum ada di katalog / minta dibuatkan
                    </p>
                  </button>
                </div>

                {/* Detail sesuai pilihan */}
                {designChoice === 'template' && (
                  <div className="space-y-3 pt-1">
                    {selectedDesign ? (
                      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-pine-50/70 border border-pine-300">
                        <div className="w-12 aspect-[3/4] rounded-lg overflow-hidden bg-sand shrink-0 border border-line">
                          <img
                            src={selectedDesign.image}
                            alt={selectedDesign.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-ink text-white">
                            {selectedDesign.code}
                          </span>
                          <p className="text-xs font-bold text-ink mt-1 truncate">
                            {selectedDesign.title}
                          </p>
                          <p className="text-[11px] text-pine-700">
                            Design ini akan otomatis dikirim ke WhatsApp admin.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedDesign(null)}
                          className="text-[11px] font-medium text-muted hover:text-ink px-2 py-1"
                        >
                          Ganti
                        </button>
                      </div>
                    ) : relatedDesigns.length > 0 ? (
                      <div>
                        <p className="text-[11px] text-muted mb-2">
                          Klik salah satu template design di bawah ini untuk memilih:
                        </p>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {relatedDesigns.map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => handleSelectDesignTemplate(d)}
                              className="group text-left rounded-xl border border-line hover:border-pine-500 bg-paper/50 overflow-hidden transition-all"
                            >
                              <div className="aspect-[3/4] relative bg-sand overflow-hidden">
                                <img
                                  src={d.image}
                                  alt={d.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                  loading="lazy"
                                />
                                <span className="absolute top-1.5 left-1.5 font-mono text-[9px] px-1.5 py-0.5 rounded bg-ink/85 text-white">
                                  {d.code}
                                </span>
                              </div>
                              <div className="p-1.5">
                                <p className="text-[10px] font-semibold text-ink line-clamp-1">
                                  {d.title}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-muted bg-paper p-3 rounded-xl border border-line">
                        Belum ada template design untuk kategori ini. Silakan pilih{' '}
                        <strong>Design Sendiri</strong> atau <strong>Design Custom</strong>.
                      </p>
                    )}
                  </div>
                )}

                {designChoice === 'own' && (
                  <div className="bg-paper rounded-xl p-3 border border-line space-y-2">
                    <p className="text-xs text-ink font-medium">
                      File design bisa dikirim langsung ke WhatsApp admin setelah klik tombol pesan (format PDF, CDR, AI, PSD, atau PNG/JPG 300 DPI).
                    </p>
                    <input
                      type="text"
                      placeholder="Keterangan file (opsional, mis. sudah siap cetak ukuran 2x1 m)"
                      value={ownDesignNote}
                      onChange={(e) => setOwnDesignNote(e.target.value)}
                      className="form-input py-2 text-xs"
                    />
                  </div>
                )}

                {designChoice === 'custom' && (
                  <div className="bg-paper rounded-xl p-3 border border-line space-y-2">
                    <label className="block text-xs font-medium text-ink">
                      Ceritakan konsep design yang diinginkan (belum ada di katalog):
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Contoh: warna dasar hijau tua, ada logo perusahaan + nama & jabatan karyawan, gaya minimalis..."
                      value={customDesignBrief}
                      onChange={(e) => setCustomDesignBrief(e.target.value)}
                      className="form-input py-2 text-xs resize-none"
                    />
                  </div>
                )}
              </div>
            )}

            {/* ── Catatan Tambahan ─────────────────────────────────────── */}
            <div className="surface-card p-4">
              <label className="block text-xs font-semibold text-ink mb-1">
                Catatan Tambahan untuk Admin (Opsional)
              </label>
              <textarea
                rows={2}
                placeholder="Contoh: butuh selesai hari Jumat, kirim ke alamat..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="form-input py-2 text-xs resize-none"
              />
            </div>

            {/* ── Box Estimasi Harga & CTA WhatsApp ────────────────────── */}
            <div className="bg-pine-600 text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[11px] text-pine-100 block">
                  {calculation.total > 0 ? 'Estimasi Total Harga' : 'Informasi Harga'}
                </span>
                <span className="font-mono text-xl sm:text-2xl font-medium">
                  {calculation.total > 0
                    ? formatRupiah(calculation.total)
                    : product.price || 'Tanya Admin'}
                </span>
                {calculation.unitText && (
                  <span className="block text-[11px] text-pine-100 mt-0.5">
                    {calculation.unitText}
                  </span>
                )}
                {designSummary && (
                  <span className="block text-[11px] text-white/90 mt-1 truncate">
                    Design: <strong>{designSummary.name}</strong>
                  </span>
                )}
              </div>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOrderClick}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-pine-700 hover:bg-sand font-bold text-sm rounded-xl transition-colors shrink-0"
              >
                <MessageCircle size={17} />
                <span>Pesan via WhatsApp</span>
              </a>
            </div>

            {/* ── Spesifikasi Lengkap ──────────────────────────────────── */}
            {product.specifications &&
              Object.keys(product.specifications).length > 0 && (
                <div className="surface-card p-4 sm:p-5">
                  <h2 className="font-bold text-sm text-ink mb-3">
                    Spesifikasi Produk
                  </h2>
                  <dl className="divide-y divide-line/70 text-xs">
                    {Object.entries(product.specifications).map(([key, val]) => (
                      <div
                        key={key}
                        className="py-2 flex justify-between gap-4"
                      >
                        <dt className="text-muted shrink-0">{key}</dt>
                        <dd className="text-ink font-medium text-right">{val}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
          </div>
        </div>

        {/* ── Katalog Design Terkait dari Kategori yang Sama ───────────── */}
        {relatedDesigns.length > 0 && (
          <section className="mt-12 pt-8 border-t border-line">
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-ink flex items-center gap-2">
                  <Palette size={17} className="text-pine-600" />
                  <span>Referensi Katalog Design — {product.category}</span>
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Klik gambar untuk memperbesar atau tekan <strong>Pakai Template Ini</strong> untuk memasangnya di pesanan Anda.
                </p>
              </div>
              {categoryObj && (
                <Link
                  to={`/kategori/${categoryObj.slug}?tab=design`}
                  className="text-xs font-semibold text-pine-600 hover:underline shrink-0"
                >
                  Lihat semua →
                </Link>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {relatedDesigns.slice(0, 4).map((d) => (
                <DesignCard
                  key={d.id}
                  design={d}
                  isSelected={designChoice === 'template' && selectedDesign?.id === d.id}
                  onPreview={setLightboxDesign}
                  onSelectDesign={handleSelectDesignTemplate}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky WA bar khusus HP */}
      <div className="md:hidden fixed bottom-14 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-line px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[10px] text-muted block truncate">
            {designSummary ? designSummary.name : 'Estimasi'}
          </span>
          <span className="font-mono font-semibold text-sm text-ink truncate block">
            {calculation.total > 0
              ? formatRupiah(calculation.total)
              : product.price || 'Tanya Admin'}
          </span>
        </div>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleOrderClick}
          className="btn-whatsapp text-xs py-2.5 px-4 shrink-0"
        >
          <MessageCircle size={15} />
          <span>Pesan via WA</span>
        </a>
      </div>

      {lightboxProduct && (
        <Lightbox
          product={lightboxProduct}
          onClose={() => setLightboxProduct(null)}
        />
      )}

      {lightboxDesign && (
        <Lightbox
          design={lightboxDesign}
          onClose={() => setLightboxDesign(null)}
        />
      )}
    </div>
  )
}

export default ProductDetail
