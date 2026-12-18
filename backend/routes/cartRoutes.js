const express = require("express");
const router = express.Router();

const cartController = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

router.post("/add", protect, cartController.addToCart);

router.get("/", protect, cartController.getCart);

router.put("/update", protect, cartController.updateCart);

// REMOVE PRODUCT FROM CART
router.delete("/remove/:productId", protect, cartController.removeFromCart);
console.log("CART ROUTES LOADED");

module.exports = router;