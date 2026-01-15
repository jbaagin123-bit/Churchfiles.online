import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { productsAPI, categoriesAPI } from "@/lib/api";
import { formatPrice, formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { ShoppingCart, Download, Lock, FileText, CheckCircle, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

export default function ProductDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await productsAPI.get(productId);
        setProduct(response.data);
        if (response.data.category_id) {
          const catRes = await categoriesAPI.get(response.data.category_id);
          setCategory(catRes.data);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
        toast.error("Product not found");
        navigate("/store");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productId, navigate]);

  const handleAddToCart = async () => {
    const success = await addToCart("product", product.product_id);
    if (success) {
      toast.success(`${product.name} added to cart!`);
    } else {
      toast.error("Failed to add to cart");
    }
  };

  const handleBuyNow = async () => {
    const success = await addToCart("product", product.product_id);
    if (success) {
      navigate("/cart");
    } else {
      toast.error("Failed to add to cart");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!product) return null;

  const isLocked = product.access_type === "members_only";

  return (
    <div className="min-h-screen bg-gray-50" data-testid="product-detail-page">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-indigo-600 mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Store
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image */}
          <div>
            <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl overflow-hidden">
              {product.thumbnail_url ? (
                <img
                  src={product.thumbnail_url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-8xl">{getCategoryIcon(category?.slug)}</span>
                </div>
              )}
            </div>

            {/* File Info */}
            <div className="mt-6 bg-white rounded-xl p-6 shadow-sm border">
              <h3 className="font-semibold mb-4 flex items-center">
                <FileText className="h-5 w-5 mr-2 text-indigo-600" />
                What You'll Receive
              </h3>
              <div className="space-y-3">
                {product.file_formats?.length > 0 ? (
                  product.file_formats.map((format) => (
                    <div key={format} className="flex items-center justify-between text-sm">
                      <span className="flex items-center">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                        {format.toUpperCase()} File
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">Digital download files</p>
                )}
              </div>
              {product.what_you_receive && (
                <p className="mt-4 text-sm text-gray-600">{product.what_you_receive}</p>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div>
            {/* Category Badge */}
            {category && (
              <span className="inline-flex items-center px-3 py-1 bg-indigo-100 text-indigo-600 rounded-full text-sm mb-4">
                {category.icon} {category.name}
              </span>
            )}

            {/* Title */}
            <h1 className="text-3xl font-bold mb-4" data-testid="product-title">
              {product.name}
            </h1>

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {product.tags.map((tag) => (
                  <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Price */}
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <span className="text-4xl font-bold text-indigo-600">
                  {formatPrice(product.price)}
                </span>
                {product.compare_price && product.compare_price > product.price && (
                  <span className="text-xl text-gray-400 line-through">
                    {formatPrice(product.compare_price)}
                  </span>
                )}
              </div>
              {isLocked && (
                <div className="mt-2 flex items-center text-amber-600">
                  <Lock className="h-4 w-4 mr-2" />
                  <span className="text-sm">Members-only resource</span>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="prose prose-gray mb-8">
              <p className="text-gray-600">{product.description}</p>
            </div>

            {/* Who This Is For */}
            {product.who_is_for && (
              <div className="mb-6 p-4 bg-indigo-50 rounded-lg">
                <h4 className="font-semibold text-indigo-900 mb-2">Who This Is For</h4>
                <p className="text-indigo-700 text-sm">{product.who_is_for}</p>
              </div>
            )}

            {/* Scripture References */}
            {product.scripture_references?.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold mb-2">Scripture References</h4>
                <div className="flex flex-wrap gap-2">
                  {product.scripture_references.map((ref) => (
                    <span key={ref} className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm">
                      {ref}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                onClick={handleBuyNow}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                data-testid="buy-now-btn"
              >
                Buy Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleAddToCart}
                className="flex-1"
                data-testid="add-to-cart-btn"
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Add to Cart
              </Button>
            </div>

            {/* Instant Download Notice */}
            <div className="mt-6 flex items-center text-green-600 text-sm">
              <Download className="h-4 w-4 mr-2" />
              Instant digital download after purchase
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getCategoryIcon(slug) {
  const icons = {
    "sermon-outlines": "📖",
    "bible-study-kits": "📚",
    "worship-ministry-templates": "🎵",
    "audio-resources": "🎧",
  };
  return icons[slug] || "📄";
}
