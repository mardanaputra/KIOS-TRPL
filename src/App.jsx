import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import ProtectedAdminRoute from './routes/ProtectedAdminRoute.jsx';
import LoginPage from './pages/adminpages/loginpage.jsx';
import DashboardPage from './pages/backpages/DashboardPage.jsx';
import UnauthorizedPage from './pages/UnauthorizedPage';
import RegisterPage from './pages/adminpages/RegisterPage.jsx';
import AdminDashboard from './pages/backpages/TransactionsPages.jsx';
import ProductForm from './pages/backpages/ProductForm.jsx';
import { ProductProvider } from './utils/ProductContext.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import ProductEdit from './pages/backpages/ProductEdit.jsx';
import ProductAdmin from './pages/backpages/ProductAdmin.jsx';
import DashboardUser from './pages/frontpages/DashboardUser.jsx';
import UserLayout from './layouts/UserLayout.jsx';


/**
 * ========================================
 * KOMPONEN UTAMA (APP)
 * ========================================
 * * File App.jsx sekarang HANYA bertanggung jawab untuk routing.
 * Semua logika state (token, user) sudah dipindah ke AuthContext.
 */

export default function App() {
  return (
    <ProductProvider>
      <Routes>
        {/* ✅ Redirect root ke /login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Rute Publik */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* ✅ Rute Proteksi User */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <UserLayout />
            </ProtectedRoute>
          }
        >
          {/* Halaman default di dalam layout User */}
          <Route index element={<DashboardUser />} />
        </Route>


        {/* Rute Proteksi Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        >
          <Route path="transactions" element={<AdminDashboard />} />
          <Route path="products/add" element={<ProductForm />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="products" element={<ProductAdmin />} />
          <Route path="products/edit/:id" element={<ProductEdit />} />
        </Route>

        {/* Fallback: jika path tidak dikenal */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </ProductProvider>
  );
}
