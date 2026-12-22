/**
 * Category Routes — CRUD Kategori Produk (Supabase Postgres + JSON fallback)
 */

const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const auth = require("../middleware/auth");
const { readJSON, writeJSON, slugify } = require("../utils/jsonStore");
const { supabase, isSupabaseEnabled } = require("../utils/supabaseClient");

const ALLOWED_TYPES = ["lanyard", "banner", "document", "design", "general"];

const fromDbRow = (row) => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  description: row.description || "",
  image: row.image || "",
  productType: row.product_type || "general",
  sortOrder: row.sort_order ?? 1,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const enrichCategories = (categories, products, designs) => {
  return [...categories]
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
    .map((cat) => {
      const nameLower = (cat.name || "").toLowerCase();
      const slugLower = (cat.slug || "").toLowerCase();
      const productCount = products.filter(
        (p) =>
          (p.category || "").toLowerCase() === nameLower ||
          slugify(p.category) === slugLower
      ).length;
      const designCount = designs.filter(
        (d) =>
          (d.category || "").toLowerCase() === nameLower ||
          slugify(d.category) === slugLower
      ).length;
      return {
        ...cat,
        productCount,
        designCount,
        count: productCount,
      };
    });
};

const fetchAllSourceData = async () => {
  if (isSupabaseEnabled) {
    const [catRes, prodRes, dsgRes] = await Promise.all([
      supabase.from("categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("products").select("id, category"),
      supabase.from("designs").select("id, category"),
    ]);
    if (catRes.error) throw catRes.error;
    if (prodRes.error) throw prodRes.error;
    if (dsgRes.error) throw dsgRes.error;
    return {
      categories: (catRes.data || []).map(fromDbRow),
      products: prodRes.data || [],
      designs: dsgRes.data || [],
    };
  }
  return {
    categories: readJSON("categories.json", []),
    products: readJSON("products.json", []),
    designs: readJSON("designs.json", []),
  };
};

// GET /api/categories
router.get("/", async (req, res) => {
  try {
    const { categories, products, designs } = await fetchAllSourceData();
    const enriched = enrichCategories(categories, products, designs);

    if (req.query.includeAll === "true") {
      return res.json({
        data: [
          {
            id: "all",
            name: "Semua",
            slug: "semua",
            description: "Semua kategori produk",
            productCount: products.length,
            designCount: designs.length,
            count: products.length,
          },
          ...enriched,
        ],
      });
    }

    res.json({ data: enriched });
  } catch (error) {
    console.error("GET /api/categories error:", error.message);
    res.status(500).json({ error: "Gagal mengambil data kategori" });
  }
});

// GET /api/categories/:slugOrId
router.get("/:slugOrId", async (req, res) => {
  try {
    const { categories, products, designs } = await fetchAllSourceData();
    const key = req.params.slugOrId.toLowerCase();

    const found = categories.find(
      (c) =>
        c.id.toLowerCase() === key ||
        (c.slug || "").toLowerCase() === key ||
        (c.name || "").toLowerCase() === key
    );

    if (!found) {
      return res.status(404).json({ error: "Kategori tidak ditemukan" });
    }

    const [enriched] = enrichCategories([found], products, designs);
    res.json({ data: enriched });
  } catch (error) {
    console.error("GET /api/categories/:id error:", error.message);
    res.status(500).json({ error: "Gagal mengambil detail kategori" });
  }
});

// POST /api/categories (Admin only)
router.post("/", auth, async (req, res) => {
  try {
    const { name, slug, description, image, productType, sortOrder } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Nama kategori wajib diisi" });
    }

    const finalSlug = slugify(slug || name);
    const { categories } = await fetchAllSourceData();

    const exists = categories.some(
      (c) =>
        c.slug.toLowerCase() === finalSlug ||
        c.name.toLowerCase() === name.trim().toLowerCase()
    );
    if (exists) {
      return res
        .status(409)
        .json({ error: "Kategori dengan nama/slug tersebut sudah ada" });
    }

    const safeType = ALLOWED_TYPES.includes(productType) ? productType : "general";
    const newCategory = {
      id: `cat-${uuidv4().slice(0, 8)}`,
      name: name.trim(),
      slug: finalSlug,
      description: (description || "").trim(),
      image: (image || "").trim(),
      productType: safeType,
      sortOrder: Number.isFinite(Number(sortOrder))
        ? Number(sortOrder)
        : categories.length + 1,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("categories")
        .insert({
          id: newCategory.id,
          name: newCategory.name,
          slug: newCategory.slug,
          description: newCategory.description,
          image: newCategory.image,
          product_type: newCategory.productType,
          sort_order: newCategory.sortOrder,
          created_at: newCategory.createdAt,
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json({
        message: "Kategori berhasil ditambahkan",
        data: { ...fromDbRow(data), productCount: 0, designCount: 0, count: 0 },
      });
    }

    categories.push(newCategory);
    writeJSON("categories.json", categories);

    res.status(201).json({
      message: "Kategori berhasil ditambahkan",
      data: { ...newCategory, productCount: 0, designCount: 0, count: 0 },
    });
  } catch (error) {
    console.error("POST /api/categories error:", error.message);
    res.status(500).json({ error: "Gagal menambahkan kategori" });
  }
});

// PUT /api/categories/:id (Admin only)
router.put("/:id", auth, async (req, res) => {
  try {
    const { categories } = await fetchAllSourceData();
    const index = categories.findIndex((c) => c.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: "Kategori tidak ditemukan" });
    }

    const oldCategory = categories[index];
    const nextName =
      req.body.name !== undefined ? req.body.name.trim() : oldCategory.name;

    if (!nextName) {
      return res.status(400).json({ error: "Nama kategori tidak boleh kosong" });
    }

    const nextSlug =
      req.body.slug !== undefined && req.body.slug.trim()
        ? slugify(req.body.slug)
        : req.body.name !== undefined
        ? slugify(nextName)
        : oldCategory.slug;

    const duplicate = categories.some(
      (c, i) =>
        i !== index &&
        (c.slug.toLowerCase() === nextSlug ||
          c.name.toLowerCase() === nextName.toLowerCase())
    );
    if (duplicate) {
      return res
        .status(409)
        .json({ error: "Nama atau slug kategori sudah digunakan" });
    }

    const nextType = ALLOWED_TYPES.includes(req.body.productType)
      ? req.body.productType
      : oldCategory.productType || "general";

    const updated = {
      ...oldCategory,
      name: nextName,
      slug: nextSlug,
      description:
        req.body.description !== undefined
          ? req.body.description.trim()
          : oldCategory.description,
      image:
        req.body.image !== undefined
          ? req.body.image.trim()
          : oldCategory.image,
      productType: nextType,
      sortOrder:
        req.body.sortOrder !== undefined && Number.isFinite(Number(req.body.sortOrder))
          ? Number(req.body.sortOrder)
          : oldCategory.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("categories")
        .update({
          name: updated.name,
          slug: updated.slug,
          description: updated.description,
          image: updated.image,
          product_type: updated.productType,
          sort_order: updated.sortOrder,
          updated_at: updated.updatedAt,
        })
        .eq("id", req.params.id)
        .select()
        .single();
      if (error) throw error;

      if (oldCategory.name !== nextName) {
        await Promise.all([
          supabase
            .from("products")
            .update({ category: nextName })
            .eq("category", oldCategory.name),
          supabase
            .from("designs")
            .update({ category: nextName })
            .eq("category", oldCategory.name),
        ]);
      }

      return res.json({
        message: "Kategori berhasil diperbarui",
        data: fromDbRow(data),
      });
    }

    categories[index] = updated;
    writeJSON("categories.json", categories);

    if (oldCategory.name !== nextName) {
      const oldLower = oldCategory.name.toLowerCase();
      const products = readJSON("products.json", []);
      let prodChanged = false;
      const syncedProducts = products.map((p) => {
        if ((p.category || "").toLowerCase() === oldLower) {
          prodChanged = true;
          return { ...p, category: nextName };
        }
        return p;
      });
      if (prodChanged) writeJSON("products.json", syncedProducts);

      const designs = readJSON("designs.json", []);
      let dsgChanged = false;
      const syncedDesigns = designs.map((d) => {
        if ((d.category || "").toLowerCase() === oldLower) {
          dsgChanged = true;
          return { ...d, category: nextName };
        }
        return d;
      });
      if (dsgChanged) writeJSON("designs.json", syncedDesigns);
    }

    res.json({
      message: "Kategori berhasil diperbarui",
      data: updated,
    });
  } catch (error) {
    console.error("PUT /api/categories/:id error:", error.message);
    res.status(500).json({ error: "Gagal memperbarui kategori" });
  }
});

// DELETE /api/categories/:id (Admin only)
router.delete("/:id", auth, async (req, res) => {
  try {
    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("categories")
        .delete()
        .eq("id", req.params.id)
        .select()
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        return res.status(404).json({ error: "Kategori tidak ditemukan" });
      }
      return res.json({
        message: "Kategori berhasil dihapus",
        data: fromDbRow(data),
      });
    }

    const categories = readJSON("categories.json", []);
    const index = categories.findIndex((c) => c.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: "Kategori tidak ditemukan" });
    }

    const deleted = categories[index];
    writeJSON(
      "categories.json",
      categories.filter((c) => c.id !== req.params.id)
    );

    res.json({
      message: "Kategori berhasil dihapus",
      data: deleted,
    });
  } catch (error) {
    console.error("DELETE /api/categories/:id error:", error.message);
    res.status(500).json({ error: "Gagal menghapus kategori" });
  }
});

module.exports = router;
