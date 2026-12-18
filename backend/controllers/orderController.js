const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// 1. PLACE CUSTOMER ORDER
const placeOrder = async (req, res) => {
    try {
        const { shippingAddress, paymentMethod } = req.body;

        if (
            !shippingAddress ||
            !shippingAddress.fullName ||
            !shippingAddress.phone ||
            !shippingAddress.address ||
            !shippingAddress.city ||
            !shippingAddress.state ||
            !shippingAddress.pincode
        ) {
            return res.status(400).json({
                message: "Complete shipping address is required"
            });
        }

        if (paymentMethod && !["COD", "ONLINE"].includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method"
            });
        }

        const cart = await Cart.findOne({
            user: req.user._id
        });

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        const orderItems = [];
        let totalPrice = 0;

        for (const item of cart.items) {
            const product = await Product.findById(item.product);

            if (!product) {
                return res.status(404).json({
                    message: "A product in your cart no longer exists"
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    message: `Insufficient stock for ${product.name}`
                });
            }

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });

            totalPrice += product.price * item.quantity;
        }

        // Reduce product stock
        for (const item of cart.items) {
            const product = await Product.findOneAndUpdate(
                {
                    _id: item.product,
                    stock: { $gte: item.quantity }
                },
                {
                    $inc: { stock: -item.quantity }
                },
                {
                    new: true
                }
            );

            if (!product) {
                return res.status(400).json({
                    message: "Stock changed. Please review your cart."
                });
            }
        }

        // Create order
        const order = await Order.create({
            user: req.user._id,
            items: orderItems,
            totalPrice,
            shippingAddress,
            paymentMethod: paymentMethod || "COD",
            paymentStatus: "PENDING",
            orderStatus: "PLACED"
        });

        // Clear customer cart
        cart.items = [];
        await cart.save();

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to place order",
            error: error.message
        });
    }
};


// 2. GET CUSTOMER ORDER HISTORY
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: orders.length,
            orders
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch orders",
            error: error.message
        });
    }
};


// 3. GET SINGLE ORDER
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate("items.product");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            order
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch order",
            error: error.message
        });
    }
};


// 4. ADMIN - GET ALL ORDERS
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: orders.length,
            orders
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch all orders",
            error: error.message
        });
    }
};


// 5. ADMIN - UPDATE ORDER STATUS
// 5. ADMIN - UPDATE ORDER STATUS
const updateOrderStatus = async (req, res) => {
    const session = await Order.startSession();

    try {
        const { orderStatus } = req.body;

        const allowedStatuses = [
            "PROCESSING",
            "SHIPPED",
            "DELIVERED",
            "CANCELLED"
        ];

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        let updatedOrder;

        await session.withTransaction(async () => {

            const order = await Order.findById(req.params.id).session(session);

            if (!order) {
                throw new Error("ORDER_NOT_FOUND");
            }

            // Prevent duplicate cancellation
            if (order.orderStatus === "CANCELLED") {
                throw new Error("ORDER_ALREADY_CANCELLED");
            }

            // Restore stock when an order is cancelled
            if (orderStatus === "CANCELLED") {

                for (const item of order.items) {

                    await Product.findByIdAndUpdate(
                        item.product,
                        {
                            $inc: {
                                stock: item.quantity
                            }
                        },
                        { session }
                    );
                }
            }

            order.orderStatus = orderStatus;

            await order.save({ session });

            updatedOrder = order;
        });

        res.status(200).json({
            message: "Order status updated successfully",
            order: updatedOrder
        });

    } catch (error) {

        if (error.message === "ORDER_NOT_FOUND") {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (error.message === "ORDER_ALREADY_CANCELLED") {
            return res.status(400).json({
                message: "This order has already been cancelled"
            });
        }

        res.status(500).json({
            message: "Failed to update order status",
            error: error.message
        });

    } finally {
        await session.endSession();
    }
};


// EXPORT FUNCTIONS
module.exports = {
    placeOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus
};