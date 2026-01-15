import React from "react";

export default function HowToUsePage() {
  return (
    <div className="min-h-screen bg-gray-50" data-testid="how-to-use-page">
      <div className="bg-white border-b py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">How to Use Our Resources</h1>
          <p className="text-gray-600">A step-by-step guide to get the most out of your digital resources.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="space-y-8">
          <Step
            number={1}
            title="Browse and Select"
            description="Browse our store by category or use the search function to find the resources you need. Click on any product to see full details, including what's included and file formats."
          />
          <Step
            number={2}
            title="Add to Cart"
            description="Click 'Add to Cart' to add items to your shopping cart. You can continue browsing and add multiple items, or proceed directly to checkout."
          />
          <Step
            number={3}
            title="Secure Checkout"
            description="Review your cart and proceed to checkout. Enter your email address and complete the secure payment. We accept all major credit cards and digital wallets."
          />
          <Step
            number={4}
            title="Instant Download"
            description="After payment, you'll be redirected to your download page immediately. Download links are also sent to your email. You can download each file up to 5 times within 30 days."
          />
          <Step
            number={5}
            title="Use in Your Ministry"
            description="Open the files using compatible software (PDF readers, Word processors, etc.). Customize the content for your specific needs and use them in your teaching, sermons, or Bible studies."
          />
        </div>

        <div className="mt-12 bg-amber-50 border border-amber-200 rounded-xl p-6">
          <h3 className="font-semibold text-amber-800 mb-2">💡 Pro Tips</h3>
          <ul className="text-amber-700 text-sm space-y-2">
            <li>• Create an account to track all your purchases and downloads in one place</li>
            <li>• Check your spam folder if you don't receive the download email</li>
            <li>• Save downloaded files to cloud storage as backup</li>
            <li>• Consider our bundles for better value on multiple resources</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Step({ number, title, description }) {
  return (
    <div className="flex gap-6">
      <div className="flex-shrink-0">
        <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
          {number}
        </div>
      </div>
      <div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  );
}
