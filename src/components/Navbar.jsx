import React, { useState } from "react";
import { FaShoppingCart, FaFilter, FaSearch } from "react-icons/fa";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import CheckoutModal from "./CheckoutModal";

export default function Navbar({ onSearch, onFilter, categories, cart, cartCount, setCart }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    toast.success("Berhasil logout!");
    setTimeout(() => {
      window.location.href = "/login"; // arahkan ke halaman login
    }, 1000);
  };


  const handleSearch = (e) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  const toggleSelectItem = (itemId) => {
    setSelectedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const calculateItemTotal = (item) => {
    const productPrice = Number(item.product?.price) || 0;
    const modifierTotal =
      item.modifiers?.reduce((sum, mod) => sum + (Number(mod.price) || 0), 0) || 0;
    const quantity = Number(item.quantity) || 1;
    return (productPrice + modifierTotal) * quantity;
  };

  const selectedSubtotal =
    cart.items
      ?.filter((item) => selectedItems.includes(item.id))
      ?.reduce((sum, item) => sum + calculateItemTotal(item), 0) || 0;

  const handleOpenModal = () => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      toast.error("Anda harus login untuk checkout!");
      return;
    }

    if (selectedItems.length === 0) {
      toast.error("Pilih item yang ingin di-checkout!");
      return;
    }

    setIsModalOpen(true);
  };

  const handleConfirmCheckout = async (paymentMethod) => {
    const token = localStorage.getItem("authToken");
    setIsLoading(true);

    try {
      const payload = {
        cart_item_ids: selectedItems,
        payment_method: paymentMethod,
      };

      const res = await axios.post(
        "http://localhost:8000/api/checkout",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      toast.success("Checkout berhasil!");
      console.log("Transaksi:", res.data);

      try {
        const cartResponse = await axios.get("http://localhost:8000/api/cart", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCart(cartResponse.data.data || { items: [] });
      } catch {
        setCart({ items: [] });
      }

      setIsModalOpen(false);
      setSelectedItems([]);
    } catch (err) {
      console.error("Checkout gagal:", err);
      const errorMsg = err.response?.data?.errors
        ? Object.values(err.response.data.errors)[0][0]
        : "Checkout gagal, coba lagi!";
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <nav className="bg-blue-700 text-white p-4 flex flex-col md:flex-row items-center justify-between shadow-md relative gap-3">
        <Toaster position="top-right" />
        <div className="text-2xl font-bold tracking-wide select-none">
          KIOS TRPL
        </div>

    <div className="flex items-center gap-5 ml-auto">


        <div className="flex items-center gap-5 ml-auto">
          <div className="relative">
            <button
              onClick={() => setShowFilter(!showFilter)}
              className="flex items-center gap-2 bg-blue-600 px-3 py-2 rounded-lg hover:bg-blue-500 transition"
            >
              <FaFilter /> <span className="hidden sm:inline">Filter</span>
            </button>
            {showFilter && (
              <div className="absolute right-0 mt-2 bg-white text-black rounded-lg shadow-lg p-3 w-44 z-50">
                {categories.map((cat, index) => (
                  <button
                    key={index}
                    className="block w-full text-left py-1 px-2 rounded-md hover:bg-gray-100 transition"
                    onClick={() => {
                      onFilter(cat.category);
                      setShowFilter(false);
                    }}
                  >
                    {cat.category}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSearch}
            className="flex items-center bg-white text-black rounded-lg overflow-hidden w-48 md:w-64"
          >
            <input
              type="text"
              placeholder="Cari produk..."
              className="px-3 py-2 outline-none w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 flex items-center justify-center hover:bg-blue-500 transition"
            >
              <FaSearch />
            </button>
          </form>

          <div className="relative ml-2">
            <FaShoppingCart
              className="text-2xl cursor-pointer hover:text-yellow-300 transition"
              onClick={() => setShowCart(!showCart)}
            />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {cartCount}
              </span>
            )}

            {showCart && (
              <div className="absolute right-0 mt-3 bg-white text-black rounded-lg shadow-xl p-4 w-80 z-50 border border-gray-100">
                {cart.items?.length > 0 ? (
                  <>
                    <div className="max-h-64 overflow-y-auto divide-y divide-gray-200">
                      {cart.items.map((item) => {
                        const totalItem = calculateItemTotal(item);
                        return (
                          <div key={item.id} className="py-2 text-sm">
                            <div className="flex justify-between items-center">
                              <label className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={selectedItems.includes(item.id)}
                                  onChange={() => toggleSelectItem(item.id)}
                                />
                                <span className="font-medium">
                                  {item.product?.name}
                                </span>
                              </label>
                              <span className="text-gray-600">
                                {item.quantity}x
                              </span>
                            </div>

                            {item.modifiers && item.modifiers.length > 0 && (
                              <ul className="ml-6 text-gray-500 text-xs mt-1 list-disc">
                                {item.modifiers.map((mod) => (
                                  <li key={mod.id}>
                                    {mod.name} (+Rp{mod.price?.toLocaleString() || 0})
                                  </li>
                                ))}
                              </ul>
                            )}

                            <div className="ml-6 mt-1 text-xs text-gray-700">
                              Total item:{" "}
                              <span className="font-semibold">
                                Rp{totalItem.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 text-right text-sm">
                      <span className="font-medium">Subtotal Terpilih:</span>{" "}
                      <span className="font-semibold text-green-600">
                        Rp{selectedSubtotal.toLocaleString()}
                      </span>
                    </div>

                    <button
                      onClick={handleOpenModal}
                      className="mt-3 w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-500 transition text-sm font-semibold"
                      disabled={selectedItems.length === 0}
                    >
                      Checkout Terpilih
                    </button>
                  </>
                ) : (
                  <div className="text-gray-500 text-sm text-center py-2">
                    Keranjang kosong
                  </div>
                )}
              </div>
            )}
          </div>
        </div>


          {/* Tombol Logout */}
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-500 transition ml-2"
          >
            Logout
          </button>
        </div>
      </nav>

      <CheckoutModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        cart={cart}
        subtotal={selectedSubtotal}
        onSubmit={handleConfirmCheckout}
        isLoading={isLoading}
      />
    </>
  );
}
