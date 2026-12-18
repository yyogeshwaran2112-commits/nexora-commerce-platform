const express = require("express");

const router = express.Router();

const {
    addProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// GET ALL PRODUCTS - Public
router.get("/", getProducts);

// GET SINGLE PRODUCT - Public
router.get("/:id", getProductById);

// ADD PRODUCT - Admin Only
router.post("/", protect, adminOnly, addProduct);

// UPDATE PRODUCT - Admin Only
router.put("/:id", protect, adminOnly, updateProduct);

// DELETE PRODUCT - Admin Only
router.delete("/:id", protect, adminOnly, deleteProduct);

module.exports = router;