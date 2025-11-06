import React, { useState } from "react";
import axios from "axios";

function CheckoutButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleCheckout = async () => {
    setLoading(true);
    setMessage("");
    const token = localStorage.getItem("authToken");

    try {
      const response = await axios.post(
        "http://localhost:8000/api/checkout",
        { payment_method: "cash" }, // bisa diganti nanti jadi form pilih payment
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setMessage("✅ Checkout berhasil!");
      console.log("Transaksi:", response.data);
    } catch (error) {
      console.error("Checkout gagal:", error);
      setMessage("❌ Checkout gagal, coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleCheckout}
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        {loading ? "Memproses..." : "Checkout Sekarang"}
      </button>
      {message && <p className="mt-2">{message}</p>}
    </div>
  );
}

export default CheckoutButton;
