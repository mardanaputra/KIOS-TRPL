// src/components/confirmDeleteToast.jsx
import toast from "react-hot-toast";

/**
 * Fungsi reusable untuk konfirmasi delete + toast
 * @param {Function} onConfirm - fungsi yang dijalankan kalau user menekan "OK"
 */
export function confirmDeleteToast(onConfirm) {
  const confirmDelete = window.confirm("Apakah kamu yakin ingin menghapus produk ini?");
  if (!confirmDelete) return;

  try {
    onConfirm();
    toast.success("Produk berhasil dihapus!");
  } catch (error) {
    toast.error("Terjadi kesalahan saat menghapus produk.");
  }
}
