// src/routes/ProtectedRoute.jsx
import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Spinner } from '../utils/Utils.jsx';

export default function ProtectedRoute({ children }) {
  const { user, token, isLoading, refreshUser } = useAuth();

  useEffect(() => {
    if (!user && token) {
      refreshUser();
    }
  }, [user, token]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return children; // ✅ semua user login bisa masuk
}
