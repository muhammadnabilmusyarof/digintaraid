/**
 * Auth Routes — 1 Digintara Backend
 * Endpoint untuk login admin dan verifikasi token
 */

const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth");

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { password, token } = req.body;
  const adminSecret = process.env.ADMIN_TOKEN || "digintara-admin-secret-2024";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  // Izinkan login dengan password admin ATAU token langsung
  if (
    (password && (password === adminPassword || password === adminSecret)) ||
    (token && token === adminSecret)
  ) {
    return res.json({
      success: true,
      token: adminSecret,
      message: "Login admin berhasil",
    });
  }

  return res.status(401).json({
    success: false,
    error: "Password atau token admin salah",
  });
});

// GET /api/auth/verify — Cek keabsahan token yang tersimpan di browser
router.get("/verify", authMiddleware, (req, res) => {
  res.json({
    valid: true,
    message: "Token valid",
    role: "admin",
  });
});

module.exports = router;

