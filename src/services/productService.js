import API from "../api/axios";

// Get all products
export const getProducts = async () => {
    const response = await API.get("/products");
    return response.data;
};

// Get product by ID
export const getProductById = async (id) => {
    const response = await API.get(`/products/${id}`);
    return response.data;
};

// Add new product (Admin)
export const addProduct = async (productData) => {
    const response = await API.post("/products", productData);
    return response.data;
};

// Update product (Admin)
export const updateProduct = async (id, productData) => {
    const response = await API.put(`/products/${id}`, productData);
    return response.data;
};

// Delete product (Admin)
export const deleteProduct = async (id) => {
    const response = await API.delete(`/products/${id}`);
    return response.data;
};