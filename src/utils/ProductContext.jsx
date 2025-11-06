import React, { createContext, useContext } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios"; // Kita akan gunakan axios langsung agar konsisten
import { useAuth } from "../context/AuthContext"; // <-- PERBAIKI INI
import toast from "react-hot-toast";

// Buat URL dasar API Anda
const API_BASE_URL = "http://127.0.0.1:8000/api/admin";

// Buat konteks
const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
    const queryClient = useQueryClient();
    const { token } = useAuth(); // <-- 2. Dapatkan token dari AuthContext

    // --- FUNGSI HELPER UNTUK HEADERS ---
    // Ini adalah headers untuk request JSON biasa
    const getAuthHeaders = () => ({
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
        }
    });

    // Ini adalah headers untuk request FormData (file upload)
    const getAuthHeadersForm = () => ({
        headers: {
            'Authorization': `Bearer ${token}`,
            // JANGAN tambahkan 'Content-Type', biarkan browser menanganinya
        }
    });


    // --- GET ALL PRODUCTS (QUERY) ---
    const { data: products, isLoading, isError } = useQuery({
        queryKey: ["products"],
        queryFn: async () => {
            const res = await axios.get(`${API_BASE_URL}/products`, getAuthHeaders());
            return res.data.data;
        },
        enabled: !!token, // <-- Hanya jalankan query jika token sudah ada
    });

    // --- GET PRODUCT BY ID (FUNCTION) ---
    const getProductById = async (id) => {
        // (Anda bisa ubah ini jadi useQuery di halaman detail jika perlu)
        const res = await axios.get(`${API_BASE_URL}/products/${id}`, getAuthHeaders());
        return res.data.data;
    };

    // --- ADD PRODUCT (MUTATION) ---
    const addProduct = useMutation({
        mutationFn: async (formData) => {
            // formData sudah berupa FormData dari form
            const response = await axios.post(
                `${API_BASE_URL}/products`,
                formData,
                getAuthHeadersForm() // <-- Gunakan headers untuk form
            );
            return response;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(["products"]);
            toast.success("Produk berhasil ditambahkan!");
        },
        onError: (error) => {
            console.error("Add Product Error:", error.response?.data);
            toast.error(error.response?.data?.message || "Gagal menambahkan produk.");
            throw error;
        }
    });

    // --- UPDATE PRODUCT (MUTATION) ---
    const updateProduct = useMutation({
        mutationFn: async ({ id, formData }) => {
            // Tambahkan method PUT untuk Laravel
            formData.append("_method", "PUT");

            const response = await axios.post(
                `${API_BASE_URL}/products/${id}`, // POST, tapi dengan _method=PUT
                formData,
                getAuthHeadersForm() // <-- Gunakan headers untuk form
            );
            return response;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries(["products"]);
            queryClient.invalidateQueries(["product", variables.id]); // Invalidate detail
            toast.success("Produk berhasil diperbarui!");
        },
        onError: (error) => {
            console.error("Update Product Error:", error.response?.data);
            toast.error(error.response?.data?.message || "Gagal memperbarui produk.");
            throw error;
        }
    });

    // --- DELETE PRODUCT (MUTATION) ---
    // Ini adalah perbaikan utama untuk error Anda
    const deleteProduct = useMutation({
        mutationFn: async (productId) => {
            const response = await axios.delete(
                `${API_BASE_URL}/products/${productId}`,
                getAuthHeaders() // <-- Gunakan headers JSON biasa
            );
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(["products"]);
            toast.success("Produk berhasil dihapus!");
        },
        onError: (error) => {
            console.error("Delete Product Error:", error.response?.data);
            toast.error(error.response?.data?.message || "Gagal menghapus produk.");
            throw error;
        }
    });

    // Export PROVIDER
    return (
        <ProductContext.Provider
            value={{
                products,
                isLoading,
                isError,
                getProductById,
                addProduct,      // <-- Sekarang ini adalah objek mutasi
                updateProduct,   // <-- Sekarang ini adalah objek mutasi
                deleteProduct,   // <-- Sekarang ini adalah objek mutasi
            }}
        >
            {children}
        </ProductContext.Provider>
    );
};

export const useProducts = () => useContext(ProductContext);
