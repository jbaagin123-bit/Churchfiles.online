import React from "react";

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50" data-testid="refund-policy-page">
      <div className="bg-white border-b py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Refund Policy</h1>
          <p className="text-gray-600">Our policy for digital product purchases.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-xl shadow-sm p-8 prose prose-gray max-w-none">
          <h2>Digital Products Refund Policy</h2>
          <p>
            Thank you for shopping at ChurchFiles.Online. We appreciate your business and want to ensure you have a positive experience with our digital products.
          </p>

          <h3>Nature of Digital Products</h3>
          <p>
            Please note that all products sold on our platform are digital downloads. Due to the nature of digital products, once a file has been downloaded, we cannot verify whether it has been copied or used.
          </p>

          <h3>General Policy</h3>
          <p>
            As a general rule, we do not offer refunds for digital products that have been downloaded. This is because digital products cannot be "returned" in the traditional sense.
          </p>

          <h3>Exceptions</h3>
          <p>We may consider refunds or exchanges in the following circumstances:</p>
          <ul>
            <li><strong>Technical Issues:</strong> If you experience technical problems that prevent you from downloading or accessing your purchased files, and we are unable to resolve them</li>
            <li><strong>Wrong Product:</strong> If you accidentally purchased the wrong product and haven't downloaded it yet</li>
            <li><strong>Product Not as Described:</strong> If the product significantly differs from its description</li>
          </ul>

          <h3>How to Request a Refund</h3>
          <p>
            If you believe you qualify for a refund, please contact us at <a href="mailto:support@churchfiles.online" className="text-indigo-600">support@churchfiles.online</a> within 7 days of your purchase with:
          </p>
          <ul>
            <li>Your order number</li>
            <li>The email address used for purchase</li>
            <li>A detailed explanation of the issue</li>
          </ul>

          <h3>Processing Time</h3>
          <p>
            Approved refund requests will be processed within 5-10 business days. The refund will be credited to the original payment method.
          </p>

          <h3>Contact Us</h3>
          <p>
            If you have any questions about our refund policy, please contact us at <a href="mailto:support@churchfiles.online" className="text-indigo-600">support@churchfiles.online</a>.
          </p>

          <p className="text-sm text-gray-500 mt-8">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
