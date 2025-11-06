import React from "react";
import { useOutletContext } from "react-router-dom";
import CheckoutButton from "../components/CheckoutButton";

function CartPage() {
  const { cart } = useOutletContext(); // <-- dapet dari UserLayout
  const total = cart.items?.reduce((acc, item) => {
    const modPrice = item.modifiers?.reduce((sum, m) => sum + m.price, 0) || 0;
    return acc + (item.product.price + modPrice) * item.quantity;
  }, 0) || 0;

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-xl font-bold mb-4">Keranjang Anda</h2>

      {cart.items?.length === 0 ? (
        <p>Keranjang kosong</p>
      ) : (
        <>
          <div className="space-y-3">
            {cart.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center border-b pb-2"
              >
                <div>
                  <p className="font-semibold">{item.product.name}</p>
                  <p>Jumlah: {item.quantity}</p>
                  {item.modifiers?.length > 0 && (
                    <ul className="text-sm text-gray-500">
                      {item.modifiers.map((m) => (
                        <li key={m.id}>+ {m.name} (Rp {m.price})</li>
                      ))}
                    </ul>
                  )}
                </div>
                <p>
                  Rp{" "}
                  {(
                    (item.product.price +
                      (item.modifiers?.reduce((a, m) => a + m.price, 0) || 0)) *
                    item.quantity
                  ).toLocaleString("id-ID")}
                </p>
              </div>
            ))}
          </div>

          <h3 className="text-lg font-semibold mt-4">
            Total: Rp {total.toLocaleString("id-ID")}
          </h3>

          {/* 🔹 Tombol Checkout DITARUH DI SINI */}
          <div className="mt-4">
            <CheckoutButton />
          </div>
        </>
      )}
    </div>
  );
}

export default CartPage;
