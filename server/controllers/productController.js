/**
 * Product Controller
 * Mendukung Supabase Postgres (jika configured) dengan fallback ke JSON lokal
 */

const { v4: uuidv4 } = require("uuid");
const { readJSON, writeJSON, slugify } = require("../utils/jsonStore");
const { supabase, isSupabaseEnabled } = require("../utils/supabaseClient");

const ALLOWED_TYPES = ["lanyard", "banner", "document", "design", "general"];

const CONFIG_KEYS = [
  "dimensionOptions",
  "customDimension",
  "materialOptions",
  "finishingOptions",
  "packageItems",
  "lanyardOptions",
  "idCardOptions",
  "frameOptions",
  "tierPrices",
  "paperSizes",
  "paperTypes",
  "printModes",
  "bindingOptions",
  "packages",
];

// Map row Postgres -> object API
const fromDbRow = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    productType: row.product_type || "general",
    description: row.description || "",
    price: row.price || "",
    basePrice: Number(row.base_price) || 0,
    image: row.image || "",
    images: Array.isArray(row.images) ? row.images : [],
    specifications: row.specifications || {},
    featured: Boolean(row.featured),
    needsDesign: Boolean(row.needs_design),
    ...(row.config || {}),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

// Map request body -> row Postgres
const toDbRow = (fields, existing = null) => {
  const existingConfig = existing
    ? CONFIG_KEYS.reduce((acc, k) => {
        if (existing[k] !== undefined) acc[k] = existing[k];
        return acc;
      }, {})
    : {};

  const nextConfig = { ...existingConfig };
  CONFIG_KEYS.forEach((k) => {
    if (fields[k] !== undefined) nextConfig[k] = fields[k];
  });

  const row = {};
  if (fields.name !== undefined) row.name = fields.name;
  if (fields.category !== undefined) row.category = fields.category;
  if (fields.productType !== undefined) row.product_type = fields.productType;
  if (fields.description !== undefined) row.description = fields.description;
  if (fields.price !== undefined) row.price = fields.price;
  if (fields.basePrice !== undefined) row.base_price = Number(fields.basePrice) || 0;
  if (fields.image !== undefined) row.image = fields.image;
  if (fields.images !== undefined) row.images = fields.images;
  if (fields.specifications !== undefined) row.specifications = fields.specifications;
  if (fields.featured !== undefined) row.featured = Boolean(fields.featured);
  if (fields.needsDesign !== undefined) row.needs_design = Boolean(fields.needsDesign);
  row.config = nextConfig;
  return row;
};

const pickProductFields = (body = {}) => {
  const allowedKeys = [
    "name",
    "category",
    "productType",
    "description",
    "price",
    "basePrice",
    "image",
    "images",
    "specifications",
    "featured",
    "needsDesign",
    ...CONFIG_KEYS,
  ];

  const picked = {};
  allowedKeys.forEach((key) => {
    if (body[key] !== undefined) {
      picked[key] = body[key];
    }
  });

  if (picked.productType && !ALLOWED_TYPES.includes(picked.productType)) {
    picked.productType = "general";
  }

  return picked;
};

// GET /api/products
const getAllProducts = async (req, res) => {
  try {
    let products = [];

    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      products = (data || []).map(fromDbRow);
    } else {
      products = readJSON("products.json", []);
    }

    const { category, search, featured, page = 1, limit = 100 } = req.query;

    if (category && category !== "Semua") {
      const target = category.toLowerCase();
      const targetSlug = slugify(category);
      products = products.filter(
        (p) =>
          (p.category || "").toLowerCase() === target ||
          slugify(p.category) === targetSlug
      );
    }

    if (search) {
      const q = search.toLowerCase();
      products = products.filter(
        (p) =>
          (p.name || "").toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q)
      );
    }

    if (featured === "true") {
      products = products.filter((p) => p.featured === true);
    }

    const total = products.length;
    const parsedPage = parseInt(page, 10) || 1;
    const parsedLimit = parseInt(limit, 10) || 100;
    const startIndex = (parsedPage - 1) * parsedLimit;
    const paginated = products.slice(startIndex, startIndex + parsedLimit);

    res.json({
      data: paginated,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        totalPages: Math.ceil(total / parsedLimit),
      },
    });
  } catch (error) {
    console.error("getAllProducts error:", error.message);
    res.status(500).json({ error: "Gagal mengambil data produk" });
  }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    let product = null;
    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", req.params.id)
        .maybeSingle();
      if (error) throw error;
      product = fromDbRow(data);
    } else {
      const products = readJSON("products.json", []);
      product = products.find((p) => p.id === req.params.id);
    }

    if (!product) {
      return res.status(404).json({ error: "Produk tidak ditemukan" });
    }

    res.json({ data: product });
  } catch (error) {
    console.error("getProductById error:", error.message);
    res.status(500).json({ error: "Gagal mengambil data produk" });
  }
};

