import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Spinner, formatCurrency } from '../../utils/Utils.jsx'; 
import { API_URL } from '../../main.jsx';

/**
 * ========================================
 * KOMPONEN HALAMAN DASHBOARD ADMIN
 * ========================================
 * * Logika dashboard hampir sama, tapi mengambil
 * 'user', 'token', dan 'logout' dari AuthContext.
 */
export default function DashboardPage() {
    const { user, token, logout } = useAuth(); // <-- Ambil dari context

    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fungsi untuk mengambil data transaksi
    const fetchTransactions = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(`${API_URL}/admin/transactions`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`, // <-- Token dari context
                },
            });

            if (!response.ok) {
                if (response.status === 401) {
                    logout(); // Token tidak valid, logout paksa
                }
                throw new Error('Gagal mengambil data transaksi. Sesi Anda mungkin telah berakhir.');
            }

            const data = await response.json();
            setTransactions(data.data); // data.data karena kita pakai pagination

        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [token, logout]);

    // Ambil data saat komponen dimuat
    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    // Fungsi untuk menampilkan konten utama
    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="py-20">
                    <Spinner />
                </div>
            );
        }

        if (error) {
            return (
                <div className="p-4 text-center text-red-800 bg-red-100 rounded-lg">
                    {error}
                    {error.includes('Sesi') && (
                        <button onClick={logout} className="ml-2 px-2 py-1 text-sm font-medium text-white bg-red-600 rounded-lg">
                            Login Ulang
                        </button>
                    )}
                </div>
            );
        }

        if (transactions.length === 0) {
            return (
                <div className="p-4 text-center text-gray-500 bg-gray-50 rounded-lg">
                    Belum ada data transaksi yang ditemukan.
                </div>
            );
        }

        // Tampilkan tabel jika ada data
        return (
            <div className="overflow-x-auto bg-white rounded-xl shadow-md">
                <table className="w-full text-left table-auto">
                    <thead className="bg-gray-200">
                        <tr>
                            <th className="px-4 py-3 font-semibold text-gray-700">ID</th>
                            <th className="px-4 py-3 font-semibold text-gray-700">Member</th>
                            <th className="px-4 py-3 font-semibold text-gray-700">Total</th>
                            <th className="px-4 py-3 font-semibold text-gray-700">Status</th>
                            <th className="px-4 py-3 font-semibold text-gray-700">Metode Bayar</th>
                            <th className="px-4 py-3 font-semibold text-gray-700">Tanggal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map((tx) => (
                            <tr key={tx.id} className="border-b hover:bg-gray-50">
                                <td className="px-4 py-3">{tx.id}</td>
                                <td className="px-4 py-3">{tx.member?.name || 'N/A'}</td>
                                <td className="px-4 py-3">{formatCurrency(tx.total_amount)}</td>
                                <td className="px-4 py-3">
                                    <span
                                        className={`px-2 py-1 text-xs font-semibold rounded-full ${tx.status === 'completed'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                            }`}
                                    >
                                        {tx.status}
                                    </span>
                                </td>
                                <td className="px-4 py-3">{tx.payment_method}</td>
                                <td className="px-4 py-3">
                                    {new Date(tx.created_at).toLocaleString('id-ID')}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header Halaman */}
            <header className="sticky top-0 z-10 bg-white shadow-md">
                <div className="container px-4 py-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-bold text-gray-900">
                            Admin Dashboard
                        </h1>
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-600">
                                Halo, <span className="font-medium">{user.name}</span>
                            </span>
                            <button
                                onClick={logout} // <-- Gunakan fungsi logout dari context
                                className="px-3 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Konten Utama */}
            <main>
                <div className="container py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-800">
                            Daftar Transaksi
                        </h2>
                        <button
                            onClick={fetchTransactions} // Tombol refresh
                            className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700 disabled:bg-gray-400"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Memuat...' : 'Refresh Data'}
                        </button>
                    </div>

                    {/* Ini adalah tempat tabel transaksi akan muncul */}
                    {renderContent()}
                </div>
            </main>
        </div>
    );
}
