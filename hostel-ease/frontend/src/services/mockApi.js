// Mock API service that returns dummy data without backend calls

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock data
const mockData = {
    students: [
        { _id: '1', name: 'John Doe', email: 'john@example.com', roomNumber: '101', phone: '1234567890' },
        { _id: '2', name: 'Jane Smith', email: 'jane@example.com', roomNumber: '102', phone: '0987654321' }
    ],
    attendance: [
        { _id: '1', date: new Date().toISOString(), time: '08:00', status: 'present', method: 'qr' },
        { _id: '2', date: new Date(Date.now() - 86400000).toISOString(), time: '08:00', status: 'present', method: 'qr' }
    ],
    feedback: [
        { _id: '1', mealType: 'lunch', rating: 4, taste: 4, quantity: 4, quality: 4, comment: 'Good food', date: new Date().toISOString() }
    ],
    leaveRequests: [
        { _id: '1', fromDate: '2024-01-15', toDate: '2024-01-17', reason: 'Family function', status: 'pending', adminComment: '' }
    ],
    announcements: [
        { _id: '1', title: 'Welcome to HostelEase', message: 'Welcome to the smart hostel management system!', priority: 'info', createdAt: new Date().toISOString() }
    ],
    products: [
        { _id: '1', name: 'Notebook', price: 50, category: 'Stationery', stock: 100, image: '/images/notebook.jpg' },
        { _id: '2', name: 'Pen', price: 10, category: 'Stationery', stock: 200, image: '/images/pen.jpg' },
        { _id: '3', name: 'Chips', price: 20, category: 'Snacks', stock: 50, image: '/images/chips.jpg' }
    ],
    cart: {
        items: [
            { _id: '1', product: { _id: '1', name: 'Notebook', price: 50 }, quantity: 2 }
        ],
        total: 100
    },
    orders: [
        { _id: '1', items: [{ product: { name: 'Notebook' }, quantity: 2, price: 50 }], total: 100, status: 'delivered', createdAt: new Date().toISOString() }
    ],
    wallet: { balance: 500 },
    foodMenu: {
        Monday: { breakfast: 'Idli, Sambar', lunch: 'Rice, Dal, Curry', dinner: 'Roti, Sabzi' },
        Tuesday: { breakfast: 'Dosa, Chutney', lunch: 'Rice, Rasam, Fry', dinner: 'Rice, Dal' },
        Wednesday: { breakfast: 'Upma, Coffee', lunch: 'Rice, Sambar, Curry', dinner: 'Roti, Dal' },
        Thursday: { breakfast: 'Poha, Tea', lunch: 'Rice, Dal, Fry', dinner: 'Rice, Curry' },
        Friday: { breakfast: 'Paratha, Curd', lunch: 'Rice, Rasam, Sabzi', dinner: 'Roti, Dal' },
        Saturday: { breakfast: 'Idli, Sambar', lunch: 'Biryani, Raita', dinner: 'Rice, Curry' },
        Sunday: { breakfast: 'Dosa, Chutney', lunch: 'Rice, Special Curry', dinner: 'Roti, Dal' }
    }
};

// Mock API functions
export const authAPI = {
    register: async (data) => {
        await delay(500);
        return { data: { success: true, token: 'mock-token', role: 'student', id: 'student123' } };
    },
    login: async (data) => {
        await delay(500);
        return { data: { success: true, token: 'mock-token', role: data.role, id: data.role + '123' } };
    },
    getMe: async () => {
        await delay(300);
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return { data: { data: user } };
    },
    logout: async () => {
        await delay(200);
        return { data: { success: true } };
    }
};

export const studentAPI = {
    getAllStudents: async (params) => {
        await delay(500);
        return { data: { data: mockData.students, total: mockData.students.length } };
    },
    getStudent: async (id) => {
        await delay(300);
        return { data: { data: mockData.students[0] } };
    },
    updateStudent: async (id, data) => {
        await delay(400);
        return { data: { success: true, data: { ...mockData.students[0], ...data } } };
    },
    deleteStudent: async (id) => {
        await delay(300);
        return { data: { success: true } };
    },
    getStudentStats: async (id) => {
        await delay(400);
        return {
            data: {
                data: {
                    attendancePercentage: 85,
                    attendanceCount: 25,
                    feedbackCount: 12,
                    pendingLeaves: 1
                }
            }
        };
    }
};

export const attendanceAPI = {
    markAttendance: async (data) => {
        await delay(600);
        return { data: { success: true, message: 'Attendance marked successfully' } };
    },
    getAllAttendance: async (params) => {
        await delay(500);
        return { data: { data: mockData.attendance, total: mockData.attendance.length } };
    },
    getAttendanceByStudent: async (id) => {
        await delay(400);
        return { data: { data: mockData.attendance } };
    },
    getAttendanceStats: async () => {
        await delay(400);
        return { data: { data: { totalPresent: 25, totalAbsent: 5, percentage: 83.3 } } };
    },
    deleteAttendance: async (id) => {
        await delay(300);
        return { data: { success: true } };
    }
};

export const mealAPI = {
    submitFeedback: async (data) => {
        await delay(600);
        return { data: { success: true, message: 'Feedback submitted successfully' } };
    },
    getAllFeedback: async (params) => {
        await delay(500);
        return { data: { data: mockData.feedback, total: mockData.feedback.length } };
    },
    getFeedbackByStudent: async (id) => {
        await delay(400);
        return { data: { data: mockData.feedback } };
    },
    getFeedbackStats: async () => {
        await delay(400);
        return { data: { data: { averageRating: 4.2, totalFeedback: 150 } } };
    },
    getMealSchedule: async () => {
        await delay(300);
        return { data: { data: mockData.foodMenu } };
    }
};

