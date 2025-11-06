import React from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * ========================================
 * KOMPONEN HALAMAN AKSES DITOLAK
 * ========================================
 */
export default function UnauthorizedPage() {
    const { logout } = useAuth();

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
            <h2 className="text-2xl font-bold text-red-600">Akses Ditolak</h2>
            <p className="mt-2 text-gray-700">Halaman ini hanya untuk Admin.</p>
            <button
                onClick={logout}
                className="mt-6 px-4 py-2 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
                Login dengan Akun Lain
            </button>
        </div>
    );
}
