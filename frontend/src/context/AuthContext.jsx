import { createContext, useContext, useEffect, useState } from 'react';
import api, { checkBackendHealth } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('sportivo_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('sportivo_token') || null);
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('sportivo_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [backendStatus, setBackendStatus] = useState({
    checked: false,
    online: false,
    dbConnected: false,
    message: '',
  });
  const [authLoading, setAuthLoading] = useState(false);

  // Check backend & MongoDB status on app load
  useEffect(() => {
    const verifyStatus = async () => {
      const status = await checkBackendHealth();
      setBackendStatus({ checked: true, ...status });

      if (status.online && status.dbConnected && localStorage.getItem('sportivo_token')) {
        try {
          const { data } = await api.get('/auth/profile');
          setUser(data);
          localStorage.setItem('sportivo_user', JSON.stringify(data));
          if (Array.isArray(data.wishlist)) {
            setWishlist(data.wishlist);
            localStorage.setItem('sportivo_wishlist', JSON.stringify(data.wishlist));
          }
        } catch {
          // Keep session clean if token expired
        }
      }
    };
    verifyStatus();
  }, []);

  useEffect(() => {
    localStorage.setItem('sportivo_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const register = async (formData) => {
    setAuthLoading(true);
    try {
      if (backendStatus.online && backendStatus.dbConnected) {
        const { data } = await api.post('/auth/register', formData);
        setUser(data.user);
        setToken(data.token);
        setWishlist(data.user.wishlist || []);
        localStorage.setItem('sportivo_user', JSON.stringify(data.user));
        localStorage.setItem('sportivo_token', data.token);
        return { success: true };
      }

      // Demo Mode registration fallback when MongoDB is unconfigured
      const demoUser = {
        _id: `demo-user-${Date.now()}`,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: 'customer',
        createdAt: new Date().toISOString(),
      };
      setUser(demoUser);
      setToken('demo-jwt-token');
      localStorage.setItem('sportivo_user', JSON.stringify(demoUser));
      localStorage.setItem('sportivo_token', 'demo-jwt-token');
      return { success: true, demoMode: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.',
      };
    } finally {
      setAuthLoading(false);
    }
  };

  const login = async (email, password) => {
    setAuthLoading(true);
    try {
      if (backendStatus.online && backendStatus.dbConnected) {
        const { data } = await api.post('/auth/login', { email, password });
        setUser(data.user);
        setToken(data.token);
        setWishlist(data.user.wishlist || []);
        localStorage.setItem('sportivo_user', JSON.stringify(data.user));
        localStorage.setItem('sportivo_token', data.token);
        return { success: true };
      }

      // Demo Mode login credentials when MongoDB is not configured
      const normalized = email.trim().toLowerCase();
      if (normalized === 'admin@sportivo.in' && password === 'Admin@123') {
        const admin = {
          _id: 'demo-admin-1',
          name: 'Sportivo Admin',
          email: 'admin@sportivo.in',
          phone: '9876543210',
          role: 'admin',
        };
        setUser(admin);
        setToken('demo-admin-token');
        localStorage.setItem('sportivo_user', JSON.stringify(admin));
        localStorage.setItem('sportivo_token', 'demo-admin-token');
        return { success: true, demoMode: true };
      }

      if (normalized === 'rahul@sportivo.in' && password === 'Player@123') {
        const customer = {
          _id: 'demo-customer-1',
          name: 'Rahul Sharma',
          email: 'rahul@sportivo.in',
          phone: '9876501234',
          role: 'customer',
        };
        setUser(customer);
        setToken('demo-customer-token');
        localStorage.setItem('sportivo_user', JSON.stringify(customer));
        localStorage.setItem('sportivo_token', 'demo-customer-token');
        return { success: true, demoMode: true };
      }

      return {
        success: false,
        message:
          'Demo Mode active: Use rahul@sportivo.in / Player@123 or admin@sportivo.in / Admin@123 (or register a new account).',
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Invalid email or password.',
      };
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('sportivo_user');
    localStorage.removeItem('sportivo_token');
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => (item._id || item) === productId);
  };

  const toggleWishlist = async (product) => {
    const productId = product._id;
    const exists = isInWishlist(productId);

    if (user && backendStatus.online && backendStatus.dbConnected && !String(token).startsWith('demo-')) {
      try {
        if (exists) {
          const { data } = await api.delete(`/auth/wishlist/${productId}`);
          setWishlist(data);
        } else {
          const { data } = await api.post(`/auth/wishlist/${productId}`);
          setWishlist(data);
        }
        return !exists;
      } catch {
        // Fallback to local state
      }
    }

    setWishlist((prev) =>
      exists ? prev.filter((item) => (item._id || item) !== productId) : [...prev, product]
    );
    return !exists;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        wishlist,
        backendStatus,
        authLoading,
        register,
        login,
        logout,
        isInWishlist,
        toggleWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
