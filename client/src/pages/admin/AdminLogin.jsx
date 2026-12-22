import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, ArrowLeft, AlertCircle, KeyRound, Printer } from 'lucide-react'
import { loginAdmin } from '../../api/products'

/**
 * AdminLogin — Halaman login sederhana & bersih (tanpa dark/light toggle)
 */
export default function AdminLogin({ onLoginSuccess }) {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!password) {
      setError('Silakan masukkan password admin')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await loginAdmin({ password })
      if (res.data?.token) {
        localStorage.setItem('admin_token', res.data.token)
        if (onLoginSuccess) {
          onLoginSuccess(res.data.token)
        } else {
          navigate('/admin')
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.error || 'Password atau token admin salah.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-paper">
      <div className="w-full max-w-sm">
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Katalog</span>
          </Link>
        </div>

        <div className="surface-card p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 bg-pine-600 rounded-xl flex items-center justify-center">
              <Printer size={19} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-ink leading-tight">
                Admin DigintaraID
              </h1>
              <p className="text-xs text-muted">
                Kelola kategori, produk & katalog design
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-copper-50 border border-copper-200 text-copper-700 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Password Admin
              </label>
              <div className="relative">
                <KeyRound
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="password"
                  placeholder="Masukkan password admin..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input pl-10"
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-muted mt-1.5">
                Password default:{' '}
                <code className="font-mono bg-sand px-1.5 py-0.5 rounded text-ink">
                  admin123
                </code>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 disabled:opacity-50"
            >
              <Lock size={15} />
              <span>{loading ? 'Memverifikasi...' : 'Masuk ke Admin'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
