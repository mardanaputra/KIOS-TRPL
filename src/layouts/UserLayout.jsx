// src/layouts/UserLayout.jsx
import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { Toaster } from 'react-hot-toast'; // ✅ Tambahkan untuk notifikasi

function UserLayout() {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [categories, setCategories] = useState([]);
    const [cart, setCart] = useState({ items: [] });

    // ✅ Ambil kategori dari backend
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await axios.get('http://localhost:8000/api/categories');
                const result = response.data?.data;

                // Pastikan hasilnya berupa array
                setCategories([{ category: 'All' }, ...(Array.isArray(result) ? result : [])]);
            } catch (err) {
                console.error('Gagal ambil kategori:', err);
                setCategories([{ category: 'All' }]);
            }
        };

        fetchCategories();
    }, []);

    // ✅ Ambil cart dari backend jika user sudah login
    useEffect(() => {
        const token = localStorage.getItem('authToken'); // Ambil token

        if (token) {
            const fetchCart = async () => {
                try {
                    const response = await axios.get('http://localhost:8000/api/cart', {
                        headers: { Authorization: `Bearer ${token}` },
                    });

                    // Simpan hasil cart ke state
                    setCart(response.data.data || { items: [] });
                } catch (err) {
                    console.error('Gagal ambil cart (token mungkin expired):', err);
                    setCart({ items: [] }); // Reset cart jika gagal
                }
            };

            fetchCart();
        } else {
            // Jika belum login, kosongkan cart
            setCart({ items: [] });
        }
    }, []);

    return (
        <>
            {/* ✅ Tambahkan toaster agar toast muncul di semua halaman user */}
            <Toaster position="top-right" reverseOrder={false} />

            {/* Navbar */}
            <Navbar
                onSearch={setSearchTerm}
                onFilter={setFilterType}
                categories={categories}
                cart={cart}
                setCart={setCart}
                cartCount={cart.items?.reduce((acc, item) => acc + item.quantity, 0) || 0}
            />

            {/* Konten utama halaman */}
            <main className="pt-16">
                <Outlet context={{ searchTerm, filterType, cart, setCart }} />
            </main>
        </>
    );
}

export default UserLayout;
