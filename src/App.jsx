import { useState, useEffect } from 'react';
import './App.css';

import Auth from './components/Auth';
import Checkout from './components/Checkout';
import Orders from './components/Orders';
import AdminDashboard from './components/AdminDashboard';

import { logoutUser } from './services/authService';
import { getProducts } from './services/productService';

import {
  getCart,
  addToCart as addCartItem,
  updateCart as updateCartItem,
  removeFromCart as removeCartItem
} from './services/cartService';

import {
  getWishlist,
  addToWishlist,
  removeFromWishlist
} from './services/wishlistService';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600';

function App() {

  // AUTHENTICATION
  const [showAuth, setShowAuth] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('nexoraUser');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // PRODUCTS
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productError, setProductError] = useState('');

  // SEARCH AND FILTER
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  // CART AND WISHLIST
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  // PAGE NAVIGATION
  const [showCart, setShowCart] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  // LOADING STATES
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setProductError('');

      const response = await getProducts();

      const productList = Array.isArray(response)
        ? response
        : response.products || [];

      const formattedProducts = productList.map((product) => ({
        ...product,
        id: product._id || product.id
      }));

      setProducts(formattedProducts);

    } catch (error) {
      console.error('Product loading error:', error);

      setProductError(
        error.response?.data?.message ||
        'Unable to load products. Please check your backend.'
      );

    } finally {
      setLoading(false);
    }
  };

  // FETCH WISHLIST
  const fetchWishlist = async () => {
    try {
      setWishlistLoading(true);

      const response = await getWishlist();

      const wishlistProducts =
        response.wishlist?.products ||
        response.products ||
        [];

      const formattedWishlist = wishlistProducts.map((product) => ({
        ...product,
        id: product._id || product.id
      }));

      setWishlist(formattedWishlist);

    } catch (error) {
      console.error('Wishlist loading error:', error);
      setWishlist([]);

      alert(
        error.response?.data?.message ||
        'Unable to load wishlist.'
      );

    } finally {
      setWishlistLoading(false);
    }
  };

  // FETCH CART
  const fetchCart = async () => {
    try {
      setCartLoading(true);

      const response = await getCart();

      const cartItems = response.cart?.items || [];

      const formattedCart = cartItems
        .filter((item) => item.product)
        .map((item) => ({
          ...item.product,
          id: item.product._id || item.product.id,
          quantity: item.quantity
        }));

      setCart(formattedCart);

    } catch (error) {
      if (error.response?.status === 404) {
        setCart([]);
      } else {
        console.error('Cart loading error:', error);

        alert(
          error.response?.data?.message ||
          'Unable to load your cart.'
        );
      }

    } finally {
      setCartLoading(false);
    }
  };

  // INITIAL DATA LOADING
  useEffect(() => {
    fetchProducts();

    if (user && localStorage.getItem('nexoraToken')) {
      fetchWishlist();
      fetchCart();
    }
  }, []);

  // LOGIN
  const handleLogin = async (loggedInUser) => {
    setUser(loggedInUser);
    setShowAuth(false);

    await Promise.all([
      fetchWishlist(),
      fetchCart()
    ]);
  };

  // LOGOUT
  const handleLogout = () => {
    logoutUser();

    setUser(null);
    setCart([]);
    setWishlist([]);

    setShowCart(false);
    setShowWishlist(false);
    setShowCheckout(false);
    setShowOrders(false);
    setShowAdmin(false);
  };

  // GO HOME
  const goHome = () => {
    setShowCart(false);
    setShowWishlist(false);
    setShowCheckout(false);
    setShowOrders(false);
    setShowAdmin(false);
  };

  // ADD TO CART
  const addToCart = async (product) => {
    if (!user || !localStorage.getItem('nexoraToken')) {
      alert('Please login to add products to your cart.');
      setShowAuth(true);
      return;
    }

    try {
      await addCartItem(product.id, 1);
      await fetchCart();

      alert('Product added to cart!');

    } catch (error) {
      console.error('Add to cart error:', error);

      alert(
        error.response?.data?.message ||
        'Unable to add product to cart.'
      );
    }
  };

  // INCREASE QUANTITY
  const increaseQuantity = async (id) => {
    const item = cart.find((product) => product.id === id);

    if (!item) return;

    if (item.quantity >= item.stock) {
      alert('Available stock limit reached!');
      return;
    }

    try {
      await updateCartItem(id, item.quantity + 1);
      await fetchCart();

    } catch (error) {
      console.error('Increase quantity error:', error);

      alert(
        error.response?.data?.message ||
        'Unable to update cart quantity.'
      );
    }
  };

  // DECREASE QUANTITY
  const decreaseQuantity = async (id) => {
    const item = cart.find((product) => product.id === id);

    if (!item) return;

    try {
      if (item.quantity <= 1) {
        await removeCartItem(id);
      } else {
        await updateCartItem(id, item.quantity - 1);
      }

      await fetchCart();

    } catch (error) {
      console.error('Decrease quantity error:', error);

      alert(
        error.response?.data?.message ||
        'Unable to update cart quantity.'
      );
    }
  };

  // REMOVE FROM CART
  const removeFromCart = async (id) => {
    try {
      await removeCartItem(id);
      await fetchCart();

      alert('Product removed from cart.');

    } catch (error) {
      console.error('Remove from cart error:', error);

      alert(
        error.response?.data?.message ||
        'Unable to remove product from cart.'
      );
    }
  };

  // TOGGLE WISHLIST
  const toggleWishlist = async (product) => {
    if (!user || !localStorage.getItem('nexoraToken')) {
      alert('Please login to use your wishlist.');
      setShowAuth(true);
      return;
    }

    const productId = product.id;

    const exists = wishlist.some(
      (item) => item.id === productId
    );

    try {
      if (exists) {
        await removeFromWishlist(productId);

        setWishlist((previousWishlist) =>
          previousWishlist.filter(
            (item) => item.id !== productId
          )
        );

        alert('Product removed from wishlist!');

      } else {
        await addToWishlist(productId);

        setWishlist((previousWishlist) => [
          ...previousWishlist,
          product
        ]);

        alert('Product added to wishlist!');
      }

    } catch (error) {
      console.error('Wishlist update error:', error);

      alert(
        error.response?.data?.message ||
        'Unable to update wishlist.'
      );
    }
  };

  // CHECK WISHLIST
  const isWishlisted = (id) =>
    wishlist.some((item) => item.id === id);

  // CART CALCULATIONS
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // PRODUCT FILTERING
  const filteredProducts = products.filter((product) => {
    const productName = (product.name || '').toLowerCase();

    const matchesSearch = productName.includes(
      search.toLowerCase()
    );

    const matchesCategory =
      category === 'All' || product.category === category;

    return matchesSearch && matchesCategory;
  });

  // PRODUCT CARD
  const ProductCard = ({ product }) => (
    <div className="product-card">

      <div className="product-image-container">

        <img
          src={product.image || FALLBACK_IMAGE}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />

        <button
          className="wishlist-btn"
          onClick={() => toggleWishlist(product)}
          aria-label="Toggle wishlist"
        >
          {isWishlisted(product.id) ? '♥' : '♡'}
        </button>

      </div>

      <div className="product-info">

        <span className="product-category">
          {product.category}
        </span>

        <h3>{product.name}</h3>

        <div className="product-bottom">

          <strong>
            ₹{Number(product.price).toLocaleString('en-IN')}
          </strong>

          <span>
            ⭐ {product.rating || 0}
          </span>

        </div>

        <p className="product-stock">
          {product.stock > 0
            ? `${product.stock} available`
            : 'Out of Stock'}
        </p>

        <button
          className="add-cart-btn"
          onClick={() => addToCart(product)}
          disabled={product.stock <= 0}
        >
          {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>

      </div>

    </div>
  );

  // CHECKOUT SUCCESS
  const handleOrderSuccess = async () => {
    setCart([]);
    setShowCheckout(false);
    setShowCart(false);
    setShowOrders(true);

    await fetchProducts();

    alert('Thank you for shopping with Nexora!');
  };

  // OPEN WISHLIST
  const openWishlist = () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setShowWishlist(true);
    setShowCart(false);
    setShowCheckout(false);
    setShowOrders(false);
    setShowAdmin(false);
  };

  // OPEN CART
  const openCart = () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setShowCart(true);
    setShowWishlist(false);
    setShowCheckout(false);
    setShowOrders(false);
    setShowAdmin(false);
  };

  // OPEN ORDERS
  const openOrders = () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setShowOrders(true);
    setShowCart(false);
    setShowWishlist(false);
    setShowCheckout(false);
    setShowAdmin(false);
  };

  // OPEN ADMIN DASHBOARD
  const openAdminDashboard = () => {
    if (!user || user.role !== 'admin') {
      alert('Only administrators can access this dashboard.');
      return;
    }

    setShowAdmin(true);
    setShowOrders(false);
    setShowCart(false);
    setShowWishlist(false);
    setShowCheckout(false);
  };

  return (

    <div className="app">

      {/* NAVIGATION */}

      <nav className="navbar">

        <div
          className="logo"
          onClick={goHome}
        >
          NEXORA<span>.</span>
        </div>

        <div className="nav-links">

          <button onClick={goHome}>
            Home
          </button>

          <button onClick={() => {
            goHome();

            document.getElementById('products')?.scrollIntoView({
              behavior: 'smooth'
            });
          }}>
            Shop
          </button>

          <button onClick={() => {
            goHome();

            document.getElementById('categories')?.scrollIntoView({
              behavior: 'smooth'
            });
          }}>
            Categories
          </button>

        </div>

        <div className="nav-actions">

          <button onClick={openWishlist}>
            ♡ {wishlist.length}
          </button>

          <button onClick={openCart}>
            🛒 {cartCount}
          </button>

          {user ? (

            <>

              <button onClick={openOrders}>
                My Orders
              </button>

              <span className="user-name">
                Hi, {user.name}
              </span>

              {user.role === 'admin' && (
                <>
                  <span className="admin-badge">
                    ADMIN
                  </span>

                  <button onClick={openAdminDashboard}>
                    Dashboard
                  </button>
                </>
              )}

              <button
                className="login-btn"
                onClick={handleLogout}
              >
                Logout
              </button>

            </>

          ) : (

            <button
              className="login-btn"
              onClick={() => setShowAuth(true)}
            >
              Login
            </button>

          )}

        </div>

      </nav>

      {/* ADMIN DASHBOARD */}

      {showAdmin ? (

        <AdminDashboard
          onBack={goHome}
          onProductsChanged={fetchProducts}
        />

      ) : showOrders ? (

        /* MY ORDERS */

        <Orders
          onBack={goHome}
        />

      ) : showCheckout ? (

        /* CHECKOUT */

        <Checkout
          cart={cart}
          totalPrice={cartTotal}
          onCancel={() => setShowCheckout(false)}
          onSuccess={handleOrderSuccess}
        />

      ) : showWishlist ? (

        /* WISHLIST */

        <section className="cart-page">

          <h1>My Wishlist</h1>

          <p className="cart-subtitle">
            Your favourite products, all in one place.
          </p>

          {wishlistLoading ? (

            <p className="no-products">
              Loading your wishlist...
            </p>

          ) : wishlist.length === 0 ? (

            <div className="empty-cart">

              <div className="empty-cart-icon">
                ♡
              </div>

              <h2>Your wishlist is empty</h2>

              <p>
                Save your favourite products here.
              </p>

              <button
                className="shop-btn"
                onClick={goHome}
              >
                Explore Products
              </button>

            </div>

          ) : (

            <div className="product-grid">

              {wishlist.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}

            </div>

          )}

        </section>

      ) : showCart ? (

        /* SHOPPING CART */

        <section className="cart-page">

          <h1>Your Shopping Cart</h1>

          <p className="cart-subtitle">
            Review your selected products before checkout.
          </p>

          {cartLoading ? (

            <p className="no-products">
              Loading your cart...
            </p>

          ) : cart.length === 0 ? (

            <div className="empty-cart">

              <div className="empty-cart-icon">
                🛒
              </div>

              <h2>Your cart is empty</h2>

              <p>
                Discover something special and add it to your cart.
              </p>

              <button
                className="shop-btn"
                onClick={goHome}
              >
                Continue Shopping
              </button>

            </div>

          ) : (

            <div className="cart-layout">

              <div className="cart-items">

                {cart.map((item) => (

                  <div className="cart-item" key={item.id}>

                    <img
                      src={item.image || FALLBACK_IMAGE}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />

                    <div className="cart-item-details">

                      <span>{item.category}</span>

                      <h3>{item.name}</h3>

                      <strong>
                        ₹{Number(item.price).toLocaleString('en-IN')}
                      </strong>

                      <div className="quantity-controls">

                        <button
                          onClick={() => decreaseQuantity(item.id)}
                          disabled={cartLoading}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() => increaseQuantity(item.id)}
                          disabled={cartLoading}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>

                      </div>

                    </div>

                    <div className="cart-item-actions">

                      <strong>
                        ₹{(
                          item.price * item.quantity
                        ).toLocaleString('en-IN')}
                      </strong>

                      <button
                        className="remove-btn"
                        onClick={() => removeFromCart(item.id)}
                        disabled={cartLoading}
                      >
                        Remove
                      </button>

                    </div>

                  </div>

                ))}

              </div>

              {/* ORDER SUMMARY */}

              <div className="cart-summary">

                <h2>Order Summary</h2>

                <div className="summary-row">

                  <span>Items ({cartCount})</span>

                  <span>
                    ₹{cartTotal.toLocaleString('en-IN')}
                  </span>

                </div>

                <div className="summary-row">

                  <span>Delivery</span>

                  <span className="free-delivery">
                    FREE
                  </span>

                </div>

                <hr />

                <div className="summary-total">

                  <span>Total</span>

                  <strong>
                    ₹{cartTotal.toLocaleString('en-IN')}
                  </strong>

                </div>

                <button
                  className="checkout-btn"
                  disabled={cartLoading || cart.length === 0}
                  onClick={() => {
                    if (!user) {
                      setShowAuth(true);
                    } else {
                      setShowCheckout(true);
                    }
                  }}
                >
                  Proceed to Checkout →
                </button>

                <button
                  className="continue-btn"
                  onClick={goHome}
                >
                  Continue Shopping
                </button>

              </div>

            </div>

          )}

        </section>

      ) : (

        /* HOMEPAGE */

        <>

          {/* HERO */}

          <section className="hero" id="home">

            <div className="hero-content">

              <p className="hero-tag">
                THE FUTURE OF SHOPPING
              </p>

              <h1>
                Discover Your
                <br />
                <span>Next Favourite</span>
              </h1>

              <p className="hero-description">
                Explore a world of carefully selected products.
                Quality, style and convenience — all in one place.
              </p>

              <a href="#products">
                <button className="shop-btn">
                  Explore Collection →
                </button>
              </a>

            </div>

            <div className="hero-image">

              <div className="image-placeholder">
                NEXORA
                <span>YOUR WORLD. YOUR STYLE.</span>
              </div>

            </div>

          </section>

          {/* CATEGORIES */}

          <section className="categories" id="categories">

            <h2>Explore Categories</h2>

            <p>
              Find everything you need in one place.
            </p>

            <div className="category-grid">

              {[
                'Electronics',
                'Fashion',
                'Accessories',
                'Lifestyle'
              ].map((item) => (

                <button
                  className="category-card"
                  key={item}
                  onClick={() => {

                    setCategory(item);

                    document.getElementById('products')?.scrollIntoView({
                      behavior: 'smooth'
                    });

                  }}
                >
                  {item}
                </button>

              ))}

            </div>

          </section>

          {/* PRODUCTS */}

          <section
            className="products-section"
            id="products"
          >

            <div className="products-heading">

              <h2>Discover Our Products</h2>

              <p>
                Find something you'll love.
              </p>

            </div>

            {/* SEARCH AND FILTER */}

            <div className="product-controls">

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >

                <option value="All">
                  All Categories
                </option>

                <option value="Electronics">
                  Electronics
                </option>

                <option value="Fashion">
                  Fashion
                </option>

                <option value="Accessories">
                  Accessories
                </option>

                <option value="Lifestyle">
                  Lifestyle
                </option>

              </select>

            </div>

            <p className="product-count">
              Products loaded: {filteredProducts.length}
            </p>

            {/* PRODUCT DISPLAY */}

            {loading ? (

              <p className="no-products">
                Loading products...
              </p>

            ) : productError ? (

              <div className="no-products">

                <p>{productError}</p>

                <button
                  className="shop-btn"
                  onClick={fetchProducts}
                >
                  Try Again
                </button>

              </div>

            ) : filteredProducts.length > 0 ? (

              <div className="product-grid">

                {filteredProducts.map((product) => (

                  <ProductCard
                    key={product.id}
                    product={product}
                  />

                ))}

              </div>

            ) : (

              <p className="no-products">
                No products found. Try another search.
              </p>

            )}

          </section>

        </>

      )}

      {/* AUTHENTICATION */}

      {showAuth && (

        <Auth
          onLogin={handleLogin}
          onClose={() => setShowAuth(false)}
        />

      )}

    </div>
  );
}

export default App;