export const leaveAPI = {
    createLeaveRequest: async (data) => {
        await delay(600);
        return { data: { success: true, message: 'Leave request submitted successfully' } };
    },
    getAllLeaveRequests: async (params) => {
        await delay(500);
        return { data: { data: mockData.leaveRequests, total: mockData.leaveRequests.length } };
    },
    getLeaveRequestsByStudent: async (id) => {
        await delay(400);
        return { data: { data: mockData.leaveRequests } };
    },
    getLeaveRequest: async (id) => {
        await delay(300);
        return { data: { data: mockData.leaveRequests[0] } };
    },
    updateLeaveRequest: async (id, data) => {
        await delay(400);
        return { data: { success: true, data: { ...mockData.leaveRequests[0], ...data } } };
    },
    deleteLeaveRequest: async (id) => {
        await delay(300);
        return { data: { success: true } };
    }
};

export const announcementAPI = {
    createAnnouncement: async (data) => {
        await delay(500);
        return { data: { success: true, data: { ...data, _id: Date.now().toString() } } };
    },
    getAllAnnouncements: async (params) => {
        await delay(400);
        return { data: { data: mockData.announcements, total: mockData.announcements.length } };
    },
    getAnnouncement: async (id) => {
        await delay(300);
        return { data: { data: mockData.announcements[0] } };
    },
    updateAnnouncement: async (id, data) => {
        await delay(400);
        return { data: { success: true, data: { ...mockData.announcements[0], ...data } } };
    },
    deleteAnnouncement: async (id) => {
        await delay(300);
        return { data: { success: true } };
    },
    toggleAnnouncementStatus: async (id) => {
        await delay(300);
        return { data: { success: true } };
    }
};

export const foodWastageAPI = {
    createFoodWastage: async (data) => {
        await delay(500);
        return { data: { success: true, data: { ...data, _id: Date.now().toString() } } };
    },
    getAllFoodWastage: async (params) => {
        await delay(500);
        return { data: { data: [], total: 0 } };
    },
    getFoodWastageStats: async () => {
        await delay(400);
        return { data: { data: { totalWastage: 50, averageWastage: 5.2, trend: 'decreasing' } } };
    },
    getTrainingStats: async () => {
        await delay(400);
        return { data: { data: { totalRecords: 100, accuracy: 85 } } };
    },
    uploadCSV: async (formData) => {
        await delay(1000);
        return { data: { success: true, message: 'CSV uploaded successfully' } };
    },
    predictFoodWastage: async (data) => {
        await delay(800);
        return {
            data: {
                success: true,
                prediction: {
                    predictedWastage: 8.5,
                    wastagePercentage: 12.3,
                    confidence: 78,
                    recommendation: 'Consider reducing portion sizes slightly',
                    factors: ['Weather conditions', 'Day of week', 'Historical patterns']
                }
            }
        };
    },
    updateFoodWastage: async (id, data) => {
        await delay(400);
        return { data: { success: true } };
    },
    deleteFoodWastage: async (id) => {
        await delay(300);
        return { data: { success: true } };
    }
};

export const orderAPI = {
    createOrder: async (data) => {
        await delay(600);
        return { data: { success: true, message: 'Order placed successfully', orderId: Date.now().toString() } };
    },
    getAllOrders: async (params) => {
        await delay(500);
        return { data: { data: mockData.orders, total: mockData.orders.length } };
    },
    getOrdersByStudent: async (id) => {
        await delay(400);
        return { data: { data: mockData.orders } };
    },
    getOrder: async (id) => {
        await delay(300);
        return { data: { data: mockData.orders[0] } };
    },
    updateOrderStatus: async (id, status) => {
        await delay(400);
        return { data: { success: true } };
    },
    cancelOrder: async (id) => {
        await delay(400);
        return { data: { success: true, message: 'Order cancelled successfully' } };
    }
};

export const cartAPI = {
    getCart: async () => {
        await delay(400);
        return { data: { data: mockData.cart } };
    },
    addToCart: async (productId, quantity = 1) => {
        await delay(500);
        return { data: { success: true, message: 'Item added to cart' } };
    },
    updateCartItem: async (itemId, quantity) => {
        await delay(400);
        return { data: { success: true } };
    },
    removeCartItem: async (itemId) => {
        await delay(400);
        return { data: { success: true, message: 'Item removed from cart' } };
    },
    clearCart: async () => {
        await delay(300);
        return { data: { success: true } };
    }
};

export const productAPI = {
    getAllProducts: async (params) => {
        await delay(500);
        return { data: { data: mockData.products, total: mockData.products.length } };
    },
    getProduct: async (id) => {
        await delay(300);
        return { data: { data: mockData.products.find(p => p._id === id) || mockData.products[0] } };
    }
};

export const walletAPI = {
    getWallet: async () => {
        await delay(400);
        return { data: { data: mockData.wallet } };
    },
    addFunds: async (amount) => {
        await delay(600);
        return { data: { success: true, message: `₹${amount} added to wallet`, newBalance: mockData.wallet.balance + amount } };
    }
};

// Export connection status for compatibility
export const connectionStatus = {
    isOnline: true,
    lastConnected: Date.now(),
    connectionAttempts: 0,
    maxRetries: 3,
    failedRequests: [],
    pendingRetries: false,
    trackFailedRequest: () => { },
    retryFailedRequests: () => { }
};

const mockApiService = {
    authAPI,
    studentAPI,
    attendanceAPI,
    mealAPI,
    leaveAPI,
    announcementAPI,
    foodWastageAPI,
    orderAPI,
    cartAPI,
    productAPI,
    walletAPI,
    connectionStatus
};

export default mockApiService;