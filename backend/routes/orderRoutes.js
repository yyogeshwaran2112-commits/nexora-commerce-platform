const express = require("express");

const router = express.Router();

const orderController = require("../controllers/orderController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// CUSTOMER - PLACE ORDER
router.post("/place", protect, orderController.placeOrder);

// CUSTOMER - GET MY ORDERS
router.get("/my-orders", protect, orderController.getMyOrders);

// CUSTOMER - GET SINGLE ORDER
router.get("/:id", protect, orderController.getOrderById);

// ADMIN - GET ALL ORDERS
router.get("/", protect, adminOnly, orderController.getAllOrders);

// ADMIN - UPDATE ORDER STATUS
router.put("/:id/status", protect, adminOnly, orderController.updateOrderStatus);

module.exports = router;