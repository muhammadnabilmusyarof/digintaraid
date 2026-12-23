import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import MobileBottomNav from './components/MobileBottomNav'
import Home from './pages/Home'
import CategoryPage from './pages/CategoryPage'
import Catalog from './pages/Catalog'
import Designs from './pages/Designs'
import ProductDetail from './pages/ProductDetail'
import About from './pages/About'
import Contact from './pages/Contact'
import AdminDashboard from './pages/admin/AdminDashboard'
import { ADMIN_PATH } from './utils/format'

/**
 * App Component — Routing utama 1 Digintara
 * Publik: langsung ke Kategori Produk -> halaman kategori (Produk & Katalog Design) -> Detail Produk
 * Admin: kelola Kategori, Produk (per tipe), dan Katalog Design
 */
function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <main className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/kategori/:slug" element={<CategoryPage />} />
          <Route path="/katalog" element={<Catalog />} />
          <Route path="/design" element={<Designs />} />
          <Route path="/katalog/:id" element={<ProductDetail />} />
          <Route path="/tentang" element={<About />} />
          <Route path="/kontak" element={<Contact />} />
          <Route path={ADMIN_PATH} element={<AdminDashboard />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      <Footer />
      <MobileBottomNav />
      <WhatsAppButton />
    </BrowserRouter>
  )
}

export default App
