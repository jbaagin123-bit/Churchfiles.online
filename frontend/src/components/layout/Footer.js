import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl">⛪</span>
              <span className="font-bold text-xl">ChurchFiles</span>
            </div>
            <p className="text-gray-400 text-sm">
              Premium digital resources for churches and ministries. Empowering your ministry with quality materials.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link to="/store" className="hover:text-white transition-colors">Browse Store</Link></li>
              <li><Link to="/bundles" className="hover:text-white transition-colors">Resource Bundles</Link></li>
              <li><Link to="/memberships" className="hover:text-white transition-colors">Membership Plans</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link to="/how-to-use" className="hover:text-white transition-colors">How to Use</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link to="/refund-policy" className="hover:text-white transition-colors">Refund Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">About</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link to="/about" className="hover:text-white transition-colors">Our Mission</Link></li>
              <li><a href="mailto:support@churchfiles.online" className="hover:text-white transition-colors">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} ChurchFiles.Online. All rights reserved.</p>
          <p className="mt-2">Building God's Kingdom, One Resource at a Time.</p>
        </div>
      </div>
    </footer>
  );
}
