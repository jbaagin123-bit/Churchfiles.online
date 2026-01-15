import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { productsAPI, categoriesAPI, bundlesAPI } from "@/lib/api";
import ProductCard from "@/components/store/ProductCard";
import BundleCard from "@/components/store/BundleCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, Music, Headphones, FileText, Star, Users, Download } from "lucide-react";

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes, bundlesRes] = await Promise.all([
          productsAPI.featured(),
          categoriesAPI.list(),
          bundlesAPI.list(),
        ]);
        setFeaturedProducts(productsRes.data.products || []);
        setCategories(categoriesRes.data.categories || []);
        setBundles(bundlesRes.data.bundles?.slice(0, 2) || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div data-testid="home-page">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Premium Digital Resources<br />
            <span className="text-indigo-200">For Your Ministry</span>
          </h1>
          <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
            Access sermon outlines, Bible study kits, worship templates, and audio resources.
            Instant download after purchase. Quality materials to empower your church.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/store">
              <Button size="lg" className="bg-white text-indigo-600 hover:bg-indigo-50" data-testid="hero-browse-btn">
                Browse Resources
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/memberships">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" data-testid="hero-membership-btn">
                View Memberships
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-indigo-600">500+</div>
              <div className="text-gray-600">Digital Resources</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-indigo-600">1000+</div>
              <div className="text-gray-600">Happy Churches</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-indigo-600">24/7</div>
              <div className="text-gray-600">Instant Access</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-indigo-600">100%</div>
              <div className="text-gray-600">Digital Delivery</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">Browse by Category</h2>
          <p className="text-gray-600 text-center mb-12">Find the perfect resources for your ministry needs</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(categories.length > 0 ? categories : defaultCategories).map((category) => (
              <Link
                key={category.slug || category.category_id}
                to={`/store?category=${category.slug || category.category_id}`}
                className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md hover:border-indigo-200 transition-all group"
                data-testid={`category-${category.slug}`}
              >
                <div className="text-4xl mb-4">{category.icon || getCategoryIcon(category.slug)}</div>
                <h3 className="font-semibold text-lg group-hover:text-indigo-600 transition-colors">
                  {category.name}
                </h3>
                <p className="text-sm text-gray-500 mt-2">{category.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold">Featured Resources</h2>
              <p className="text-gray-600">Handpicked resources for your ministry</p>
            </div>
            <Link to="/store">
              <Button variant="outline">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-gray-100 rounded-xl h-80 animate-pulse" />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.product_id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <p className="text-gray-500">No products available yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* Bundles */}
      {bundles.length > 0 && (
        <section className="py-16 bg-gradient-to-r from-purple-50 to-indigo-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-3xl font-bold">Resource Bundles</h2>
                <p className="text-gray-600">Get more value with our bundled collections</p>
              </div>
              <Link to="/bundles">
                <Button variant="outline">
                  All Bundles
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bundles.map((bundle) => (
                <BundleCard key={bundle.bundle_id} bundle={bundle} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose ChurchFiles?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Download className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Instant Download</h3>
              <p className="text-gray-600">Get immediate access to all your purchases. No waiting, no shipping.</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Quality Content</h3>
              <p className="text-gray-600">Professionally crafted resources by experienced ministry leaders.</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Ministry Focused</h3>
              <p className="text-gray-600">Built specifically for churches, pastors, and ministry leaders.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-indigo-600">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Enhance Your Ministry?</h2>
          <p className="text-indigo-100 mb-8">
            Join thousands of churches using our resources to strengthen their ministries.
          </p>
          <Link to="/store">
            <Button size="lg" className="bg-white text-indigo-600 hover:bg-indigo-50" data-testid="cta-browse-btn">
              Start Browsing
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

const defaultCategories = [
  { slug: "sermon-outlines", name: "Sermon Outlines", description: "Ready-to-use sermon outlines and notes", icon: "📖" },
  { slug: "bible-study-kits", name: "Bible Study Kits", description: "Complete Bible study materials", icon: "📚" },
  { slug: "worship-ministry-templates", name: "Worship & Ministry Templates", description: "Templates for worship and ministry", icon: "🎵" },
  { slug: "audio-resources", name: "Audio Resources", description: "Audio sermons and teachings", icon: "🎧" },
];

function getCategoryIcon(slug) {
  const icons = {
    "sermon-outlines": "📖",
    "bible-study-kits": "📚",
    "worship-ministry-templates": "🎵",
    "audio-resources": "🎧",
  };
  return icons[slug] || "📄";
}
