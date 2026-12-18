import { useEffect, useState } from "react";
import { getMyOrders } from "../services/orderService";

function Orders({ onBack }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await getMyOrders();
                setOrders(response.orders || []);
            } catch (err) {
                console.error("Order history error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load your orders."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    return (
        <section className="cart-page orders-page">

            <h1>My Orders</h1>

            <p className="cart-subtitle">
                Track your purchases and order history.
            </p>

            <button
                className="continue-btn"
                onClick={onBack}
            >
                ← Back to Shopping
            </button>

            {loading ? (
                <p>Loading your orders...</p>
            ) : error ? (
                <p className="checkout-error">{error}</p>
            ) : orders.length === 0 ? (
                <div className="empty-cart">
                    <h2>No orders yet</h2>
                    <p>Your purchases will appear here.</p>
                </div>
            ) : (
                <div className="orders-list">

                    {orders.map((order) => (
                        <div className="order-card" key={order._id}>

                            <div className="order-header">
                                <div>
                                    <h3>
                                        Order #{order._id.slice(-8)}
                                    </h3>

                                    <p>
                                        {new Date(
                                            order.createdAt
                                        ).toLocaleDateString("en-IN")}
                                    </p>
                                </div>

                                <span className="order-status">
                                    {order.orderStatus}
                                </span>
                            </div>

                            <div className="order-products">

                                {order.items.map((item, index) => (
                                    <div
                                        className="order-product"
                                        key={index}
                                    >
                                        <span>
                                            {item.name} × {item.quantity}
                                        </span>

                                        <strong>
                                            ₹{(
                                                item.price * item.quantity
                                            ).toLocaleString("en-IN")}
                                        </strong>
                                    </div>
                                ))}

                            </div>

                            <div className="order-footer">
                                <span>
                                    Payment: {order.paymentMethod}
                                </span>

                                <span>
                                    Payment Status: {order.paymentStatus}
                                </span>

                                <strong>
                                    Total: ₹{Number(
                                        order.totalPrice
                                    ).toLocaleString("en-IN")}
                                </strong>
                            </div>

                        </div>
                    ))}

                </div>
            )}

        </section>
    );
}

export default Orders;