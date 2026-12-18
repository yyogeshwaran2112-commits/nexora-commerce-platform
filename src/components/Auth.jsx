import { useState } from "react";
import { registerUser, loginUser } from "../services/authService";

function Auth({ onLogin, onClose }) {

    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setLoading(true);

        try {
            if (isLogin) {
                const response = await loginUser({
                    email: formData.email,
                    password: formData.password
                });

                onLogin(response.user);
            } else {
                await registerUser(formData);

                setMessage("Registration successful! Please log in.");

                setIsLogin(true);

                setFormData({
                    name: "",
                    email: formData.email,
                    password: ""
                });
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-overlay">

            <div className="auth-card">

                <button
                    className="auth-close"
                    onClick={onClose}
                >
                    ×
                </button>

                <h1>NEXORA<span>.</span></h1>

                <h2>
                    {isLogin ? "Welcome Back!" : "Create Your Account"}
                </h2>

                <p>
                    {isLogin
                        ? "Sign in to continue shopping."
                        : "Join Nexora and discover something new."}
                </p>

                <form onSubmit={handleSubmit}>

                    {!isLogin && (
                        <input
                            type="text"
                            name="name"
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    )}

                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <div className="password-field">

                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            minLength={6}
                            required
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>

                    </div>

                    {message && (
                        <div className="auth-message">
                            {message}
                        </div>
                    )}

                    <button
                        className="auth-submit"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : isLogin
                                ? "Login"
                                : "Create Account"}
                    </button>

                </form>

                <div className="auth-switch">

                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"}

                    <button
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setMessage("");
                        }}
                    >
                        {isLogin ? " Register" : " Login"}
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Auth;