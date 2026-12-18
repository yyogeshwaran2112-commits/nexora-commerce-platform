import { useEffect, useState } from "react";

import {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
} from "../services/productService";

import {
    getAllOrders,
    updateOrderStatus
} from "../services/orderService";

function AdminDashboard({ onBack, onProductsChanged }) {

    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        name: "",
        description: "",
        price: "",
        category: "Electronics",
        image: "",
        stock: "",
        brand: "",
        rating: 0
    };

    const [formData, setFormData] = useState(emptyForm);

    // LOAD DASHBOARD DATA
    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [productResponse, orderResponse] =
                await Promise.all([
                    getProducts(),
                    getAllOrders()
                ]);

            const productList = Array.isArray(productResponse)
                ? productResponse
                : productResponse.products || [];

            const orderList = Array.isArray(orderResponse)
                ? orderResponse
                : orderResponse.orders || [];

            setProducts(productList);
            setOrders(orderList);

        } catch (err) {
            console.error("Dashboard error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard information."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // FORM INPUT HANDLING
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // ADD OR UPDATE PRODUCT
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const productData = {
                ...formData,
                price: Number(formData.price),
                stock: Number(formData.stock),
                rating: Number(formData.rating)
            };

            if (editingId) {
                await updateProduct(editingId, productData);
                alert("Product updated successfully!");
            } else {
                await addProduct(productData);
                alert("Product added successfully!");
            }

            setFormData(emptyForm);
            setEditingId(null);
            setShowForm(false);

            await fetchDashboardData();

            if (onProductsChanged) {
                await onProductsChanged();
            }

        } catch (err) {
            console.error("Product save error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to save product."
            );
        }
    };

    // EDIT PRODUCT
    const handleEdit = (product) => {
        setEditingId(product._id);

        setFormData({
            name: product.name || "",
            description: product.description || "",
            price: product.price || "",
            category: product.category || "Electronics",
            image: product.image || "",
            stock: product.stock || 0,
            brand: product.brand || "",
            rating: product.rating || 0
        });

        setShowForm(true);
    };

    // DELETE PRODUCT
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        try {
            await deleteProduct(id);

            alert("Product deleted successfully!");

            await fetchDashboardData();

            if (onProductsChanged) {
                await onProductsChanged();
            }

        } catch (err) {
            console.error("Delete product error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to delete product."
            );
        }
    };

    // UPDATE ORDER STATUS
    const handleStatusChange = async (orderId, status) => {
        try {
            await updateOrderStatus(orderId, status);

            alert("Order status updated!");

            await fetchDashboardData();

        } catch (err) {
            console.error("Order update error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to update order status."
            );
        }
    };

    // DASHBOARD CALCULATIONS
    const totalProducts = products.length;

    const totalOrders = orders.length;

    const totalSales = orders
        .filter((order) => order.orderStatus !== "CANCELLED")
        .reduce(
            (total, order) => total + Number(order.totalPrice || 0),
            0
        );

    const lowStockProducts = products.filter(
        (product) => product.stock <= 5
    ).length;

    if (loading) {
        return (
            <div className="admin-dashboard">
                <h2>Loading Admin Dashboard...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-dashboard">
                <h2>Dashboard Error</h2>
                <p>{error}</p>

                <button onClick={fetchDashboardData}>
                    Try Again
                </button>

                <button onClick={onBack}>
                    Back to Store
                </button>
            </div>
        );
    }

    return (

        <section className="admin-dashboard">

            {/* HEADER */}

            <div className="admin-header">

                <div>
                    <p>ADMINISTRATION</p>
                    <h1>Nexora Dashboard</h1>
                    <span>Manage your commerce platform.</span>
                </div>

                <button onClick={onBack}>
                    ← Back to Store
                </button>

            </div>

            {/* STATISTICS */}

            <div className="admin-stats">

                <div className="admin-stat-card">
                    <span>Total Products</span>
                    <h2>{totalProducts}</h2>
                </div>

                <div className="admin-stat-card">
                    <span>Total Orders</span>
                    <h2>{totalOrders}</h2>
                </div>

                <div className="admin-stat-card">
                    <span>Order Value</span>
                    <h2>
                        ₹{totalSales.toLocaleString("en-IN")}
                    </h2>
                </div>

                <div className="admin-stat-card">
                    <span>Low Stock Products</span>
                    <h2>{lowStockProducts}</h2>
                </div>

            </div>

            {/* PRODUCT MANAGEMENT */}

            <div className="admin-section">

                <div className="admin-section-header">

                    <div>
                        <h2>Product Management</h2>
                        <p>Add, edit and remove store products.</p>
                    </div>

                    <button
                        onClick={() => {
                            setFormData(emptyForm);
                            setEditingId(null);
                            setShowForm(!showForm);
                        }}
                    >
                        + Add Product
                    </button>

                </div>

                {/* PRODUCT FORM */}

                {showForm && (

                    <form
                        className="admin-product-form"
                        onSubmit={handleSubmit}
                    >

                        <h3>
                            {editingId ? "Edit Product" : "Add New Product"}
                        </h3>

                        <input
                            name="name"
                            placeholder="Product Name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />

                        <textarea
                            name="description"
                            placeholder="Product Description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />

                        <input
                            name="brand"
                            placeholder="Brand"
                            value={formData.brand}
                            onChange={handleChange}
                        />

                        <input
                            name="price"
                            type="number"
                            placeholder="Price"
                            min="0"
                            value={formData.price}
                            onChange={handleChange}
                            required
                        />

                        <input
                            name="stock"
                            type="number"
                            placeholder="Available Stock"
                            min="0"
                            value={formData.stock}
                            onChange={handleChange}
                            required
                        />

                        <input
                            name="image"
                            placeholder="Product Image URL"
                            value={formData.image}
                            onChange={handleChange}
                        />

                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                        >
                            <option value="Electronics">Electronics</option>
                            <option value="Fashion">Fashion</option>
                            <option value="Accessories">Accessories</option>
                            <option value="Lifestyle">Lifestyle</option>
                        </select>

                        <button type="submit">
                            {editingId ? "Update Product" : "Save Product"}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setShowForm(false);
                                setEditingId(null);
                                setFormData(emptyForm);
                            }}
                        >
                            Cancel
                        </button>

                    </form>

                )}

                {/* PRODUCT TABLE */}

                <div className="admin-table-container">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {products.map((product) => (

                                <tr key={product._id}>

                                    <td>{product.name}</td>
                                    <td>{product.category}</td>

                                    <td>
                                        ₹{Number(product.price).toLocaleString("en-IN")}
                                    </td>

                                    <td>{product.stock}</td>

                                    <td>
                                        <button
                                            onClick={() => handleEdit(product)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => handleDelete(product._id)}
                                        >
                                            Delete
                                        </button>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* ORDER MANAGEMENT */}

            <div className="admin-section">

                <div className="admin-section-header">
                    <div>
                        <h2>Order Management</h2>
                        <p>View customer orders and manage delivery status.</p>
                    </div>
                </div>

                <div className="admin-table-container">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Total</th>
                                <th>Payment</th>
                                <th>Status</th>
                                <th>Update Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {orders.map((order) => (

                                <tr key={order._id}>

                                    <td>
                                        #{order._id.slice(-8)}
                                    </td>

                                    <td>
                                        {order.user?.name || "Customer"}
                                    </td>

                                    <td>
                                        ₹{Number(order.totalPrice).toLocaleString("en-IN")}
                                    </td>

                                    <td>
                                        {order.paymentMethod}
                                    </td>

                                    <td>
                                        {order.orderStatus}
                                    </td>

                                    <td>

                                        <select
                                            value={order.orderStatus}
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    order._id,
                                                    e.target.value
                                                )
                                            }
                                            disabled={
                                                order.orderStatus === "CANCELLED" ||
                                                order.orderStatus === "DELIVERED"
                                            }
                                        >
                                            <option value="PLACED">PLACED</option>
                                            <option value="PROCESSING">PROCESSING</option>
                                            <option value="SHIPPED">SHIPPED</option>
                                            <option value="DELIVERED">DELIVERED</option>
                                            <option value="CANCELLED">CANCELLED</option>
                                        </select>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                    {orders.length === 0 && (
                        <p>No customer orders available.</p>
                    )}

                </div>

            </div>

        </section>
    );
}

export default AdminDashboard;