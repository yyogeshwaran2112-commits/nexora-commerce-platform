import API from "../api/axios";

// Place a new customer order
export const placeOrder = async (orderData) => {
    const response = await API.post(
        "/orders/place",
        orderData
    );

    return response.data;
};

// Get logged-in customer's orders
export const getMyOrders = async () => {
    const response = await API.get("/orders/my-orders");

    return response.data;
};

// Get all orders (Admin)
export const getAllOrders = async () => {
    const response = await API.get("/orders");

    return response.data;
};

// Update order status (Admin)
export const updateOrderStatus = async (orderId, orderStatus) => {
    const response = await API.put(
        `/orders/${orderId}/status`,
        { orderStatus }
    );

    return response.data;
};