// POST /api/products (Admin only)
const createProduct = async (req, res) => {
  try {
    const fields = pickProductFields(req.body);

    if (!fields.name || !fields.category || !fields.description) {
      return res.status(400).json({
        error: "Field name, category, dan description wajib diisi",
      });
    }

    const image = fields.image || "";
    const newProduct = {
      id: `prod-${uuidv4().slice(0, 8)}`,
      ...fields,
      productType: fields.productType || "general",
      price: fields.price || "",
      basePrice: Number(fields.basePrice) || 0,
      image,
      images:
        Array.isArray(fields.images) && fields.images.length > 0
          ? fields.images
          : image
          ? [image]
          : [],
      specifications: fields.specifications || {},
      featured: fields.featured === true || fields.featured === "true",
      needsDesign:
        fields.needsDesign !== undefined
          ? fields.needsDesign === true || fields.needsDesign === "true"
          : fields.productType === "lanyard" || fields.productType === "banner",
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseEnabled) {
      const row = {
        id: newProduct.id,
        ...toDbRow(newProduct),
        created_at: newProduct.createdAt,
      };
      const { data, error } = await supabase
        .from("products")
        .insert(row)
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json({
        message: "Produk berhasil ditambahkan",
        data: fromDbRow(data),
      });
    }

    const products = readJSON("products.json", []);
    products.push(newProduct);
    writeJSON("products.json", products);

    res.status(201).json({
      message: "Produk berhasil ditambahkan",
      data: newProduct,
    });
  } catch (error) {
    console.error("createProduct error:", error.message);
    res.status(500).json({ error: "Gagal menambahkan produk" });
  }
};

// PUT /api/products/:id (Admin only)
const updateProduct = async (req, res) => {
  try {
    const fields = pickProductFields(req.body);
    if (fields.featured !== undefined) {
      fields.featured = fields.featured === true || fields.featured === "true";
    }
    if (fields.needsDesign !== undefined) {
      fields.needsDesign =
        fields.needsDesign === true || fields.needsDesign === "true";
    }

    if (isSupabaseEnabled) {
      const { data: existingRow, error: findErr } = await supabase
        .from("products")
        .select("*")
        .eq("id", req.params.id)
        .maybeSingle();
      if (findErr) throw findErr;
      if (!existingRow) {
        return res.status(404).json({ error: "Produk tidak ditemukan" });
      }

      const existingObj = fromDbRow(existingRow);
      const updateRow = {
        ...toDbRow(fields, existingObj),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("products")
        .update(updateRow)
        .eq("id", req.params.id)
        .select()
        .single();
      if (error) throw error;

      return res.json({
        message: "Produk berhasil diupdate",
        data: fromDbRow(data),
      });
    }

    const products = readJSON("products.json", []);
    const index = products.findIndex((p) => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: "Produk tidak ditemukan" });
    }

    products[index] = {
      ...products[index],
      ...fields,
      id: products[index].id,
      updatedAt: new Date().toISOString(),
    };

    writeJSON("products.json", products);

    res.json({
      message: "Produk berhasil diupdate",
      data: products[index],
    });
  } catch (error) {
    console.error("updateProduct error:", error.message);
    res.status(500).json({ error: "Gagal mengupdate produk" });
  }
};

// DELETE /api/products/:id (Admin only)
const deleteProduct = async (req, res) => {
  try {
    if (isSupabaseEnabled) {
      const { data, error } = await supabase
        .from("products")
        .delete()
        .eq("id", req.params.id)
        .select()
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        return res.status(404).json({ error: "Produk tidak ditemukan" });
      }
      return res.json({
        message: "Produk berhasil dihapus",
        data: fromDbRow(data),
      });
    }

    const products = readJSON("products.json", []);
    const index = products.findIndex((p) => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: "Produk tidak ditemukan" });
    }

    const deleted = products[index];
    writeJSON(
      "products.json",
      products.filter((p) => p.id !== req.params.id)
    );

    res.json({
      message: "Produk berhasil dihapus",
      data: deleted,
    });
  } catch (error) {
    console.error("deleteProduct error:", error.message);
    res.status(500).json({ error: "Gagal menghapus produk" });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
