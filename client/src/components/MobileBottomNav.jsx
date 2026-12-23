import { NavLink, useLocation } from 'react-router-dom'
import { LayoutGrid, Package, Palette, MessageCircle } from 'lucide-react'
import { buildWaLink, isAdminPath } from '../utils/format'

/**
 * MobileBottomNav — Navigasi bawah ringkas untuk pengguna HP
 */
export default function MobileBottomNav() {
  const location = useLocation()

  if (isAdminPath(location.pathname)) {
    return null
  }

  const waLink = buildWaLink(
    'Halo DigintaraID, saya ingin konsultasi pesanan cetak / design.'
  )

  const navItems = [
    { to: '/', label: 'Kategori', icon: LayoutGrid, end: true },
    { to: '/katalog', label: 'Produk', icon: Package, end: false },
    { to: '/design', label: 'Design', icon: Palette, end: false },
  ]

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-line"
    >
      <div className="grid grid-cols-4 items-center h-15 py-1.5 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 transition-colors ${
                  isActive ? 'text-pine-600 font-semibold' : 'text-muted'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={19} strokeWidth={isActive ? 2.4 : 1.9} />
                  <span className="text-[10px] mt-0.5">{item.label}</span>
                </>
              )}
            </NavLink>
          )
        })}

        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-1 text-wa-500 font-semibold"
        >
          <MessageCircle size={19} strokeWidth={2.2} />
          <span className="text-[10px] mt-0.5">Chat WA</span>
        </a>
      </div>
    </nav>
  )
}
