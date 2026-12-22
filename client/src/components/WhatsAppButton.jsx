import { useLocation } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { buildWaLink, isAdminPath } from '../utils/format'

/**
 * WhatsAppButton — Floating button sederhana (hanya tampil di desktop/tablet
 * karena di HP sudah ada tombol Chat WA di bottom navigation)
 */
function WhatsAppButton() {
  const location = useLocation()

  if (isAdminPath(location.pathname)) {
    return null
  }

  const waLink = buildWaLink(
    'Halo DigintaraID, saya ingin bertanya tentang produk di katalog.'
  )

  return (
    <a
      href={waLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp"
      className="hidden md:flex fixed bottom-6 right-6 z-40 items-center gap-2 px-4 py-3 bg-wa-500 hover:bg-wa-600 text-white text-sm font-semibold rounded-full shadow-lg shadow-pine-900/15 transition-all hover:-translate-y-0.5 active:scale-95"
    >
      <MessageCircle size={18} />
      <span>Chat WA</span>
    </a>
  )
}

export default WhatsAppButton
