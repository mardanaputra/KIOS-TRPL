import React, { useState } from "react";
import { Link } from "react-router-dom";
import { confirmDeleteToast } from "../../components/confirmDeleteToast";
import { useProducts } from "../../utils/ProductContext";
import toast from "react-hot-toast";
import ModifierModal from "../../components/ModifierModal";

export default function ProductAdmin() {
  const { products, isLoading, isError, deleteProduct } = useProducts();
  const [selectedProduct, setSelectedProduct] = useState(null);

  if (isLoading)
    return (
      <div className="p-6 text-center text-gray-400">
        <p>Loading products...</p>
      </div>
    );
  if (isError)
    return (
      <div className="p-6 text-center text-red-400">
        <p>Error loading products.</p>
      </div>
    );

  const handleDelete = (id) => {
    confirmDeleteToast(async () => {
      await deleteProduct.mutateAsync(id);
      toast.success("Produk berhasil dihapus!");
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white border border-gray-200 rounded-xl p-6 shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Produk</h1>
          <Link
            to="/admin/products/add"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg shadow transition"
          >
            + Tambah Produk
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                {["#", "Image", "Nama", "Harga", "Stok", "Aksi"].map((th) => (
                  <th
                    key={th}
                    className="p-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                  >
                    {th}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products?.map((p, index) => (
                <tr key={p.id} className="hover:bg-gray-50 transition">
                  <td className="p-4 text-sm text-gray-600">{index + 1}</td>
                  <td className="p-4">
                    <img
                      src={p.img_url || "/placeholder.png"}
                      alt={p.name}
                      className="w-14 h-14 object-cover rounded-md ring-1 ring-gray-200"
                    />
                  </td>
                  <td className="p-4 text-gray-800 text-sm">
                    {p.name}
                    <div className="text-gray-500 text-xs">
                      #{p.category?.name || "Uncategorized"}
                    </div>
                  </td>
                  <td className="p-4 text-gray-800 text-sm">Rp {p.price}</td>
                  <td className="p-4 text-gray-800 text-sm">{p.stock}</td>
                  <td className="p-4 flex flex-wrap gap-2 items-center">
                    <Link
                      to={`/admin/products/edit/${p.id}`}
                      className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => setSelectedProduct(p)}
                      className="text-indigo-600 hover:text-indigo-500 text-sm font-medium"
                    >
                      Add Item
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-red-600 hover:text-red-500 text-sm font-medium"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal modifiers */}
      {selectedProduct && (
        <ModifierModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
