// src/pages/frontpages/DashboardUser.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import ProductModal from "../../components/ProductModal";
import { useOutletContext } from "react-router-dom";

const DashboardUser = () => {
    const { searchTerm, filterType, cart, setCart } = useOutletContext(); // Ambil dari UserLayout
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    // ✅ Ambil token dari localStorage
    const token = localStorage.getItem("authToken");

    // Ambil produk dari API
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await axios.get("http://localhost:8000/api/products");
                const result = Array.isArray(response.data)
                    ? response.data
                    : response.data.data;
                setProducts(result || []);
            } catch (error) {
                console.error("Gagal mengambil data produk:", error);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    // Filter produk berdasarkan searchTerm & filterType
    useEffect(() => {
        let filtered = products;

        if (filterType !== "all" && filterType !== "All") {
            filtered = filtered.filter((p) => p.category?.name === filterType);
        }

        if (searchTerm) {
            filtered = filtered.filter((p) =>
                p.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredProducts(filtered);
    }, [searchTerm, filterType, products]);

    // ✅ Tambah ke keranjang
    const handleAddToCart = async (payload) => {
        try {
            const token = localStorage.getItem("authToken");

            if (!token) {
                toast.error("Anda harus login terlebih dahulu!");
                return;
            }

            console.log("Payload dikirim:", payload); // <-- cek di console, pastikan ada product_id

            const response = await axios.post(
                "http://localhost:8000/api/cart/add",
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                }
            );

            toast.success("Produk ditambahkan ke keranjang!");
            console.log("Respon:", response.data);
        } catch (err) {
            console.error("Error response:", err.response?.data || err);
            toast.error("Gagal menambahkan ke keranjang");
        }
    };



    return (
        <div className="min-h-screen bg-linear-to-b from-white to-blue-50 py-12 px-6 md:px-12">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-blue-700 mb-3">
                        Daftar Produk
                    </h1>
                    <p className="text-blue-500 text-lg">
                        Temukan produk terbaik untuk Anda 💙
                    </p>
                </div>

                {/* Grid Produk */}
                {loading ? (
                    <p className="text-center text-blue-500">Memuat produk...</p>
                ) : filteredProducts.length === 0 ? (
                    <p className="text-center text-gray-500">Tidak ada produk ditemukan.</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {filteredProducts.map((product) => (
                            <div
                                key={product.id}
                                onClick={() => setSelectedProduct(product)}
                                className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-2 transform transition-all duration-300 cursor-pointer border border-blue-100"
                            >
                                {/* Gambar */}
                                <div className="relative w-full h-56 overflow-hidden">
                                    <img
                                        src={product.img_url}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                                    />
                                    <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-all"></div>
                                </div>

                                {/* Konten */}
                                <div className="p-5 flex flex-col justify-between h-44">
                                    <h3 className="text-lg font-semibold text-blue-900 truncate">
                                        {product.name}
                                    </h3>

                                    <p className="text-xl font-bold text-blue-600">
                                        {product.price?.toLocaleString("id-ID", {
                                            style: "currency",
                                            currency: "IDR",
                                        })}
                                    </p>

                                    <button
                                        onClick={() => setSelectedProduct(product)}
                                        className="mt-3 bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 active:scale-95 transition-all"
                                    >
                                        Pesan Sekarang
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ✅ Modal Produk */}
            {selectedProduct && (
                <ProductModal
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    addToCart={handleAddToCart}
                />
            )}
        </div>
    );
};

export default DashboardUser;
