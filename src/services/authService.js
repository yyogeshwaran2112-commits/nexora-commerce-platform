import API from "../api/axios";

// Register a new customer
export const registerUser = async (userData) => {
    const response = await API.post("/auth/register", userData);
    return response.data;
};

// Login existing customer
export const loginUser = async (credentials) => {
    const response = await API.post("/auth/login", credentials);

    // Save JWT token
    localStorage.setItem("nexoraToken", response.data.token);

    // Save user information
    localStorage.setItem(
        "nexoraUser",
        JSON.stringify(response.data.user)
    );

    return response.data;
};

// Logout user
export const logoutUser = () => {
    localStorage.removeItem("nexoraToken");
    localStorage.removeItem("nexoraUser");
};