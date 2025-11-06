import React, { createContext, useContext, useState, useEffect } from 'react';

const API_URL = 'http://127.0.0.1:8000/api';
const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('authToken'));
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch (err) {
      console.error('❌ Error parsing user from localStorage:', err);
      return null;
    }
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔁 Refresh user data dari token
  const refreshUser = async (currentToken = token) => {
    if (!currentToken) return;
    try {
      const res = await fetch(`${API_URL}/user`, {
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        localStorage.setItem('user', JSON.stringify(data));
      } else {
        logout();
      }
    } catch (err) {
      console.error('❌ Gagal refresh user:', err);
    }
  };

  // 🧠 Verifikasi token setiap kali token berubah
  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_URL}/user`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });
        const data = await res.json();

        if (res.ok) { 
          setUser(data);
          localStorage.setItem('user', JSON.stringify(data));
        } else {
          logout();
        }
      } catch (err) {
        console.error('❌ Gagal verifikasi token:', err);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    verifyToken();
  }, [token]); // ← ubah: sebelumnya hanya [], sekarang tergantung token

  // 🔐 Login
  const login = async (email, password) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login gagal');

      // ✅ Deteksi apakah backend kirim data.user atau tidak
      const userData = data.user
        ? data.user
        : {
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
        };

      // Simpan token & user ke localStorage dan state
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('user', JSON.stringify(userData));
      setToken(data.token);
      setUser(userData);

      console.log('✅ Login berhasil, user:', userData);
      return userData;
    } catch (err) {
      console.error('❌ Login error:', err);
      setError('Email atau password salah.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };


  // 🚪 Logout
  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setError(null);
  };

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  });

  const value = {
    token,
    user,
    isLoading,
    error,
    setError,
    login,
    logout,
    refreshUser,
    getAuthHeaders,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
