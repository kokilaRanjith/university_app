import axios from 'axios';

// Create a connection status tracker with enhanced monitoring
export const connectionStatus = {
  isOnline: navigator.onLine,
  lastConnected: Date.now(),
  connectionAttempts: 0,
  maxRetries: 3,
  failedRequests: [],
  pendingRetries: false,

  // Method to track failed requests for potential retry
  trackFailedRequest(config) {
    if (this.failedRequests.length >= 10) {
      this.failedRequests.shift(); // Remove oldest if we have too many
    }
    this.failedRequests.push({
      config,
      timestamp: Date.now()
    });
  },

  // Method to retry failed requests when connection is restored
  retryFailedRequests() {
    if (this.pendingRetries || this.failedRequests.length === 0) return;

    this.pendingRetries = true;
    console.log(`Attempting to retry ${this.failedRequests.length} failed requests`);

    // Only retry requests that are less than 5 minutes old
    const validRequests = this.failedRequests.filter(
      req => (Date.now() - req.timestamp) < 5 * 60 * 1000
    );

    this.failedRequests = [];

    validRequests.forEach(req => {
      axios(req.config).catch(err => console.log('Retry failed:', err.message));
    });

    this.pendingRetries = false;
  }
};

// Update connection status when online/offline events occur
window.addEventListener('online', () => {
  connectionStatus.isOnline = true;
  connectionStatus.lastConnected = Date.now();
  connectionStatus.connectionAttempts = 0;

  // Try to retry failed requests when connection is restored
  setTimeout(() => connectionStatus.retryFailedRequests(), 2000);
});

window.addEventListener('offline', () => {
  connectionStatus.isOnline = false;
});

// Get API base URL from environment or use default
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000, // Increased timeout for better reliability
});

