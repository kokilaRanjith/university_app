import React, { useState, useEffect } from 'react';
import { productAPI, cartAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Shop.css';

const Shop = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(null);
  const [category, setCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchProducts();
    fetchCart();
  }, [category]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = category !== 'all' ? { category } : {};
      const response = await productAPI.getAllProducts(params);
      setProducts(response.data.data);
    } catch (error) {
      console.error('Product loading error:', error);
      showMessage('error', 'Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCart = async () => {
    try {
      const response = await cartAPI.getCart();
      setCart(response.data.data);
    } catch (error) {
      console.error('Cart loading error:', error);
      // Don't show error message for cart loading to avoid UI clutter
    }
  };

  const addToCart = async (productId) => {
    try {
      // Add timeout handling
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timed out')), 10000)
      );

      // Race between the actual request and the timeout
      await Promise.race([
        cartAPI.addToCart(productId, 1),
        timeoutPromise
      ]);

      showMessage('success', 'Added to cart!');
      fetchCart();
    } catch (error) {
      console.error('Add to cart error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to add to cart';
      showMessage('error', errorMessage);

      // Retry logic for network errors that are not timeouts
      if (!error.response && !error.message.includes('timed out')) {
        setTimeout(() => {
          console.log('Retrying add to cart...');
          addToCart(productId);
        }, 2000);
      }
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="shop-container">
      <div className="shop-header">
        <h1>🛒 Shop</h1>
        <p>Browse and purchase canteen items, stationary, and more</p>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="shop-controls">
        <div className="search-bar">
          <input
            type="text"
            placeholder="🔍 Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="category-filters">
          <button
            className={category === 'all' ? 'active' : ''}
            onClick={() => setCategory('all')}
          >
            All
          </button>
          <button
            className={category === 'canteen' ? 'active' : ''}
            onClick={() => setCategory('canteen')}
          >
            🍽️ Canteen
          </button>
          <button
            className={category === 'stationary' ? 'active' : ''}
            onClick={() => setCategory('stationary')}
          >
            📚 Stationary
          </button>
          <button
            className={category === 'bedding' ? 'active' : ''}
            onClick={() => setCategory('bedding')}
          >
            🛏️ Bedding
          </button>
          <button
            className={category === 'toiletries' ? 'active' : ''}
            onClick={() => setCategory('toiletries')}
          >
            🧴 Toiletries
          </button>
        </div>
      </div>

      {cart && (
        <div className="cart-summary">
          <span>🛒 Cart: {cart.items.length} items</span>
          <span>Total: ₹{cart.total.toFixed(2)}</span>
          <a href="/student/cart" className="btn-view-cart">View Cart</a>
        </div>
      )}

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : (
        <div className="products-grid">
          {filteredProducts.length === 0 ? (
            <div className="no-products">No products found</div>
          ) : (
            filteredProducts.map(product => (
              <div key={product._id} className="product-card">
                <div className="product-image">
                  <img src={product.image || '/placeholder-product.jpg'} alt={product.name} />
                  {product.discount > 0 && (
                    <span className="discount-badge">-{product.discount}%</span>
                  )}
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  <div className="product-price">
                    {product.discount > 0 ? (
                      <>
                        <span className="original-price">₹{product.price}</span>
                        <span className="final-price">₹{(product.price * (1 - product.discount / 100)).toFixed(2)}</span>
                      </>
                    ) : (
                      <span className="final-price">₹{product.price}</span>
                    )}
                  </div>
                  <div className="product-stock">
                    {product.stock > 0 ? (
                      <span className="in-stock">✓ In Stock ({product.stock})</span>
                    ) : (
                      <span className="out-of-stock">✗ Out of Stock</span>
                    )}
                  </div>
                  <button
                    className="btn-add-to-cart"
                    onClick={() => addToCart(product._id)}
                    disabled={product.stock === 0}
                  >
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Shop;
