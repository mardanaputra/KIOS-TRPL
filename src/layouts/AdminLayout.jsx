import React from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-gray-800">Admin Panel</h1>
          {user && <p className="text-sm text-gray-500">{user.email}</p>}
        </div>
        <nav className="p-4 space-y-2">
          <Link
            to="/admin/dashboard"
            className="block px-4 py-2 rounded hover:bg-blue-100"
          >
            Dashboard
          </Link>
          <Link
            to="/admin/products/add"
            className="block px-4 py-2 rounded hover:bg-blue-100"
          >
            Tambah Produk
          </Link>

          <Link
            to="/admin/transactions"
            className="block px-4 py-2 rounded hover:bg-blue-100"
          >
            Transaksi
          </Link>

          <Link
            to="/admin/products"
            className="block px-4 py-2 rounded hover:bg-blue-100"
          >
            Daftar Produk
          </Link>
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 rounded hover:bg-red-100 text-red-600 font-medium"
          >
            Logout
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6">
        <Outlet /> {/* Render halaman child sesuai route */}
      </main>
    </div>
  );
}