// Add token to requests
API.interceptors.request.use(
  (config) => {
    // Check connection status before making request
    if (!connectionStatus.isOnline) {
      console.warn('Request attempted while offline:', config.url);
    }

    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add request timestamp and unique ID for tracking
    config._requestTime = Date.now();
    config._requestId = Date.now() + Math.random().toString(36).substring(2, 10);

    // Add retry count for tracking retries
    if (!config._retryCount) {
      config._retryCount = 0;
    }

    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Handle response errors with enhanced retry logic
API.interceptors.response.use(
  (response) => {
    // Update connection status on successful response
    connectionStatus.isOnline = true;
    connectionStatus.lastConnected = Date.now();
    connectionStatus.connectionAttempts = 0;

    // Add success logging for debugging
    if (process.env.NODE_ENV === 'development') {
      console.log(`API Success: ${response.config.method.toUpperCase()} ${response.config.url}`, response.status);
    }

    // Validate response structure
    if (!response.data) {
      console.warn('API response missing data property:', response.config.url);
      response.data = { success: true, data: {} };
    }

    return response;
  },
  async (error) => {
    // Enhanced error logging with request details
    const requestInfo = error.config ?
      `${error.config.method?.toUpperCase() || 'UNKNOWN'} ${error.config.url || 'unknown-url'}` :
      'Request info unavailable';

    // Check if it's a timeout
    const isTimeout = error.code === 'ECONNABORTED' ||
      (error.message && error.message.includes('timeout'));

    // Check if it's a network error
    const isNetworkError = !error.response && error.request;

    // Track network errors for potential retry
    if (isNetworkError || isTimeout) {
      // Update connection status on network error
      connectionStatus.connectionAttempts += 1;

      // If we've had multiple failed attempts, mark as offline
      if (connectionStatus.connectionAttempts >= 2) {
        connectionStatus.isOnline = false;
      }

      // Track failed request for potential retry when online
      if (error.config && !error.config._isRetry) {
        connectionStatus.trackFailedRequest(error.config);
      }

      // Implement automatic retry for network errors and timeouts
      const config = error.config;
      if (config && config._retryCount < connectionStatus.maxRetries) {
        config._retryCount++;
        config._isRetry = true;

        // Exponential backoff
        const delay = Math.min(1000 * (2 ** config._retryCount) + Math.random() * 1000, 10000);
        console.log(`Retrying request (${config._retryCount}/${connectionStatus.maxRetries}) after ${delay}ms...`);

        await new Promise(resolve => setTimeout(resolve, delay));
        return API(config);
      }
    }

    if (error.response?.status === 401) {
      console.error(`Authentication error (401) for ${requestInfo}:`, error.response.data);
      // Don't redirect immediately for login page errors to prevent redirect loops
      if (!error.config.url.includes('/auth/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      error.message = error.response.data.message || 'Authentication failed. Please login again.';
    } else if (error.response?.status === 403) {
      // Handle forbidden access
      console.error(`Access forbidden (403) for ${requestInfo}:`, error.response.data);
      error.message = error.response.data.message || 'You do not have permission to access this resource.';
    } else if (error.response?.status === 429) {
      // Rate limiting
      console.error(`Rate limited (429) for ${requestInfo}:`, error.response.data);
      error.message = 'Too many requests. Please try again later.';
    } else if (isTimeout) {
      // Timeout errors
      console.error(`Request timeout for ${requestInfo}`);
      error.message = 'The request timed out. Please try again.';
    } else if (isNetworkError) {
      // Network errors
      console.error(`Network error for ${requestInfo}`);
      error.message = 'Network error. Please check your internet connection and try again.';
    } else if (error.response?.status >= 500) {
      // Handle server errors
      console.error(`Server error (${error.response.status}) for ${requestInfo}:`, error.response.data);
      error.message = 'Server error occurred. Please try again later.';
    } else if (error.response) {
      // Handle other HTTP errors (400, 404, etc.)
      console.error(`HTTP error (${error.response.status}) for ${requestInfo}:`, error.response.data);
      error.message = error.response.data.message || 'An error occurred. Please try again.';
    } else if (isNetworkError) {
      // Request was made but no response received (network issues)
      console.error(`Network error for ${requestInfo} - No response received:`, error.message);
      error.message = 'Unable to connect to server. Please check your internet connection and try again.';
    } else {
      // Error in setting up the request
      console.error(`Request setup error for ${requestInfo}:`, error.message);
    }

    // Enhanced retry logic for network-related errors
    if (isNetworkError && !isTimeout && error.config &&
      (!error.config._retryCount || error.config._retryCount < connectionStatus.maxRetries)) {

      error.config._retryCount = (error.config._retryCount || 0) + 1;

      // Exponential backoff for retries
      const backoffTime = Math.min(1000 * (2 ** (error.config._retryCount - 1)), 8000);

      console.log(`Retrying request for ${requestInfo} (attempt ${error.config._retryCount}/${connectionStatus.maxRetries}) in ${backoffTime}ms...`);

      return new Promise(resolve => {
        setTimeout(() => {
          resolve(API(error.config));
        }, backoffTime);
      });
    }

    return Promise.reject(error);
  }
);

// Auth APIs with enhanced error handling and retry mechanism
export const authAPI = {
  register: (data) => {
    return API.post('/auth/register', data)
      .catch(error => {
        // Specific error handling for registration
        if (!error.response && error.message.includes('timeout')) {
          error.message = 'Registration request timed out. Please try again.';
        }
        throw error;
      });
  },
  login: (data) => {
    return API.post('/auth/login', data)
      .catch(error => {
        // Specific error handling for login
        if (!error.response && error.message.includes('timeout')) {
          error.message = 'Login request timed out. Please try again.';
        } else if (error.response && error.response.status === 401) {
          error.message = 'Invalid email or password. Please check your credentials.';
        } else if (!error.response) {
          // Network error - implement retry for non-timeout network errors
          if (!error.message.includes('timeout') && !error.config._isRetry) {
            error.config._isRetry = true;
            console.log('Retrying login request...');
            return new Promise(resolve => {
              setTimeout(() => {
                resolve(API(error.config));
              }, 1500);
            });
          }
          error.message = error.message || 'Network error. Please check your connection.';
        }
        throw error;
      });
  },
  getMe: () => {
    return API.get('/auth/me')
      .catch(error => {
        // Specific error handling for getMe
        if (!error.response && !error.config._isRetry) {
          error.config._isRetry = true;
          console.log('Retrying getMe request...');
          return new Promise(resolve => {
            setTimeout(() => {
              resolve(API(error.config));
            }, 1500);
          });
        }
        throw error;
      });
  },
  logout: () => API.get('/auth/logout'),
};

// Student APIs
export const studentAPI = {
  getAllStudents: (params) => API.get('/students', { params }),
  getStudent: (id) => API.get(`/students/${id}`),
  updateStudent: (id, data) => API.put(`/students/${id}`, data),
  deleteStudent: (id) => API.delete(`/students/${id}`),
  getStudentStats: (id) => API.get(`/students/${id}/stats`),
};

// Attendance APIs
export const attendanceAPI = {
  markAttendance: (data) => API.post('/attendance', data),
  getAllAttendance: (params) => API.get('/attendance', { params }),
  getAttendanceByStudent: (id) => API.get(`/attendance/student/${id || ''}`),
  getAttendanceStats: () => API.get('/attendance/stats'),
  deleteAttendance: (id) => API.delete(`/attendance/${id}`),
};

// Meal APIs
export const mealAPI = {
  submitFeedback: (data) => API.post('/meals/feedback', data),
  getAllFeedback: (params) => API.get('/meals/feedback', { params }),
  getFeedbackByStudent: (id) => API.get(`/meals/feedback/student/${id || ''}`),
  getFeedbackStats: () => API.get('/meals/feedback/stats'),
  getMealSchedule: () => API.get('/meals/schedule'),
};

// Leave APIs
export const leaveAPI = {
  createLeaveRequest: (data) => API.post('/leave', data),
  getAllLeaveRequests: (params) => API.get('/leave', { params }),
  getLeaveRequestsByStudent: (id) => API.get(`/leave/student/${id || ''}`),
  getLeaveRequest: (id) => API.get(`/leave/${id}`),
  updateLeaveRequest: (id, data) => API.put(`/leave/${id}`, data),
  deleteLeaveRequest: (id) => API.delete(`/leave/${id}`),
};

// Announcement APIs
export const announcementAPI = {
  createAnnouncement: (data) => API.post('/announcements', data),
  getAllAnnouncements: (params) => API.get('/announcements', { params }),
  getAnnouncement: (id) => API.get(`/announcements/${id}`),
  updateAnnouncement: (id, data) => API.put(`/announcements/${id}`, data),
  deleteAnnouncement: (id) => API.delete(`/announcements/${id}`),
  toggleAnnouncementStatus: (id) => API.patch(`/announcements/${id}/toggle`),
};

// Food Wastage APIs
export const foodWastageAPI = {
  createFoodWastage: (data) => API.post('/foodwastage', data),
  getAllFoodWastage: (params) => API.get('/foodwastage', { params }),
  getFoodWastageStats: () => API.get('/foodwastage/stats'),
  getTrainingStats: () => API.get('/foodwastage/training-stats'),
  uploadCSV: (formData) => API.post('/foodwastage/upload-csv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  predictFoodWastage: (data) => API.post('/foodwastage/predict', data),
  updateFoodWastage: (id, data) => API.put(`/foodwastage/${id}`, data),
  deleteFoodWastage: (id) => API.delete(`/foodwastage/${id}`),
};

// Order APIs
export const orderAPI = {
  createOrder: (data) => API.post('/orders', data),
  getAllOrders: (params) => API.get('/orders', { params }),
  getOrdersByStudent: (id) => API.get('/orders'), // Get current user's orders
  getOrder: (id) => API.get(`/orders/${id}`),
  updateOrderStatus: (id, status) => API.patch(`/orders/${id}/status`, { status }),
  cancelOrder: (id) => API.patch(`/orders/${id}/cancel`),
};

// Cart APIs
export const cartAPI = {
  getCart: () => API.get('/cart'),
  addToCart: (productId, quantity = 1) => API.post('/cart/items', { productId, quantity }),
  updateCartItem: (itemId, quantity) => API.put(`/cart/items/${itemId}`, { quantity }),
  removeCartItem: (itemId) => API.delete(`/cart/items/${itemId}`),
  clearCart: () => API.delete('/cart'),
};

// Product APIs
export const productAPI = {
  getAllProducts: (params) => API.get('/products', { params }),
  getProduct: (id) => API.get(`/products/${id}`),
};

// Wallet APIs
export const walletAPI = {
  getWallet: () => API.get('/wallet'),
  addFunds: (amount) => API.post('/wallet/topup', { amount }),
};

export default API;
