import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const ModalStyles = () => (
  <style>{`
    .modal-overlay {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background-color: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background-color: white;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.3);
      width: 90%;
      max-width: 500px;
      position: relative;
      animation: fadeIn 0.3s ease-out;
    }

    .modal-close-btn {
      position: absolute;
      top: 15px; right: 15px;
      background: none; border: none;
      font-size: 2rem; color: #aaa; cursor: pointer;
    }
    .modal-close-btn:hover { color: #333; }

    .modal-product-image {
      width: 100%;
      height: 250px;
      object-fit: cover;
      border-radius: 8px;
      margin-bottom: 20px;
    }

    .modal-product-price {
      font-size: 1.5rem;
      font-weight: bold;
      color: #1abc9c;
      margin-bottom: 25px;
    }

    .modifiers-group {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 20px;
    }

    .modifier-item {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .modifier-item label {
      font-weight: 500;
      color: #333;
      cursor: pointer;
    }

    .modifier-item input[type="checkbox"] {
      width: 18px;
      height: 18px;
      accent-color: #1abc9c;
      cursor: pointer;
    }

    .btn-primary {
      width: 100%;
      padding: 12px 15px;
      font-size: 1rem;
      font-weight: 600;
      color: #fff;
      background-color: #1abc9c;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: background-color 0.2s;
    }
    .btn-primary:hover { background-color: #16a085; }
  `}</style>
);

function ProductModal({ product, onClose, addToCart }) {
  const [quantity, setQuantity] = useState(1);
  const [modifiers, setModifiers] = useState([]);
  const [selectedModifiers, setSelectedModifiers] = useState([]);
  const token = localStorage.getItem("authToken");

  // Ambil daftar modifier dari API
  useEffect(() => {
    if (!token || !product?.id) return;

    const fetchModifiers = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/api/admin/products/${product.id}/modifiers`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );
        setModifiers(res.data.data || []);
      } catch (err) {
        console.error("Gagal memuat modifiers:", err);
        toast.error("Gagal memuat modifiers");
        setModifiers([]);
      }
    };

    fetchModifiers();
  }, [product?.id, token]);

  // Toggle pilih modifier
  const toggleModifier = (modifier) => {
    setSelectedModifiers((prev) => {
      const exists = prev.find((m) => m.id === modifier.id);
      if (exists) {
        return prev.filter((m) => m.id !== modifier.id);
      } else {
        return [...prev, { id: modifier.id }];
      }
    });
  };

  // Kirim ke backend
  const handleAddToCart = () => {
    const payload = {
      product_id: product?.id || product?.product_id,
      quantity,
      modifiers: selectedModifiers, // bentuk [{ id: 1 }, { id: 2 }]
    };

    console.log("Payload dikirim:", payload);

    if (!payload.product_id) {
      toast.error("Produk tidak valid: ID tidak ditemukan!");
      return;
    }

    if (addToCart) addToCart(payload);
    onClose();
  };

  // 🔧 Tentukan URL gambar produk secara otomatis
  const imageUrl = product?.img_url
  return (
    <>
      <ModalStyles />
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close-btn" onClick={onClose}>
            &times;
          </button>

          {/* ✅ Tampilkan gambar dari database */}
          <img
            src={imageUrl}
            alt={product?.name || "Produk"}
            className="modal-product-image"
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/500x250?text=No+Image";
            }}
          />

          <h2>{product?.name}</h2>
          <p>{product?.description}</p>

          <p className="modal-product-price">
            {product?.price?.toLocaleString("id-ID", {
              style: "currency",
              currency: "IDR",
            })}
          </p>

          {modifiers.length > 0 && (
            <div className="modifiers-group">
              {modifiers.map((mod) => (
                <div key={mod.id} className="modifier-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={!!selectedModifiers.find((m) => m.id === mod.id)}
                      onChange={() => toggleModifier(mod)}
                    />
                    {` ${mod.name} (+${mod.price.toLocaleString("id-ID", {
                      style: "currency",
                      currency: "IDR",
                    })})`}
                  </label>
                </div>
              ))}
            </div>
          )}

          <div className="modifiers-group">
            <div>
              <label htmlFor="quantity">Jumlah:</label>
              <input
                type="number"
                id="quantity"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            </div>
          </div>

          <button className="btn-primary" onClick={handleAddToCart}>
            Tambah ke Keranjang
          </button>
        </div>
      </div>
    </>
  );
}

export default ProductModal;
