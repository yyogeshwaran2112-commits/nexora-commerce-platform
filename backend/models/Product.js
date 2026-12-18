const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        category: {
            type: String,
            required: true
        },

        image: {
            type: String,
            default: ""
        },

        stock: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        },

        brand: {
            type: String,
            default: "Nexora"
        },

        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },

        isFeatured: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;