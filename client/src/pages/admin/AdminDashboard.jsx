import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ExternalLink,
  Printer,
  LogOut,
  FolderTree,
  Package,
  Palette,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Upload,
} from 'lucide-react'
import {
  getProducts,
  getCategories,
  getDesigns,
  createProduct,
  updateProduct,
  deleteProduct,
  createCategory,
  updateCategory,
  deleteCategory,
  createDesign,
  updateDesign,
  deleteDesign,
  verifyAdminToken,
} from '../../api/products'
import { PRODUCT_TYPE_LABELS } from '../../utils/format'
import AdminLogin from './AdminLogin'
import ProductFormModal from './ProductFormModal'
import CategoryFormModal from './CategoryFormModal'
import DesignFormModal from './DesignFormModal'
import DesignBulkModal from './DesignBulkModal'
import DeleteConfirmModal from './DeleteConfirmModal'

/**
 * AdminDashboard — Laptop & Tablet friendly
 * 3 Tab Utama:
 * 1. Produk         (CRUD produk + konfigurasi khusus Banner/Lanyard/Dokumen/Design)
 * 2. Kategori       (CRUD kategori yang tampil langsung di halaman utama)
 * 3. Katalog Design (CRUD referensi design di masing-masing kategori)
 */
export default function AdminDashboard() {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token') || '')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [verifying, setVerifying] = useState(true)

  const [activeTab, setActiveTab] = useState('products') // 'products' | 'categories' | 'designs'

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [designs, setDesigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Semua')

  // Modals
  const [productModal, setProductModal] = useState({ open: false, data: null })
  const [categoryModal, setCategoryModal] = useState({ open: false, data: null })
  const [designModal, setDesignModal] = useState({ open: false, data: null })
  const [bulkDesignOpen, setBulkDesignOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null) // { kind, item }

  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  // Auth check
  useEffect(() => {
    const check = async () => {
      const saved = localStorage.getItem('admin_token')
      if (!saved) {
        setIsAuthenticated(false)
        setVerifying(false)
        return
      }
      try {
        await verifyAdminToken(saved)
        setToken(saved)
        setIsAuthenticated(true)
      } catch {
        localStorage.removeItem('admin_token')
        setIsAuthenticated(false)
      } finally {
        setVerifying(false)
      }
    }
    check()
  }, [])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [prodRes, catRes, dsgRes] = await Promise.all([
        getProducts({ limit: 200 }),
        getCategories(),
        getDesigns(),
      ])
      setProducts(prodRes.data?.data || [])
      setCategories(catRes.data?.data || [])
      setDesigns(dsgRes.data?.data || [])
    } catch {
      showToast('Gagal memuat data dari server.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) loadAll()
  }, [isAuthenticated])

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    setToken('')
    setIsAuthenticated(false)
  }

  // ── Save Handlers ──────────────────────────────────────────────────────────
  const handleSaveProduct = async (payload) => {
    setSaving(true)
    try {
      if (productModal.data) {
        await updateProduct(productModal.data.id, payload, token)
        showToast(`Produk "${payload.name}" diperbarui.`)
      } else {
        await createProduct(payload, token)
        showToast(`Produk "${payload.name}" ditambahkan.`)
      }
      setProductModal({ open: false, data: null })
      await loadAll()
    } catch (err) {
      showToast(err.response?.data?.error || 'Gagal menyimpan produk.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveCategory = async (payload) => {
    setSaving(true)
    try {
      if (categoryModal.data) {
        await updateCategory(categoryModal.data.id, payload, token)
        showToast(`Kategori "${payload.name}" diperbarui.`)
      } else {
        await createCategory(payload, token)
        showToast(`Kategori "${payload.name}" ditambahkan.`)
      }
      setCategoryModal({ open: false, data: null })
      await loadAll()
    } catch (err) {
      showToast(err.response?.data?.error || 'Gagal menyimpan kategori.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveDesign = async (payload) => {
    setSaving(true)
    try {
      if (designModal.data) {
        await updateDesign(designModal.data.id, payload, token)
        showToast(`Design "${payload.title}" diperbarui.`)
      } else {
        await createDesign(payload, token)
        showToast(`Design "${payload.title}" ditambahkan.`)
      }
      setDesignModal({ open: false, data: null })
      await loadAll()
    } catch (err) {
      showToast(err.response?.data?.error || 'Gagal menyimpan design.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    try {
      const { kind, item } = deleteTarget
      if (kind === 'product') {
        await deleteProduct(item.id, token)
        showToast(`Produk "${item.name}" dihapus.`)
      } else if (kind === 'category') {
        await deleteCategory(item.id, token)
        showToast(`Kategori "${item.name}" dihapus.`)
      } else if (kind === 'design') {
        await deleteDesign(item.id, token)
        showToast(`Design "${item.title}" dihapus.`)
      }
      setDeleteTarget(null)
      await loadAll()
    } catch (err) {
      showToast(err.response?.data?.error || 'Gagal menghapus data.', 'error')
    } finally {
      setSaving(false)
    }
  }

  // Filtered Lists
  const filteredProducts = products.filter((p) => {
    const matchCat =
      selectedCategory === 'Semua' ||
      (p.category || '').toLowerCase() === selectedCategory.toLowerCase()
    const q = searchQuery.toLowerCase()
    const matchSearch =
      !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    return matchCat && matchSearch
  })

  const filteredDesigns = designs.filter((d) => {
    const matchCat =
      selectedCategory === 'Semua' ||
      (d.category || '').toLowerCase() === selectedCategory.toLowerCase()
    const q = searchQuery.toLowerCase()
    const matchSearch =
      !q ||
      (d.title || '').toLowerCase().includes(q) ||
      (d.code || '').toLowerCase().includes(q) ||
      (d.category || '').toLowerCase().includes(q)
    return matchCat && matchSearch
  })

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper text-sm text-muted">
        Memverifikasi sesi admin...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />
  }

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-pine-600 rounded-lg flex items-center justify-center">
                <Printer size={16} className="text-white" />
              </div>
              <span className="font-bold text-base text-ink">
                Digintara<span className="text-copper-500">ID</span>
              </span>
            </Link>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sand text-ink">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline text-xs py-1.5 px-3"
            >
              <ExternalLink size={13} />
              <span className="hidden sm:inline">Lihat Katalog</span>
            </Link>
            <button
              onClick={loadAll}
              disabled={loading}
              className="p-2 rounded-lg border border-line bg-white hover:bg-sand/70 text-muted hover:text-ink"
              title="Muat ulang"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-copper-200 text-copper-600 hover:bg-copper-50 text-xs font-semibold"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-fade-in">
          <div
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white shadow-lg ${
              toast.type === 'error' ? 'bg-copper-600' : 'bg-pine-600'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full flex-1">
        {/* Ringkasan & Aksi Utama */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-ink">
              Pengaturan Katalog
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-0.5">
              Kelola kategori di halaman utama, detail produk (ukuran/bahan/paket), serta katalog design.
            </p>
          </div>

          {activeTab === 'products' && (
            <button
              onClick={() => setProductModal({ open: true, data: null })}
              className="btn-primary text-xs sm:text-sm self-start sm:self-auto"
            >
              <Plus size={16} />
              <span>Tambah Produk</span>
            </button>
          )}
          {activeTab === 'categories' && (
            <button
              onClick={() => setCategoryModal({ open: true, data: null })}
              className="btn-primary text-xs sm:text-sm self-start sm:self-auto"
            >
              <Plus size={16} />
              <span>Tambah Kategori</span>
            </button>
          )}
          {activeTab === 'designs' && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => setBulkDesignOpen(true)}
                className="btn-outline text-xs sm:text-sm"
              >
                <Upload size={15} />
                <span>Upload Massal</span>
              </button>
              <button
                onClick={() => setDesignModal({ open: true, data: null })}
                className="btn-primary text-xs sm:text-sm"
              >
                <Plus size={16} />
                <span>Tambah Design</span>
              </button>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 border-b border-line mb-6 overflow-x-auto scrollbar-hide">
          {[
            { id: 'products', label: 'Daftar Produk', icon: Package, count: products.length },
            { id: 'categories', label: 'Kategori', icon: FolderTree, count: categories.length },
            { id: 'designs', label: 'Katalog Design', icon: Palette, count: designs.length },
          ].map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id)
                  setSearchQuery('')
                  setSelectedCategory('Semua')
                }}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors -mb-px ${
                  active
                    ? 'border-pine-600 text-pine-700'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-sand text-ink">
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Toolbar Filter untuk Produk & Design */}
        {(activeTab === 'products' || activeTab === 'designs') && (
          <div className="surface-card p-3.5 mb-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
              />
              <input
                type="text"
                placeholder={
                  activeTab === 'products'
                    ? 'Cari nama produk...'
                    : 'Cari kode atau judul design...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input pl-9 py-2 text-xs"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="form-input py-2 text-xs sm:w-56"
            >
              <option value="Semua">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* ── TAB 1: PRODUK ──────────────────────────────────────────── */}
        {activeTab === 'products' && (
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-paper border-b border-line text-[11px] uppercase tracking-wider text-muted font-semibold">
                    <th className="py-3 px-4 w-16 text-center">Foto</th>
                    <th className="py-3 px-4">Nama Produk</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4">Tipe</th>
                    <th className="py-3 px-4">Harga Label</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-muted">
                        Belum ada produk yang cocok.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-paper/60 transition-colors">
                        <td className="py-2.5 px-4">
                          <div className="w-11 aspect-[3/4] rounded-md overflow-hidden bg-sand mx-auto border border-line">
                            <img src={p.image} alt="" className="w-full h-full object-cover" />
                          </div>
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-ink">{p.name}</div>
                          <div className="font-mono text-[10px] text-muted">{p.id}</div>
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded bg-sand text-ink font-medium">
                            {p.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap text-muted">
                          {PRODUCT_TYPE_LABELS[p.productType] || 'Produk Umum'}
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap font-mono text-copper-600 font-medium">
                          {p.price || '-'}
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              to={`/katalog/${p.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-muted hover:text-pine-700 hover:bg-sand/70"
                              title="Lihat di web"
                            >
                              <ExternalLink size={14} />
                            </Link>
                            <button
                              onClick={() => setProductModal({ open: true, data: p })}
                              className="p-1.5 rounded-lg text-ink hover:text-pine-700 hover:bg-sand/70"
                              title="Edit produk"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => setDeleteTarget({ kind: 'product', item: p })}
                              className="p-1.5 rounded-lg text-muted hover:text-copper-600 hover:bg-copper-50"
                              title="Hapus produk"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── TAB 2: KATEGORI ────────────────────────────────────────── */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="surface-card p-4 flex gap-3.5 items-start justify-between"
              >
                <div className="w-16 aspect-[3/4] rounded-lg overflow-hidden bg-sand border border-line shrink-0">
                  {cat.image ? (
                    <img src={cat.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-pine-700">
                      {cat.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-ink">{cat.name}</h3>
                      <p className="font-mono text-[10px] text-muted">
                        /kategori/{cat.slug}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-pine-50 text-pine-700 shrink-0">
                      #{cat.sortOrder ?? 1}
                    </span>
                  </div>

                  <p className="text-xs text-muted mt-1.5 line-clamp-2">
                    {cat.description || 'Tanpa deskripsi.'}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-2 text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-sand text-ink">
                      Tipe: {PRODUCT_TYPE_LABELS[cat.productType] || 'Umum'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-paper border border-line text-muted">
                      {cat.productCount ?? 0} produk
                    </span>
                    <span className="px-2 py-0.5 rounded bg-paper border border-line text-muted">
                      {cat.designCount ?? 0} design
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-line/70">
                    <Link
                      to={`/kategori/${cat.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline text-[11px] py-1 px-2.5"
                    >
                      <ExternalLink size={12} /> Buka
                    </Link>
                    <button
                      onClick={() => setCategoryModal({ open: true, data: cat })}
                      className="btn-outline text-[11px] py-1 px-2.5"
                    >
                      <Edit size={12} /> Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget({ kind: 'category', item: cat })}
                      className="p-1.5 rounded-lg text-muted hover:text-copper-600 hover:bg-copper-50 ml-auto"
                      title="Hapus kategori"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── TAB 3: KATALOG DESIGN ──────────────────────────────────── */}
        {activeTab === 'designs' && (
          <div>
            {filteredDesigns.length === 0 ? (
              <div className="surface-card p-10 text-center text-xs text-muted">
                Belum ada item katalog design yang cocok.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {filteredDesigns.map((d) => (
                  <div
                    key={d.id}
                    className="surface-card overflow-hidden flex flex-col justify-between"
                  >
                    <div className="aspect-[3/4] relative bg-sand overflow-hidden">
                      <img src={d.image} alt="" className="w-full h-full object-cover" />
                      <span className="absolute top-2 left-2 font-mono text-[10px] px-1.5 py-0.5 rounded bg-ink/85 text-white">
                        {d.code}
                      </span>
                    </div>
                    <div className="p-3 space-y-2">
                      <div>
                        <p className="text-[10px] font-medium text-pine-700">{d.category}</p>
                        <h4 className="font-semibold text-xs text-ink line-clamp-1">
                          {d.title}
                        </h4>
                      </div>
                      <div className="flex items-center justify-end gap-1 pt-2 border-t border-line/70">
                        <button
                          onClick={() => setDesignModal({ open: true, data: d })}
                          className="p-1.5 rounded-lg text-ink hover:text-pine-700 hover:bg-sand/70"
                          title="Edit design"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget({ kind: 'design', item: d })}
                          className="p-1.5 rounded-lg text-muted hover:text-copper-600 hover:bg-copper-50"
                          title="Hapus design"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      {productModal.open && (
        <ProductFormModal
          product={productModal.data}
          categories={categories}
          onClose={() => setProductModal({ open: false, data: null })}
          onSubmit={handleSaveProduct}
          loading={saving}
        />
      )}

      {categoryModal.open && (
        <CategoryFormModal
          category={categoryModal.data}
          onClose={() => setCategoryModal({ open: false, data: null })}
          onSubmit={handleSaveCategory}
          loading={saving}
        />
      )}

      {designModal.open && (
        <DesignFormModal
          design={designModal.data}
          categories={categories}
          defaultCategory={selectedCategory !== 'Semua' ? selectedCategory : ''}
          onClose={() => setDesignModal({ open: false, data: null })}
          onSubmit={handleSaveDesign}
          loading={saving}
        />
      )}

      {bulkDesignOpen && (
        <DesignBulkModal
          categories={categories}
          defaultCategory={selectedCategory !== 'Semua' ? selectedCategory : ''}
          token={token}
          onClose={() => setBulkDesignOpen(false)}
          onComplete={(count) => {
            showToast(`${count} design berhasil diupload massal.`)
            loadAll()
          }}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          title={
            deleteTarget.kind === 'category'
              ? 'Hapus Kategori?'
              : deleteTarget.kind === 'design'
              ? 'Hapus Item Design?'
              : 'Hapus Produk?'
          }
          itemName={
            deleteTarget.kind === 'design'
              ? deleteTarget.item.title
              : deleteTarget.item.name
          }
          itemMeta={
            deleteTarget.kind === 'category'
              ? `${deleteTarget.item.productCount ?? 0} produk • ${deleteTarget.item.designCount ?? 0} design`
              : deleteTarget.kind === 'design'
              ? `${deleteTarget.item.code} • ${deleteTarget.item.category}`
              : `Kategori: ${deleteTarget.item.category}`
          }
          image={deleteTarget.item.image}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          loading={saving}
        />
      )}
    </div>
  )
}
