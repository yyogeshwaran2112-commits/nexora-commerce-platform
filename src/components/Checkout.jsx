import { useState } from "react";
import { placeOrder } from "../services/orderService";

function Checkout({ cart, totalPrice, onSuccess, onCancel }) {

    const [formData, setFormData] = useState({
        fullName: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        try {
            setLoading(true);

            const orderData = {
                shippingAddress: formData,
                paymentMethod: "COD"
            };

            const response = await placeOrder(orderData);

            alert("Your order has been placed successfully!");

            onSuccess(response);

        } catch (error) {
            console.error("Checkout error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to place your order. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="checkout-page">

            <h1>Checkout</h1>

            <p>Complete your delivery information.</p>

            <div className="checkout-layout">

                <form
                    className="checkout-form"
                    onSubmit={handleSubmit}
                >

                    <h2>Delivery Information</h2>

                    <input
                        type="text"
                        name="fullName"
                        placeholder="Full Name"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="tel"
                        name="phone"
                        placeholder="Phone Number"
                        value={formData.phone}
                        onChange={handleChange}
                        pattern="[0-9]{10}"
                        maxLength="10"
                        required
                    />

                    <textarea
                        name="address"
                        placeholder="Full Address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="text"
                        name="city"
                        placeholder="City"
                        value={formData.city}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="text"
                        name="state"
                        placeholder="State"
                        value={formData.state}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="text"
                        name="pincode"
                        placeholder="PIN Code"
                        value={formData.pincode}
                        onChange={handleChange}
                        pattern="[0-9]{6}"
                        maxLength="6"
                        required
                    />

                    <h2>Payment Method</h2>

                    <div className="payment-option">
                        <input
                            type="radio"
                            checked
                            readOnly
                        />

                        <label>
                            Cash on Delivery (COD)
                        </label>
                    </div>

                    {error && (
                        <p className="checkout-error">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="checkout-btn"
                        disabled={loading || cart.length === 0}
                    >
                        {loading
                            ? "Placing Order..."
                            : "Place Order"}
                    </button>

                    <button
                        type="button"
                        className="continue-btn"
                        onClick={onCancel}
                    >
                        Back to Cart
                    </button>

                </form>

                <div className="cart-summary">

                    <h2>Order Summary</h2>

                    {cart.map((item) => (
                        <div
                            className="summary-row"
                            key={item.id}
                        >
                            <span>
                                {item.name} × {item.quantity}
                            </span>

                            <span>
                                ₹{(
                                    item.price * item.quantity
                                ).toLocaleString("en-IN")}
                            </span>
                        </div>
                    ))}

                    <hr />

                    <div className="summary-total">
                        <span>Total</span>

                        <strong>
                            ₹{totalPrice.toLocaleString("en-IN")}
                        </strong>
                    </div>

                </div>

            </div>

        </section>
    );
}

export default Checkout;