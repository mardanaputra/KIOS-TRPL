import React, { useState, useEffect } from "react";
// import { useProducts } from "../../utils/ProductContext"; // Perbaikan: Dihapus sementara
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext.jsx";


// --- PERBAIKAN SEMENTARA ---
// Mock 'useProducts' agar kode bisa berjalan
const useProducts = () => ({
  addProduct: {
    mutateAsync: async (data) => {
      // Ini hanya simulasi, ganti dengan implementasi Anda
      console.log("Simulating product add:", Object.fromEntries(data.entries()));
      // simulasi sukses
      return Promise.resolve();
      // simulasi error validasi
      // return Promise.reject({ response: { status: 422, data: { errors: { name: ["Nama tidak boleh kosong"] } } } }); 
    },
  },
});
// --------------------------


export default function ProductForm() {
  const { addProduct } = useProducts();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    category_id: "", // Ini sudah benar
    description: "",
    img: null,
  });
  const [errors, setErrors] = useState({});

  const { token } = useAuth(); // 2. Ambil 'token' dari AuthContext 


  // Ambil data kategori dari API
  useEffect(() => {
    const fetchCategories = async () => {
      // 3. Cek apakah 'token' dari Context sudah ada
      if (token) {
        try {
          const response = await axios.get('http://localhost:8000/api/admin/categories', {
            headers: {
              // 4. Gunakan 'token' dari Context
              'Authorization': `Bearer ${token}`
            }
          });
          setCategories(response.data.data);
        } catch (error) {
          console.error("Gagal mengambil kategori:", error);
        }
      }
    };

    fetchCategories();

  }, [token]); // 👈 5. Jadikan 'token' sebagai dependency

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  // Handler KHUSUS untuk input FILE
  const handleFileChange = (e) => {
    setFormData(prevData => ({
      ...prevData,
      img: e.target.files[0] // <-- Ambil file pertama
    }));
  };

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const dataToSubmit = new FormData();
    dataToSubmit.append('name', formData.name);
    dataToSubmit.append('price', formData.price);
    dataToSubmit.append('stock', formData.stock);
    dataToSubmit.append('category_id', formData.category_id);
    dataToSubmit.append('description', formData.description);
    if (formData.img) {
      dataToSubmit.append('img', formData.img);
    }

    try {
      const response = await axios.post(

        // 👇👇 UBAH BARIS INI 👇👇
        'http://localhost:8000/api/admin/products', // <-- TAMBAHKAN /admin

        dataToSubmit,
        {
          headers: {
            'Authorization': `Bearer ${token}`
            // Content-Type tidak perlu di-set untuk FormData
          }
        }
      );

      console.log("Produk berhasil disimpan:", response.data);

      // TODO: Reset form atau navigasi ke halaman produk
      toast.success("✅ Produk berhasil ditambahkan!");
      navigate("/admin/products");

    } catch (error) {
      console.error("GAGAL menyimpan produk:", error);
      if (error.response) {
        // Periksa tab Network untuk error 422 (Validasi)
        console.error("Data Error:", error.response.data);

        if (error.response.status === 422) {
          setErrors(error.response.data.errors || {});
          toast.error("⚠ Periksa kembali data yang dimasukkan.");
        }
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto bg-white shadow-md rounded-2xl p-6 space-y-4"
    >
      <h2 className="text-xl font-semibold text-gray-700 mb-4 border-b pb-2">
        Tambah Produk
      </h2>

      {/* Nama Produk */}
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-600 mb-1">
          Nama Produk
        </label>
        <input
          name="name"
          placeholder="Nama Produk"
          onChange={handleChange}
          value={formData.name}
          className={`border rounded-md p-2 w-full ${errors.name ? "border-red-500" : "border-gray-300"
            }`}
        />
        {errors.name && (
          <p className="text-red-500 text-sm mt-1">{errors.name[0]}</p>
        )}
      </div>

      {/* Dropdown Kategori */}
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-600 mb-1">
          Kategori
        </label>
        <select
          name="category_id" // <-- 1. DIUBAH: dari 'category' ke 'category_id'
          value={formData.category_id} // <-- 2. DIUBAH: dari 'formData.category'
          onChange={handleChange}
          className={`border rounded-md p-2 w-full ${errors.category_id ? "border-red-500" : "border-gray-300"
            }`}
        >
          <option value="">-- Pilih Kategori --</option>
          {categories.map((cat) => (
            // 3. DIUBAH: 'cat.id' menjadi 'cat.category_id'
            <option key={cat.category_id} value={cat.category_id}>
              {/* 4. DIUBAH: 'cat.name' menjadi 'cat.category' */}
              {cat.category}
            </option>
          ))}
        </select>
        {errors.category_id && (
          <p className="text-red-500 text-sm mt-1">
            {errors.category_id[0]}
          </p>
        )}
      </div>

      {/* Harga */}
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-600 mb-1">Harga</label>
        <input
          name="price"
          type="number"
          placeholder="Harga Produk"
          onChange={handleChange}
          className={`border rounded-md p-2 w-full ${errors.price ? "border-red-500" : "border-gray-300"
            }`}
        />
        {errors.price && (
          <p className="text-red-500 text-sm mt-1">{errors.price[0]}</p>
        )}
      </div>

      {/* Stok */}
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-600 mb-1">Stok</label>
        <input
          name="stock"
          type="number"
          placeholder="Jumlah Stok"
          onChange={handleChange}
          className={`border rounded-md p-2 w-full ${errors.stock ? "border-red-500" : "border-gray-300"
            }`}
        />
        {errors.stock && (
          <p className="text-red-500 text-sm mt-1">{errors.stock[0]}</p>
        )}
      </div>

      {/* Deskripsi */}
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-600 mb-1">
          Deskripsi
        </label>
        <textarea
          name="description"
          placeholder="Tuliskan deskripsi produk"
          onChange={handleChange}
          rows="3"
          className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
        />
      </div>

      {/* Gambar Produk */}
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-600 mb-1">
          Gambar Produk
        </label>
        <input
          name="img"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="border border-gray-300 rounded-lg p-2 bg-gray-50 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-600 hover:file:bg-blue-200"
        />
        {errors.img && (
          <p className="text-red-500 text-sm mt-1">{errors.img[0]}</p>
        )}
      </div>

      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition duration-200"
      >
        Simpan Produk
      </button>
    </form>
  );
}
