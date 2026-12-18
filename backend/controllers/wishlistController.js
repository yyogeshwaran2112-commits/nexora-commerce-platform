const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

// 1. ADD PRODUCT TO WISHLIST
const addToWishlist = async (req, res) => {
    try {
        const { productId } = req.body;

        if (!productId) {
            return res.status(400).json({
                message: "Product ID is required"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        let wishlist = await Wishlist.findOne({
            user: req.user._id
        });

        if (!wishlist) {
            wishlist = new Wishlist({
                user: req.user._id,
                products: []
            });
        }

        if (wishlist.products.some(
            id => id.toString() === productId
        )) {
            return res.status(400).json({
                message: "Product already exists in wishlist"
            });
        }

        wishlist.products.push(productId);

        await wishlist.save();

        res.status(200).json({
            message: "Product added to wishlist successfully",
            wishlist
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to add product to wishlist",
            error: error.message
        });
    }
};


// 2. GET CUSTOMER WISHLIST
const getWishlist = async (req, res) => {
    try {
        const wishlist = await Wishlist.findOne({
            user: req.user._id
        }).populate("products");

        if (!wishlist) {
            return res.status(200).json({
                message: "Wishlist is empty",
                products: []
            });
        }

        res.status(200).json({
            message: "Wishlist fetched successfully",
            wishlist
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch wishlist",
            error: error.message
        });
    }
};


// 3. REMOVE PRODUCT FROM WISHLIST
const removeFromWishlist = async (req, res) => {
    try {
        const { productId } = req.params;

        const wishlist = await Wishlist.findOne({
            user: req.user._id
        });

        if (!wishlist) {
            return res.status(404).json({
                message: "Wishlist not found"
            });
        }

        const exists = wishlist.products.some(
            id => id.toString() === productId
        );

        if (!exists) {
            return res.status(404).json({
                message: "Product not found in wishlist"
            });
        }

        wishlist.products = wishlist.products.filter(
            id => id.toString() !== productId
        );

        await wishlist.save();

        res.status(200).json({
            message: "Product removed from wishlist successfully",
            wishlist
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to remove product from wishlist",
            error: error.message
        });
    }
};


// EXPORT FUNCTIONS
module.exports = {
    addToWishlist,
    getWishlist,
    removeFromWishlist
};