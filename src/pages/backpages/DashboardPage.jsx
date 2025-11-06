import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { Spinner } from "../../utils/Utils.jsx";
import { API_URL } from "../../main.jsx";

/**
 * ========================================
 * HALAMAN DASHBOARD ADMIN
 * ========================================
 * Sekarang hanya menampilkan ringkasan data (statistik).
 */
export default function DashboardPage() {
    const { user, token, logout } = useAuth();

    // 🧩 STATE UTAMA
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalTransactions: 0,
        totalMembers: 0,
        totalLowStock: 0,
    });
    const [isStatsLoading, setIsStatsLoading] = useState(true);

    // 🧠 Ambil data statistik (total produk, member, dsb)
    const fetchStats = useCallback(async () => {
        setIsStatsLoading(true);
        try {
            const response = await fetch(`${API_URL}/admin/dashboard-stats`, {
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error("Gagal mengambil data statistik dashboard.");
            }

            const data = await response.json();

            // ✅ Akses ke data.data sesuai struktur JSON dari backend
            setStats({
                totalProducts: data.data.total_products ?? 0,
                totalTransactions: data.data.transactions_this_month ?? 0,
                totalMembers: data.data.total_members ?? 0,
                totalLowStock: data.data.total_stock ?? 0,
            });
        } catch (err) {
            console.error(err);
        } finally {
            setIsStatsLoading(false);
        }
    }, [token]);


    // 🔄 Load data saat pertama kali
    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    // 🧩 RENDER
    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="sticky top-0 z-10 bg-white shadow-md">
                <div className="container px-4 py-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-600">
                                Halo, <span className="font-medium">{user.name}</span>
                            </span>
                            <button
                                onClick={logout}
                                className="px-3 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Konten */}
            <main>
                <div className="container py-8 mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-8">
                    {/* 🔹 Ringkasan Statistik */}
                    <section>
                        <h2 className="text-xl font-semibold mb-4 text-gray-800">
                            Ringkasan Data
                        </h2>
                        {isStatsLoading ? (
                            <Spinner />
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="bg-white p-5 rounded-xl shadow">
                                    <p className="text-sm text-gray-500">Total Produk</p>
                                    <h3 className="text-3xl font-bold text-gray-800">
                                        {stats.totalProducts}
                                    </h3>
                                </div>
                                <div className="bg-white p-5 rounded-xl shadow">
                                    <p className="text-sm text-gray-500">Transaksi Bulan Ini</p>
                                    <h3 className="text-3xl font-bold text-gray-800">
                                        {stats.totalTransactions}
                                    </h3>
                                </div>
                                <div className="bg-white p-5 rounded-xl shadow">
                                    <p className="text-sm text-gray-500">Jumlah Member</p>
                                    <h3 className="text-3xl font-bold text-gray-800">
                                        {stats.totalMembers}
                                    </h3>
                                </div>
                                <div className="bg-white p-5 rounded-xl shadow">
                                    <p className="text-sm text-gray-500">Produk Stok Menipis</p>
                                    <h3 className="text-3xl font-bold text-gray-800">
                                        {stats.totalLowStock}
                                    </h3>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}
