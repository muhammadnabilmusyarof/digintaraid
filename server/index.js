/**
 * Server Entry Point — DigintaraID Backend
 * Mendukung Local Express server & Vercel Serverless export
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const productRoutes = require("./routes/products");
const categoryRoutes = require("./routes/categories");
const designRoutes = require("./routes/designs");
const uploadRoutes = require("./routes/upload");
const authRoutes = require("./routes/auth");
const { isSupabaseEnabled } = require("./utils/supabaseClient");

const app = express();
const PORT = process.env.PORT || 5000;

// CORS: izinkan origin dari env (mendukung multiple origin dipisah koma) atau fallback dev
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files untuk fallback upload lokal
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/designs", designRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/auth", authRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "DigintaraID API is running",
    database: isSupabaseEnabled ? "Supabase" : "JSON",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route tidak ditemukan" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);
  res.status(500).json({ error: "Internal server error" });
});

// Jalankan HTTP server hanya jika dijalankan langsung (bukan di Vercel Serverless)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`✅ Server berjalan di http://localhost:${PORT}`);
    console.log(`🗄️ Database: ${isSupabaseEnabled ? "Supabase Postgres" : "JSON lokal"}`);
    console.log(`🔌 API: http://localhost:${PORT}/api`);
  });
}

module.exports = app;
