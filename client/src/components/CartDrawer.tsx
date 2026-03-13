"use client";
import { useState } from "react";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function CartDrawer() {
  const { items, removeItem, updateQuantity, clearCart } = useCart();
  const [isOpen, setIsOpen] = useState(false);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <>
      <button
        id="cart-drawer"
        onClick={() => setIsOpen(!isOpen)}
        className="hidden"
        aria-label="Toggle cart drawer"
      />

      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div
        className={`fixed right-0 top-0 h-full w-full sm:w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b flex justify-between items-center" style={{ borderColor: "#F7F7F7" }}>
            <h2 className="text-2xl font-black" style={{ color: "#4B4B4B" }}>
              Your Cart
            </h2>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" style={{ color: "#4B4B4B" }} />
            </button>
          </div>

          {items.length === 0 ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="text-center">
                <p className="text-lg font-semibold mb-4" style={{ color: "#4B4B4B" }}>
                  Your cart is empty
                </p>
                <p style={{ color: "#999" }}>
                  Add some products to get started!
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-4 rounded-2xl"
                    style={{ backgroundColor: "#F7F7F7" }}
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm mb-1" style={{ color: "#4B4B4B" }}>
                        {item.name}
                      </h3>
                      <p className="font-bold text-lg mb-2" style={{ color: "#58CC02" }}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="p-1 rounded-lg hover:bg-white transition-colors"
                        >
                          <Minus className="w-4 h-4" style={{ color: "#FF9600" }} />
                        </button>
                        <span className="w-6 text-center font-semibold" style={{ color: "#4B4B4B" }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="p-1 rounded-lg hover:bg-white transition-colors"
                        >
                          <Plus className="w-4 h-4" style={{ color: "#58CC02" }} />
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="ml-auto p-1 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 border-t space-y-4" style={{ borderColor: "#F7F7F7" }}>
                <div className="flex justify-between items-center text-lg font-black">
                  <span style={{ color: "#4B4B4B" }}>Total:</span>
                  <span style={{ color: "#58CC02" }}>${total.toFixed(2)}</span>
                </div>
                <button
                  className="w-full py-3 rounded-2xl text-white font-bold transition-all hover:shadow-lg"
                  style={{ backgroundColor: "#58CC02" }}
                >
                  Checkout
                </button>
                <button
                  onClick={() => clearCart()}
                  className="w-full py-3 rounded-2xl font-semibold transition-colors"
                  style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B" }}
                >
                  Clear Cart
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
