import React, { useState, useEffect } from "react";
import { bundlesAPI } from "@/lib/api";
import BundleCard from "@/components/store/BundleCard";

export default function BundlesPage() {
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBundles = async () => {
      try {
        const response = await bundlesAPI.list({});
        setBundles(response.data.bundles || []);
      } catch (error) {
        console.error("Error fetching bundles:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBundles();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50" data-testid="bundles-page">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Resource Bundles</h1>
          <p className="text-xl text-purple-100 max-w-2xl mx-auto">
            Get more value with our carefully curated bundles. Save money while getting comprehensive resources for your ministry.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl h-64 animate-pulse" />
            ))}
          </div>
        ) : bundles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bundles.map((bundle) => (
              <BundleCard key={bundle.bundle_id} bundle={bundle} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl">
            <p className="text-gray-500">No bundles available yet. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  );
}
