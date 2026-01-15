import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Heart, Target, Users, BookOpen, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50" data-testid="about-page">
      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Building God's Kingdom,<br />One Resource at a Time
          </h1>
          <p className="text-xl text-indigo-100">
            ChurchFiles.Online is dedicated to empowering churches and ministries with quality digital resources.
          </p>
        </div>
      </div>

      {/* Mission */}
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
            <p className="text-gray-600 mb-4">
              We believe every church, regardless of size or budget, deserves access to quality ministry resources. Our mission is to provide affordable, professionally crafted digital tools that help churches fulfill their calling.
            </p>
            <p className="text-gray-600">
              From sermon outlines to worship templates, Bible study materials to audio resources - we're here to support your ministry journey.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <Heart className="h-10 w-10 text-red-500 mb-3" />
              <h3 className="font-semibold">Passion for Ministry</h3>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <Target className="h-10 w-10 text-indigo-500 mb-3" />
              <h3 className="font-semibold">Purpose-Driven</h3>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <Users className="h-10 w-10 text-green-500 mb-3" />
              <h3 className="font-semibold">Community Focused</h3>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <BookOpen className="h-10 w-10 text-amber-500 mb-3" />
              <h3 className="font-semibold">Bible-Based</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="bg-white py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✨</span>
              </div>
              <h3 className="font-semibold text-lg mb-2">Quality</h3>
              <p className="text-gray-600 text-sm">
                Every resource is carefully crafted by experienced ministry leaders to ensure excellence.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🤝</span>
              </div>
              <h3 className="font-semibold text-lg mb-2">Accessibility</h3>
              <p className="text-gray-600 text-sm">
                We believe quality resources should be accessible to churches of all sizes.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📖</span>
              </div>
              <h3 className="font-semibold text-lg mb-2">Biblical Foundation</h3>
              <p className="text-gray-600 text-sm">
                All our content is grounded in Scripture and designed to glorify God.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Enhance Your Ministry?</h2>
          <p className="text-gray-600 mb-8">
            Join hundreds of churches already using our resources.
          </p>
          <Link to="/store">
            <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700">
              Browse Resources
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
