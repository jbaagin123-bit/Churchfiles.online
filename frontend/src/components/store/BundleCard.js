import React from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "@/lib/utils";
import { ShoppingCart, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import toast from "react-hot-toast";

export default function BundleCard({ bundle }) {
  const { addToCart } = useCart();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const success = await addToCart("bundle", bundle.bundle_id);
    if (success) {
      toast.success(`${bundle.name} added to cart!`);
    } else {
      toast.error("Failed to add to cart");
    }
  };

  const savingsPercent = bundle.original_price > 0
    ? Math.round((bundle.savings / bundle.original_price) * 100)
    : 0;

  return (
    <Link
      to={`/bundle/${bundle.slug || bundle.bundle_id}`}
      className="group bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl shadow-sm border border-purple-200 hover:shadow-lg transition-all duration-300 overflow-hidden"
      data-testid={`bundle-card-${bundle.bundle_id}`}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="bg-purple-600 text-white p-3 rounded-lg">
            <Package className="h-6 w-6" />
          </div>
          {savingsPercent > 0 && (
            <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              Save {savingsPercent}%
            </span>
          )}
        </div>

        <h3 className="font-bold text-lg text-gray-900 group-hover:text-purple-600 transition-colors mb-2">
          {bundle.name}
        </h3>

        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {bundle.description}
        </p>

        <div className="flex items-center text-sm text-gray-500 mb-4">
          <Package className="h-4 w-4 mr-1" />
          <span>{bundle.product_ids?.length || 0} resources included</span>
        </div>

        <div className="border-t border-purple-200 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {formatPrice(bundle.bundle_price)}
              </div>
              {bundle.original_price > bundle.bundle_price && (
                <div className="text-sm">
                  <span className="text-gray-400 line-through">
                    {formatPrice(bundle.original_price)}
                  </span>
                  <span className="text-green-600 ml-2">
                    You save {formatPrice(bundle.savings)}
                  </span>
                </div>
              )}
            </div>
            <Button
              onClick={handleAddToCart}
              className="bg-purple-600 hover:bg-purple-700"
              data-testid={`add-bundle-${bundle.bundle_id}`}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Add
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
