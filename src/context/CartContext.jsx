// src/context/CartContext.jsx
import React, { createContext, useContext, useState } from 'react';

// 1. Buat Context
const CartContext = createContext();

// 2. Buat "Hook" custom untuk gampang dipakai
export const useCart = () => useContext(CartContext);

// 3. Buat "Provider" (pembungkus)
export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // Fungsi untuk menambah produk ke keranjang
  const addToCart = (product, modifiers) => {
    setCartItems(prevItems => {
      // Cek apakah item dengan modifier yang sama sudah ada
      const existingItem = prevItems.find(
        item => item.id === product.id && item.size === modifiers.size
      );

      if (existingItem) {
        // Jika ada, update jumlahnya
        return prevItems.map(item =>
          item.id === product.id && item.size === modifiers.size
            ? { ...item, quantity: item.quantity + modifiers.quantity }
            : item
        );
      } else {
        // Jika tidak, tambahkan sebagai item baru
        return [...prevItems, { ...product, ...modifiers }];
      }
    });
    console.log('Item added:', { ...product, ...modifiers });
  };

  // Fungsi untuk menghapus item
  const removeFromCart = (productId, size) => {
    setCartItems(prevItems => 
      prevItems.filter(item => !(item.id === productId && item.size === size))
    );
  };

  // Fungsi untuk menghitung total
  const getCartTotal = () => {
    return cartItems.reduce((total, item) => 
      total + (item.price * item.quantity), 0)
      .toLocaleString('id-ID', { style: 'currency', currency: 'IDR' });
  };

  // Nilai yang akan di-share ke semua komponen
  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    getCartTotal,
    cartCount: cartItems.reduce((total, item) => total + item.quantity, 0)
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};