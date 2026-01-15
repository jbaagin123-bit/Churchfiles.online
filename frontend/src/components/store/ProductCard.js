import React from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "@/lib/utils";
import { ShoppingCart, Download, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import toast from "react-hot-toast";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const success = await addToCart("product", product.product_id);
    if (success) {
      toast.success(`${product.name} added to cart!`);
    } else {
      toast.error("Failed to add to cart");
    }
  };

  const isLocked = product.access_type === "members_only";

  return (
    <Link
      to={`/product/${product.slug || product.product_id}`}
      className="group bg-white rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col"
      data-testid={`product-card-${product.product_id}`}
    >
      <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 relative overflow-hidden">
        {product.thumbnail_url ? (
          <img
            src={product.thumbnail_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl">{getCategoryIcon(product.category_id)}</span>
          </div>
        )}
        {isLocked && (
          <div className="absolute top-2 right-2 bg-amber-500 text-white px-2 py-1 rounded-full text-xs flex items-center">
            <Lock className="h-3 w-3 mr-1" />
            Members Only
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex flex-wrap gap-1 mb-2">
          {product.file_formats?.slice(0, 3).map((format) => (
            <span
              key={format}
              className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full uppercase"
            >
              {format}
            </span>
          ))}
        </div>

        <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2 mb-2">
          {product.name}
        </h3>

        <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-grow">
          {product.description}
        </p>

        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-lg font-bold text-indigo-600">
              {formatPrice(product.price)}
            </span>
            {product.compare_price && product.compare_price > product.price && (
              <span className="text-sm text-gray-400 line-through ml-2">
                {formatPrice(product.compare_price)}
              </span>
            )}
          </div>
          <Button
            size="sm"
            onClick={handleAddToCart}
            className="bg-indigo-600 hover:bg-indigo-700"
            data-testid={`add-to-cart-${product.product_id}`}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Link>
  );
}

function getCategoryIcon(categoryId) {
  const icons = {
    "sermon-outlines": "📖",
    "bible-study-kits": "📚",
    "worship-ministry-templates": "🎵",
    "audio-resources": "🎧",
  };
  return icons[categoryId] || "📄";
}
