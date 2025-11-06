import React, { useState, useEffect, useRef } from "react";
// 1. DIPERBAIKI: Path ke 'context'
import { useProducts } from "../../utils/ProductContext";
import { useAuth } from "../../context/AuthContext"; // 2. DI-TAMBAHKAN: Butuh token
import toast from "react-hot-toast";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios"; // 3. DI-TAMBAHKAN: Butuh axios

export default function ProductEdit() {
  const { id } = useParams();
  const { updateProduct, getProductById } = useProducts();
  const { token } = useAuth(); // 4. DI-TAMBAHKAN: Ambil token
  const navigate = useNavigate();

  // State untuk form
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    category_id: "", // Dikosongkan, akan diisi dari fetch
    description: "",
    img: null, // Akan diisi URL (string) atau File (object)
  });
  const [errors, setErrors] = useState({});

  // State terpisah untuk Kategori (dropdown) dan Pratinjau Gambar
  const [categories, setCategories] = useState([]);
  const [previewUrl, setPreviewUrl] = useState(null); // 5. DI-TAMBAHKAN: State untuk pratinjau
  const objectUrlRef = useRef(null); // Untuk membersihkan object URL

  // EFEK 1: Ambil data produk yang akan di-edit
  useEffect(() => {
    // Pastikan getProductById adalah fungsi sebelum memanggilnya
    if (typeof getProductById !== "function") {
      toast.error("Fungsi getProductById tidak ditemukan di context.");
      return;
    }
    const fetchProduct = async () => {
      try {
        const res = await getProductById(id);
        setFormData({
          name: res.name || "",
          price: res.price || "",
          stock: res.stock || "",
          description: res.description || "",
          category_id: res.category_id || "",
          img: res.img_url || null, // Simpan URL asli
        });
        // 6. DI-TAMBAHKAN: Set pratinjau awal dengan URL dari database
        setPreviewUrl(res.img_url || null);
      } catch (err) {
        toast.error("Gagal memuat data produk.");
      }
    };
    fetchProduct();
  }, [id, getProductById]);

  // EFEK 2: Ambil data kategori untuk dropdown (Sama seperti ProductForm)
  useEffect(() => {
    const fetchCategories = async () => {
      if (token) {
        try {
          const response = await axios.get(
            // Ganti URL ini jika base URL Anda berbeda
            "http://127.0.0.1:8000/api/admin/categories", 
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setCategories(response.data.data);
        } catch (error) {
          console.error("Gagal mengambil kategori:", error);
        }
      }
    };
    fetchCategories();
  }, [token]); // Dijalankan saat token tersedia

  // EFEK 3: Bersihkan Object URL dari memori saat unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  // 7. DIPERBAIKI: Handler untuk input TEKS (terpisah)
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // 8. DIPERBAIKI: Handler KHUSUS untuk input FILE (Pratinjau)
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // 1. Update formData dengan File object
      setFormData((prevData) => ({
        ...prevData,
        img: file,
      }));

      // 2. Bersihkan pratinjau lama (jika ada)
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }

      // 3. Buat URL lokal baru untuk pratinjau
      const newPreviewUrl = URL.createObjectURL(file);
      setPreviewUrl(newPreviewUrl);
      objectUrlRef.current = newPreviewUrl; // Simpan untuk dibersihkan nanti
    }
  };

  // Handler untuk submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    const data = new FormData();

    // Append semua data
    data.append("name", formData.name);
    data.append("price", formData.price);
    data.append("stock", formData.stock);
    data.append("category_id", formData.category_id);
    data.append("description", formData.description);
    data.append("_method", "PUT"); // Beri tahu Laravel ini method PUT

    // Logika cerdas Anda: hanya append gambar jika itu file baru (bukan string URL)
    if (formData.img && typeof formData.img !== "string") {
      data.append("img", formData.img);
    }

    try {
      // 9. DIPERBAIKI: Panggil mutasi dengan .mutateAsync()
      //    Kita kirim objek { id, formData } sesuai setup di context
      const response = await updateProduct.mutateAsync({
        id: id,
        formData: data,
      });

      // Pengecekan status mungkin tidak diperlukan jika react-query menangani error
      // if (response.status === 200) { // 'response' di sini adalah dari 'apiClient'
      //   toast.success("Produk berhasil diperbarui!");
      //   navigate("/admin/dashboard"); // Arahkan ke dashboard (atau daftar produk)
      // }
      // 'onSuccess' di ProductContext akan menangani toast sukses
       navigate("/admin/products"); // Langsung navigasi

    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors);
        toast.error("Periksa kembali data yang dimasukkan.");
      } else {
        toast.error("Gagal menyimpan produk.");
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto bg-white shadow-md rounded-2xl p-6 space-y-4"
    >
      <h2 className="text-xl font-semibold text-gray-700 mb-4 border-b pb-2">
        Edit Produk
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
          className={`border rounded-md p-2 w-full ${
            errors.name ? "border-red-500" : "border-gray-300"
          }`}
        />
        {errors.name && (
          <p className="text-red-500 text-sm mt-1">{errors.name[0]}</p>
        )}
      </div>

      {/* 10. DIPERBAIKI: Input Kategori (Dropdown) */}
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-600 mb-1">
          Kategori
        </label>
        <select
          name="category_id"
          value={formData.category_id}
          onChange={handleChange}
          className={`border rounded-md p-2 w-full ${
            errors.category_id ? "border-red-500" : "border-gray-300"
          }`}
        >
          <option value="">-- Pilih Kategori --</option>
          {categories.map((cat) => (
            <option key={cat.category_id} value={cat.category_id}>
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
          value={formData.price}
          className={`border rounded-md p-2 w-full ${
            errors.price ? "border-red-500" : "border-gray-300"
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
          value={formData.stock}
          className={`border rounded-md p-2 w-full ${
            errors.stock ? "border-red-500" : "border-gray-300"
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
          value={formData.description}
          rows="3"
          className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
        />
      </div>

      {/* 11. DIPERBAIKI: Pratinjau Gambar */}
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-600 mb-1">
          Pratinjau Gambar
        </label>
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Pratinjau"
            className="mt-2 w-full h-48 object-cover rounded-md"
          />
        ) : (
          <div className="mt-2 w-full h-48 bg-gray-100 rounded-md flex items-center justify-center text-gray-400">
            Tidak ada gambar
          </div>
        )}
      </div>

      {/* 12. DIPERBAIKI: Input Gambar (file) */}
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-600 mb-1">
          Ubah Gambar Produk (Opsional)
        </label>
        <input
          name="img"
          type="file"
          accept="image/*"
          onChange={handleFileChange} // <-- Ganti ke handler file
          className="border border-gray-300 rounded-lg p-2 bg-gray-50 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-600 hover:file:bg-blue-200"
        />
        {errors.img && (
          <p className="text-red-500 text-sm mt-1">{errors.img[0]}</p>
        )}
      </div>

      <button
        type="submit"
        className="w-full cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition duration-200"
      >
        Simpan Perubahan
      </button>
    </form>
  );
}

