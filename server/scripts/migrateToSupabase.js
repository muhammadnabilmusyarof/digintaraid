/**
 * Script Migrasi Data JSON -> Supabase
 * Jalankan: node server/scripts/migrateToSupabase.js
 */

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const { supabase, isSupabaseEnabled, STORAGE_BUCKET } = require("../utils/supabaseClient");
const { readJSON } = require("../utils/jsonStore");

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

async function ensureBucket() {
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) throw new Error(`Gagal cek bucket: ${error.message}`);

  const exists = buckets.some((b) => b.name === STORAGE_BUCKET);
  if (!exists) {
    const { error: createErr } = await supabase.storage.createBucket(STORAGE_BUCKET, {
      public: true,
    });
    if (createErr) throw new Error(`Gagal buat bucket: ${createErr.message}`);
    console.log(`✅ Bucket "${STORAGE_BUCKET}" (public) berhasil dibuat`);
  } else {
    console.log(`ℹ️ Bucket "${STORAGE_BUCKET}" sudah ada`);
  }
}

async function migrate() {
  if (!isSupabaseEnabled) {
    console.error("❌ SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diisi di server/.env");
    process.exit(1);
  }

  await ensureBucket();

  // Cek apakah tabel sudah ada
  const { error: checkErr } = await supabase.from("categories").select("id").limit(1);
  if (checkErr) {
    console.error("\n⚠️ Tabel belum dibuat di Supabase:", checkErr.message);
    console.error("👉 Silakan jalankan isi file server/supabase/schema.sql di Supabase SQL Editor lalu jalankan script ini lagi.");
    process.exit(2);
  }

  // 1. Migrate Categories
  const categories = readJSON("categories.json", []);
  const catRows = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description || "",
    image: c.image || "",
    product_type: c.productType || "general",
    sort_order: c.sortOrder ?? 1,
    created_at: c.createdAt || new Date().toISOString(),
  }));

  if (catRows.length > 0) {
    const { error } = await supabase.from("categories").upsert(catRows, { onConflict: "id" });
    if (error) throw new Error(`Gagal migrasi categories: ${error.message}`);
    console.log(`✅ Migrated ${catRows.length} categories`);
  }

  // 2. Migrate Products
  const products = readJSON("products.json", []);
  const prodRows = products.map((p) => {
    const config = {};
    CONFIG_KEYS.forEach((k) => {
      if (p[k] !== undefined) config[k] = p[k];
    });
    return {
      id: p.id,
      name: p.name,
      category: p.category,
      product_type: p.productType || "general",
      description: p.description || "",
      price: p.price || "",
      base_price: Number(p.basePrice) || 0,
      image: p.image || "",
      images: p.images || [],
      specifications: p.specifications || {},
      featured: Boolean(p.featured),
      needs_design:
        p.needsDesign !== undefined
          ? Boolean(p.needsDesign)
          : p.productType === "lanyard" || p.productType === "banner",
      config,
      created_at: p.createdAt || new Date().toISOString(),
    };
  });

  if (prodRows.length > 0) {
    const { error } = await supabase.from("products").upsert(prodRows, { onConflict: "id" });
    if (error) throw new Error(`Gagal migrasi products: ${error.message}`);
    console.log(`✅ Migrated ${prodRows.length} products`);
  }

  // 3. Migrate Designs
  const designs = readJSON("designs.json", []);
  const dsgRows = designs.map((d) => ({
    id: d.id,
    code: d.code,
    title: d.title,
    category: d.category,
    image: d.image,
    description: d.description || "",
    tags: d.tags || [],
    created_at: d.createdAt || new Date().toISOString(),
  }));

  if (dsgRows.length > 0) {
    const { error } = await supabase.from("designs").upsert(dsgRows, { onConflict: "id" });
    if (error) throw new Error(`Gagal migrasi designs: ${error.message}`);
    console.log(`✅ Migrated ${dsgRows.length} designs`);
  }

  console.log("🎉 Semua data berhasil dimigrasikan ke Supabase!");
}

migrate().catch((err) => {
  console.error("❌ Error migrasi:", err.message);
  process.exit(1);
});
