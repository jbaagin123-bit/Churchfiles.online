import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Trash2, ShoppingBag, ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import toast from "react-hot-toast";

export default function CartPage() {
  const { items, total, removeFromCart, clearCart, loading } = useCart();
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const handleRemove = async (itemType, itemId) => {
    const success = await removeFromCart(itemType, itemId);
    if (success) {
      toast.success("Item removed from cart");
    }
  };

  const handleCheckout = () => {
    if (!user) {
      toast.error("Please sign in to checkout");
      login();
      return;
    }
    navigate("/checkout");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" data-testid="cart-page">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Start adding some amazing resources!</p>
            <Link to="/store">
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Browse Store
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.item_type}-${item.item_id}`}
                  className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4"
                  data-testid={`cart-item-${item.item_id}`}
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    {item.thumbnail_url ? (
                      <img
                        src={item.thumbnail_url}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <span className="text-3xl">{item.item_type === "bundle" ? "📦" : "📄"}</span>
                    )}
                  </div>

                  <div className="flex-grow">
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="text-sm text-gray-500 capitalize">{item.item_type}</p>
                    <p className="text-indigo-600 font-semibold mt-1">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">Qty: {item.quantity || 1}</span>
                    <button
                      onClick={() => handleRemove(item.item_type, item.item_id)}
                      className="text-red-500 hover:text-red-600 p-2"
                      data-testid={`remove-item-${item.item_id}`}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex justify-between items-center pt-4">
                <Link to="/store" className="text-indigo-600 hover:underline flex items-center">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Continue Shopping
                </Link>
                <Button variant="outline" onClick={clearCart} className="text-red-600 border-red-200 hover:bg-red-50">
                  Clear Cart
                </Button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border p-6 sticky top-24">
                <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal ({items.length} items)</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery</span>
                    <span className="text-green-600">Instant (Digital)</span>
                  </div>
                </div>

                <div className="border-t pt-4 mb-6">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-indigo-600">{formatPrice(total)}</span>
                  </div>
                </div>

                <Button
                  onClick={handleCheckout}
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                  size="lg"
                  data-testid="checkout-btn"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>

                {!user && (
                  <p className="text-xs text-gray-500 text-center mt-3">
                    You'll need to sign in to complete your purchase
                  </p>
                )}

                <div className="mt-6 p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700 flex items-center">
                    <span className="mr-2">✅</span>
                    Instant download after payment
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
