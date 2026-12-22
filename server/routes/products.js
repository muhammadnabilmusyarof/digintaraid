/**
 * Product Routes
 * Endpoint untuk produk: GET (public) | POST, PUT, DELETE (admin)
 */

const express = require("express");
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const auth = require("../middleware/auth");

// Public routes (tidak perlu auth)
router.get("/", getAllProducts);
router.get("/:id", getProductById);

// Admin routes (perlu auth token)
router.post("/", auth, createProduct);
router.put("/:id", auth, updateProduct);
router.delete("/:id", auth, deleteProduct);

module.exports = router;
