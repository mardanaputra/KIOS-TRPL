import React, { useState, useEffect } from "react";

export default function CheckoutModal({ isOpen, onClose, subtotal, onSubmit, isLoading }) {
    const [paymentMethod, setPaymentMethod] = useState("");
    const [showQRIS, setShowQRIS] = useState(false);

    // Ganti ini ke path gambar QRIS kamu
    const qrisImage = "/images/qris.png"; // contoh path publik di folder /public

    useEffect(() => {
        if (paymentMethod === "qris") {
            setShowQRIS(true);
            // otomatis konfirmasi setelah 2 detik tampil QRIS
            const timer = setTimeout(() => {
                onSubmit("qris");
            }, 2000);
            return () => clearTimeout(timer);
        } else {
            setShowQRIS(false);
        }
    }, [paymentMethod]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg w-96 p-6 relative">
                <h2 className="text-xl font-bold mb-4 text-center">Konfirmasi Checkout</h2>
                <p className="text-gray-700 mb-4 text-center">
                    Total yang harus dibayar:{" "}
                    <span className="text-green-600 font-semibold">
                        Rp{subtotal.toLocaleString()}
                    </span>
                </p>

                {!showQRIS ? (
                    <>
                        <label className="block text-gray-700 mb-2 font-medium">
                            Pilih metode pembayaran:
                        </label>
                        <select
                            className="w-full border border-gray-300 rounded-lg p-2 mb-4"
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                            <option value="">-- Pilih --</option>
                            <option value="cash">Cash</option>
                            <option value="qris">QRIS</option>
                            <option value="transfer">Transfer Bank</option>
                        </select>

                        <div className="flex justify-end gap-2">
                            <button
                                onClick={onClose}
                                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                            >
                                Batal
                            </button>
                            <button
                                disabled={!paymentMethod || isLoading}
                                onClick={() => onSubmit(paymentMethod)}
                                className={`px-4 py-2 rounded-lg text-white font-semibold transition ${!paymentMethod || isLoading
                                        ? "bg-gray-400 cursor-not-allowed"
                                        : "bg-blue-600 hover:bg-blue-500"
                                    }`}
                            >
                                {isLoading ? "Memproses..." : "Konfirmasi"}
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="text-center">
                        <p className="mb-2 text-gray-700">Silakan scan kode QRIS di bawah:</p>
                        <img
                            src={qrisImage}
                            alt="QRIS"
                            className="w-60 h-60 mx-auto mb-4 border border-gray-200 rounded-lg shadow"
                        />
                        <p className="text-sm text-green-700 font-medium">
                            Pembayaran QRIS sedang dikonfirmasi otomatis...
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
