import React, { useState, useEffect } from "react";
import { membershipsAPI } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CheckCircle, Star, Crown } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import toast from "react-hot-toast";

export default function MembershipsPage() {
  const { user, login } = useAuth();
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMemberships = async () => {
      try {
        const response = await membershipsAPI.list();
        setMemberships(response.data.memberships || []);
      } catch (error) {
        console.error("Error fetching memberships:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMemberships();
  }, []);

  const handleSubscribe = (membership) => {
    if (!user) {
      toast.error("Please sign in first");
      login();
      return;
    }
    toast.info("Membership subscriptions coming soon!");
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="memberships-page">
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center bg-white/20 px-4 py-2 rounded-full text-sm mb-6">
            <Crown className="h-4 w-4 mr-2" />
            Premium Membership
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Unlimited Access to All Resources</h1>
          <p className="text-xl text-indigo-100 max-w-2xl mx-auto">
            Get full access to our entire library plus exclusive member-only content.
            New resources added regularly.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-96 animate-pulse" />
            ))}
          </div>
        ) : memberships.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {memberships.map((membership, idx) => (
              <div
                key={membership.membership_id}
                className={`bg-white rounded-2xl shadow-lg overflow-hidden ${
                  idx === 1 ? "border-2 border-indigo-600 relative" : "border"
                }`}
                data-testid={`membership-${membership.membership_id}`}
              >
                {idx === 1 && (
                  <div className="absolute top-0 right-0 bg-indigo-600 text-white px-4 py-1 text-sm font-medium rounded-bl-lg">
                    Best Value
                  </div>
                )}
                <div className="p-8">
                  <div className="flex items-center mb-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      idx === 1 ? "bg-indigo-100" : "bg-gray-100"
                    }`}>
                      {idx === 1 ? (
                        <Star className="h-6 w-6 text-indigo-600" />
                      ) : (
                        <Crown className="h-6 w-6 text-gray-600" />
                      )}
                    </div>
                    <div className="ml-4">
                      <h3 className="text-xl font-bold">{membership.name}</h3>
                      <p className="text-sm text-gray-500 capitalize">{membership.plan_type}</p>
                    </div>
                  </div>

                  <p className="text-gray-600 mb-6">{membership.description}</p>

                  <div className="mb-6">
                    <span className="text-4xl font-bold">{formatPrice(membership.price)}</span>
                    <span className="text-gray-500">/{membership.plan_type === "monthly" ? "month" : "year"}</span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {membership.features?.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => handleSubscribe(membership)}
                    className={`w-full ${
                      idx === 1
                        ? "bg-indigo-600 hover:bg-indigo-700"
                        : "bg-gray-900 hover:bg-gray-800"
                    }`}
                    size="lg"
                    data-testid={`subscribe-${membership.membership_id}`}
                  >
                    Get Started
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl">
            <Crown className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Membership Plans Coming Soon</h3>
            <p className="text-gray-500">We're preparing exclusive membership benefits for you.</p>
          </div>
        )}

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-center mb-8">Membership FAQ</h2>
          <div className="bg-white rounded-xl shadow-sm divide-y">
            {faqs.map((faq, idx) => (
              <div key={idx} className="p-6">
                <h3 className="font-semibold mb-2">{faq.q}</h3>
                <p className="text-gray-600 text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const faqs = [
  {
    q: "What's included in the membership?",
    a: "Members get unlimited access to our full library of digital resources, including sermon outlines, Bible study kits, templates, and audio resources. New content is added regularly."
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes! You can cancel your membership at any time. You'll continue to have access until the end of your billing period."
  },
  {
    q: "Do I keep the files I download?",
    a: "Yes, all files you download during your membership are yours to keep forever, even after your membership ends."
  },
  {
    q: "Is there a difference between monthly and annual?",
    a: "Both plans give you full access to all resources. The annual plan offers significant savings compared to paying monthly."
  },
];
