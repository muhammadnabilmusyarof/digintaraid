/**
 * Middleware Autentikasi Admin
 * Validasi token sederhana dari header Authorization
 */

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  // Cek apakah header ada
  if (!authHeader) {
    return res.status(401).json({
      error: "Akses ditolak: Token tidak ditemukan",
    });
  }

  // Format: "Bearer <token>"
  const token = authHeader.split(" ")[1];

  if (!token || token !== process.env.ADMIN_TOKEN) {
    return res.status(403).json({
      error: "Akses ditolak: Token tidak valid",
    });
  }

  next();
};

module.exports = authMiddleware;
