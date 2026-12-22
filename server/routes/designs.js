/**
 * Design Catalog Routes — CRUD Katalog Design (Supabase Postgres + JSON fallback)
 */

const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const auth = require("../middleware/auth");
const { readJSON, writeJSON, slugify } = require("../utils/jsonStore");
const { supabase, isSupabaseEnabled } = require("../utils/supabaseClient");

const fromDbRow = (row) => ({
  id: row.id,
  code: row.code,
  title: row.title,
  category: row.category,
  image: row.image,
  description: row.description || "",
  tags: Array.isArray(row.tags) ? row.tags : [],
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const generateCode = (category, designs) => {
  const prefix = (category || "DSG")
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "X");
  const samePrefix = designs.filter((d) =>
    (d.code || "").toUpperCase().startsWith(prefix + "-")
  ).length;
  return `${prefix}-${String(samePrefix + 1).padStart(2, "0")}`;
};

const fetchDesigns = async () => {
  if (isSupabaseEnabled) {
    const { data, error } = await supabase
      .from("designs")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(fromDbRow);
  }
  return readJSON("designs.json", []);
};

// GET /api/designs
router.get("/", async (req, res) => {
  try {
    let designs = await fetchDesigns();
    const { category, search } = req.query;

    if (category && category !== "Semua") {
      const target = category.toLowerCase();
      const targetSlug = slugify(category);
      designs = designs.filter(
        (d) =>
          (d.category || "").toLowerCase() === target ||
          slugify(d.category) === targetSlug
      );
    }

    if (search) {
      const q = search.toLowerCase();
      designs = designs.filter(
        (d) =>
          (d.title || "").toLowerCase().includes(q) ||
          (d.code || "").toLowerCase().includes(q) ||
          (d.description || "").toLowerCase().includes(q) ||
          (d.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    designs.sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    res.json({ data: designs });
  } catch (error) {
    console.error("GET /api/designs error:", error.message);
    res.status(500).json({ error: "Gagal mengambil data katalog design" });
  }
});

// GET /api/designs/:id
router.get("/:id", async (req, res) => {
  try {
    let found = null;
    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("designs")
        .select("*")
        .eq("id", req.params.id)
        .maybeSingle();
      if (error) throw error;
      found = data ? fromDbRow(data) : null;
    } else {
      const designs = readJSON("designs.json", []);
      found = designs.find((d) => d.id === req.params.id);
    }

    if (!found) {
      return res.status(404).json({ error: "Design tidak ditemukan" });
    }
    res.json({ data: found });
  } catch (error) {
    console.error("GET /api/designs/:id error:", error.message);
    res.status(500).json({ error: "Gagal mengambil detail design" });
  }
});

// POST /api/designs (Admin only)
router.post("/", auth, async (req, res) => {
  try {
    const designs = await fetchDesigns();
    const { title, code, category, image, description, tags } = req.body;

    if (!title || !category || !image) {
      return res.status(400).json({
        error: "Judul design, kategori, dan gambar wajib diisi",
      });
    }

    const parsedTags = Array.isArray(tags)
      ? tags.map((t) => t.trim()).filter(Boolean)
      : typeof tags === "string"
      ? tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const newDesign = {
      id: `dsg-${uuidv4().slice(0, 8)}`,
      code: (code && code.trim()) || generateCode(category, designs),
      title: title.trim(),
      category: category.trim(),
      image: image.trim(),
      description: (description || "").trim(),
      tags: parsedTags,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("designs")
        .insert({
          id: newDesign.id,
          code: newDesign.code,
          title: newDesign.title,
          category: newDesign.category,
          image: newDesign.image,
          description: newDesign.description,
          tags: newDesign.tags,
          created_at: newDesign.createdAt,
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json({
        message: "Design berhasil ditambahkan ke katalog",
        data: fromDbRow(data),
      });
    }

    designs.push(newDesign);
    writeJSON("designs.json", designs);

    res.status(201).json({
      message: "Design berhasil ditambahkan ke katalog",
      data: newDesign,
    });
  } catch (error) {
    console.error("POST /api/designs error:", error.message);
    res.status(500).json({ error: "Gagal menambahkan design" });
  }
});

// PUT /api/designs/:id (Admin only)
router.put("/:id", auth, async (req, res) => {
  try {
    let existing = null;
    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("designs")
        .select("*")
        .eq("id", req.params.id)
        .maybeSingle();
      if (error) throw error;
      existing = data ? fromDbRow(data) : null;
    } else {
      const designs = readJSON("designs.json", []);
      existing = designs.find((d) => d.id === req.params.id);
    }

    if (!existing) {
      return res.status(404).json({ error: "Design tidak ditemukan" });
    }

    let parsedTags = existing.tags || [];
    if (req.body.tags !== undefined) {
      parsedTags = Array.isArray(req.body.tags)
        ? req.body.tags.map((t) => t.trim()).filter(Boolean)
        : typeof req.body.tags === "string"
        ? req.body.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];
    }

    const updated = {
      ...existing,
      title: req.body.title !== undefined ? req.body.title.trim() : existing.title,
      code: req.body.code !== undefined ? req.body.code.trim() : existing.code,
      category:
        req.body.category !== undefined
          ? req.body.category.trim()
          : existing.category,
      image: req.body.image !== undefined ? req.body.image.trim() : existing.image,
      description:
        req.body.description !== undefined
          ? req.body.description.trim()
          : existing.description,
      tags: parsedTags,
      updatedAt: new Date().toISOString(),
    };

    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("designs")
        .update({
          title: updated.title,
          code: updated.code,
          category: updated.category,
          image: updated.image,
          description: updated.description,
          tags: updated.tags,
          updated_at: updated.updatedAt,
        })
        .eq("id", req.params.id)
        .select()
        .single();
      if (error) throw error;
      return res.json({
        message: "Design berhasil diperbarui",
        data: fromDbRow(data),
      });
    }

    const designs = readJSON("designs.json", []);
    const index = designs.findIndex((d) => d.id === req.params.id);
    designs[index] = updated;
    writeJSON("designs.json", designs);

    res.json({
      message: "Design berhasil diperbarui",
      data: updated,
    });
  } catch (error) {
    console.error("PUT /api/designs/:id error:", error.message);
    res.status(500).json({ error: "Gagal memperbarui design" });
  }
});

// DELETE /api/designs/:id (Admin only)
router.delete("/:id", auth, async (req, res) => {
  try {
    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("designs")
        .delete()
        .eq("id", req.params.id)
        .select()
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        return res.status(404).json({ error: "Design tidak ditemukan" });
      }
      return res.json({
        message: "Design berhasil dihapus",
        data: fromDbRow(data),
      });
    }

    const designs = readJSON("designs.json", []);
    const index = designs.findIndex((d) => d.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: "Design tidak ditemukan" });
    }

    const deleted = designs[index];
    writeJSON(
      "designs.json",
      designs.filter((d) => d.id !== req.params.id)
    );

    res.json({
      message: "Design berhasil dihapus",
      data: deleted,
    });
  } catch (error) {
    console.error("DELETE /api/designs/:id error:", error.message);
    res.status(500).json({ error: "Gagal menghapus design" });
  }
});

module.exports = router;
