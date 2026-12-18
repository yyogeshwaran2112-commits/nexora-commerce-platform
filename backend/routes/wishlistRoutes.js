const express = require("express");

const router = express.Router();

const wishlistController = require("../controllers/wishlistController");

const { protect } = require("../middleware/authMiddleware");

// ADD PRODUCT TO WISHLIST
router.post("/add", protect, wishlistController.addToWishlist);

// GET CUSTOMER WISHLIST
router.get("/", protect, wishlistController.getWishlist);

// REMOVE PRODUCT FROM WISHLIST
router.delete(
    "/remove/:productId",
    protect,
    wishlistController.removeFromWishlist
);

module.exports = router;