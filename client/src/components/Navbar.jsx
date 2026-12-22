import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, Printer, Settings2, MessageCircle } from 'lucide-react'
import { buildWaLink } from '../utils/format'

/**
 * Navbar — Sederhana, bersih, sticky di atas (tanpa dark/light toggle)
 */
function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setIsOpen(false)
  }, [location])

  if (location.pathname.startsWith('/admin')) {
    return null
  }

  const navLinks = [
    { to: '/', label: 'Kategori', end: true },
    { to: '/katalog', label: 'Semua Produk', end: false },
    { to: '/tentang', label: 'Tentang', end: false },
    { to: '/kontak', label: 'Kontak', end: false },
  ]

  const waLink = buildWaLink(
    'Halo DigintaraID, saya ingin bertanya tentang layanan cetak & design.'
  )

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-line">
      <nav className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 text-ink hover:opacity-85 transition-opacity"
          >
            <div className="w-8 h-8 bg-pine-600 rounded-lg flex items-center justify-center">
              <Printer size={16} className="text-white" />
            </div>
            <span className="font-bold text-base sm:text-lg tracking-tight">
              Digintara<span className="text-copper-500">ID</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <ul className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-pine-50 text-pine-700'
                        : 'text-muted hover:text-ink hover:bg-sand/60'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link
              to="/admin"
              title="Kelola Admin"
              aria-label="Panel Admin"
              className="p-2 rounded-lg text-muted hover:text-pine-700 hover:bg-sand/70 transition-colors"
            >
              <Settings2 size={18} />
            </Link>

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 bg-wa-500 hover:bg-wa-600 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              <MessageCircle size={15} />
              <span>WhatsApp</span>
            </a>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg text-ink hover:bg-sand/70 transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {isOpen && (
          <div className="md:hidden py-3 border-t border-line animate-fade-in">
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      `block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-pine-50 text-pine-700 font-semibold'
                          : 'text-ink hover:bg-sand/60'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink
                  to="/admin"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium text-muted hover:text-ink hover:bg-sand/60"
                >
                  <Settings2 size={16} />
                  Panel Admin
                </NavLink>
              </li>
            </ul>
          </div>
        )}
      </nav>
    </header>
  )
}

export default Navbar
