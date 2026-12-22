/**
 * Upload Route
 * Upload gambar ke Supabase Storage (jika configured) atau folder uploads lokal
 */

const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const auth = require("../middleware/auth");
const {
  supabase,
  isSupabaseEnabled,
  STORAGE_BUCKET,
} = require("../utils/supabaseClient");

const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Hanya file gambar (JPG, PNG, WebP) yang diizinkan"), false);
  }
};

// Gunakan memoryStorage agar bekerja di Vercel Serverless & Supabase Storage
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB
});

// POST /api/upload (Admin only)
router.post("/", auth, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "File gambar tidak ditemukan" });
    }

    const safeName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
    const uniqueName = `${Date.now()}-${safeName}`;

    if (isSupabaseEnabled) {
      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(uniqueName, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: publicData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(uniqueName);

      return res.json({
        message: "Gambar berhasil diupload ke Supabase Storage",
        filename: uniqueName,
        url: publicData.publicUrl,
      });
    }

    // Fallback lokal jika Supabase tidak aktif
    const uploadsDir = path.join(__dirname, "../uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    fs.writeFileSync(path.join(uploadsDir, uniqueName), req.file.buffer);

    const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${uniqueName}`;
    res.json({
      message: "Gambar berhasil diupload",
      filename: uniqueName,
      url: fileUrl,
    });
  } catch (error) {
    console.error("Upload error:", error.message);
    res.status(500).json({ error: `Gagal upload gambar: ${error.message}` });
  }
});

module.exports = router;
