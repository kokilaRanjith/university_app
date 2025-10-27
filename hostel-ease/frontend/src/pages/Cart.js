import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartAPI, walletAPI, orderAPI } from '../services/api';
import './Cart.css';

const Cart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [deliveryType, setDeliveryType] = useState('pickup');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchCart();
    fetchWallet();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const fetchCart = async () => {
    try {
      const response = await cartAPI.getCart();
      setCart(response.data.data);
    } catch (error) {
      console.error('Failed to load cart:', error);
      showMessage('error', 'Failed to load cart. Please try refreshing the page.');
    } finally {
      setLoading(false);
    }
  };

  const fetchWallet = async () => {
    try {
      const response = await walletAPI.getWallet();
      setWallet(response.data.data);
    } catch (error) {
      console.error('Failed to load wallet:', error);
      showMessage('error', 'Failed to load wallet information.');
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      await cartAPI.updateCartItem(itemId, quantity);
      fetchCart();
    } catch (error) {
      console.error('Failed to update quantity:', error);
      showMessage('error', error.response?.data?.message || 'Failed to update quantity');
    }
  };

  const removeItem = async (itemId) => {
    try {
      await cartAPI.removeCartItem(itemId);
      fetchCart();
    } catch (error) {
      console.error('Failed to remove item:', error);
      showMessage('error', 'Failed to remove item from cart');
    }
  };

  const handleCheckout = async () => {
    if (!cart || cart.items.length === 0) return;

    if (wallet?.balance < cart.total) {
      showMessage('error', 'Insufficient wallet balance! Please top up your wallet first.');
      navigate('/student/wallet');
      return;
    }

    if (deliveryType === 'delivery' && !deliveryLocation) {
      showMessage('error', 'Please enter delivery location');
      return;
    }

    try {
      setCheckingOut(true);

      // Add timeout handling
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timed out')), 15000)
      );

      // Race between the actual request and the timeout
      const response = await Promise.race([
        orderAPI.createOrder({
          paymentMethod: 'cashless',
          deliveryType,
          deliveryLocation: deliveryType === 'delivery' ? deliveryLocation : undefined,
          notes
        }),
        timeoutPromise
      ]);

      showMessage('success', `Order placed successfully! Order #${response.data.data.orderNumber}`);

      // Wait a moment before navigating to ensure the user sees the success message
      setTimeout(() => {
        navigate('/student/orders');
      }, 1500);
    } catch (error) {
      console.error('Order placement error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to place order';
      showMessage('error', errorMessage);

      // Retry logic for network errors that are not timeouts
      if (!error.response && !error.message.includes('timed out')) {
        setTimeout(() => {
          console.log('Retrying order placement...');
          handleCheckout();
        }, 2000);
      }
    } finally {
      setCheckingOut(false);
    }
  };

  if (loading) return <div className="loading">Loading cart...</div>;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="empty-cart">
        <h2>🛒 Your Cart is Empty</h2>
        <p>Add some products to your cart to get started!</p>
        <button onClick={() => navigate('/student/shop')} className="btn-shop">
          Go Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h1>🛒 Shopping Cart</h1>

      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="cart-layout">
        <div className="cart-items">
          {cart.items.map(item => (
            <div key={item._id} className="cart-item">
              <img src={item.product?.image || '/placeholder.jpg'} alt={item.product?.name} />
              <div className="item-details">
                <h3>{item.product?.name}</h3>
                <p className="item-price">₹{item.price} × {item.quantity}</p>
              </div>
              <div className="item-actions">
                <div className="quantity-controls">
                  <button onClick={() => updateQuantity(item._id, item.quantity - 1)} disabled={item.quantity <= 1}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
                </div>
                <button className="btn-remove" onClick={() => removeItem(item._id)}>🗑️ Remove</button>
              </div>
              <div className="item-total">
                ₹{(item.price * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>

          <div className="order-details-container">
            <div className="summary-item">
              <span className="summary-label">Subtotal:</span>
              <span className="summary-value">₹{cart.subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Tax (5%):</span>
              <span className="summary-value">₹{cart.tax.toFixed(2)}</span>
            </div>
            <div className="summary-item total">
              <span className="summary-label">Total:</span>
              <span className="summary-value">₹{cart.total.toFixed(2)}</span>
            </div>

            <div className="wallet-info">
              <div>
                <span>Wallet Balance</span>
                <span className={wallet?.balance >= cart.total ? 'sufficient' : 'insufficient'}>
                  ₹{wallet?.balance.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="delivery-options">
              <h3>Delivery Options</h3>
              <label>
                <input
                  type="radio"
                  value="pickup"
                  checked={deliveryType === 'pickup'}
                  onChange={(e) => setDeliveryType(e.target.value)}
                />
                Pickup from Counter
              </label>
              <label>
                <input
                  type="radio"
                  value="delivery"
                  checked={deliveryType === 'delivery'}
                  onChange={(e) => setDeliveryType(e.target.value)}
                />
                Deliver to Room
              </label>

              {deliveryType === 'delivery' && (
                <input
                  type="text"
                  placeholder="Enter room number"
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  className="delivery-input"
                />
              )}
            </div>
          </div>

          <textarea
            placeholder="Add notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="order-notes"
          />

          <button
            className="btn-checkout"
            onClick={handleCheckout}
            disabled={checkingOut || (wallet?.balance < cart.total)}
          >
            {checkingOut ? 'Processing...' : 'Place Order'}
          </button>

          {wallet?.balance < cart.total && (
            <p className="insufficient-warning">
              ⚠️ Insufficient balance. <a href="/student/wallet">Top up wallet</a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;
