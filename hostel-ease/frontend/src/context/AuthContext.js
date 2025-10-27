import React, { createContext, useState, useContext, useEffect } from 'react';

// Fixed ObjectIds for demo users (matching backend)
const DEMO_ADMIN_ID = '507f1f77bcf86cd799439011';
const DEMO_STUDENT_ID = '507f1f77bcf86cd799439012';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = async (credentials) => {
    setLoading(true);

    // Simple conditional check - no backend authentication
    if (credentials.email === "admin123@gmail.com" && credentials.password === "@admin123") {
      // Create admin user
      const adminUser = {
        role: 'admin',
        email: credentials.email,
        name: 'Admin User',
        _id: DEMO_ADMIN_ID
      };

      // Store user data and token for API calls
      localStorage.setItem('user', JSON.stringify(adminUser));
      localStorage.setItem('token', 'demo-admin-token');
      setUser(adminUser);
      setLoading(false);
      return { success: true, role: 'admin' };
    } else {
      // Create student user for any other credentials
      const studentUser = {
        role: 'student',
        email: credentials.email,
        name: 'Student User',
        _id: DEMO_STUDENT_ID,
        roomNumber: '101',
        phone: '1234567890'
      };

      // Store user data and token for API calls
      localStorage.setItem('user', JSON.stringify(studentUser));
      localStorage.setItem('token', 'demo-student-token');
      setUser(studentUser);
      setLoading(false);
      return { success: true, role: 'student' };
    }
  };

  const register = async (userData) => {
    setLoading(true);

    // For demo purposes, always create a student user
    const newUser = {
      role: 'student',
      email: userData.email,
      name: userData.name,
      _id: DEMO_STUDENT_ID,
      roomNumber: userData.roomNumber,
      phone: userData.phone
    };

    localStorage.setItem('user', JSON.stringify(newUser));
    localStorage.setItem('token', 'demo-student-token');
    setUser(newUser);
    setLoading(false);

    return { success: true, role: 'student' };
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isStudent: user?.role === 'student',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;