import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { paymentsAPI, ordersAPI } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [order, setOrder] = useState(null);
  const [downloads, setDownloads] = useState(null);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }

    let pollCount = 0;
    const maxPolls = 10;

    const pollStatus = async () => {
      try {
        const response = await paymentsAPI.status(sessionId);
        const data = response.data;

        if (data.payment_status === "paid" || data.already_processed) {
          setOrder(data.order);
          setPolling(false);
          setLoading(false);

          // Fetch downloads
          if (data.order?.order_id) {
            try {
              const downloadsRes = await ordersAPI.downloads(data.order.order_id);
              setDownloads(downloadsRes.data);
            } catch (e) {
              console.error("Error fetching downloads:", e);
            }
          }
        } else if (data.status === "expired") {
          toast.error("Payment session expired");
          setPolling(false);
          setLoading(false);
        } else {
          pollCount++;
          if (pollCount < maxPolls) {
            setTimeout(pollStatus, 2000);
          } else {
            setPolling(false);
            setLoading(false);
          }
        }
      } catch (error) {
        console.error("Error polling status:", error);
        pollCount++;
        if (pollCount < maxPolls) {
          setTimeout(pollStatus, 2000);
        } else {
          setPolling(false);
          setLoading(false);
        }
      }
    };

    pollStatus();
  }, [sessionId]);

  if (loading || polling) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">Verifying your payment...</p>
        </div>
      </div>
    );
  }

  if (!order || order.status !== "paid") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-gray-600 mb-4">Unable to verify payment. If you completed the payment, please check your email or contact support.</p>
          <Link to="/store">
            <Button>Return to Store</Button>
          </Link>
        </div>
      </div>
    );
  }

  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

  return (
    <div className="min-h-screen bg-gray-50" data-testid="payment-success-page">
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl shadow-sm border p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold mb-2">Payment Successful!</h1>
          <p className="text-gray-600 mb-8">
            Thank you for your purchase. Your downloads are ready.
          </p>

          {/* Order Details */}
          <div className="bg-gray-50 rounded-xl p-6 mb-8 text-left">
            <h3 className="font-semibold mb-4">Order Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Order ID</span>
                <span className="font-mono">{order.order_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email</span>
                <span>{order.user_email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Paid</span>
                <span className="font-semibold text-indigo-600">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Download Links */}
          {downloads && downloads.files?.length > 0 && (
            <div className="bg-indigo-50 rounded-xl p-6 mb-8 text-left">
              <h3 className="font-semibold mb-4 flex items-center">
                <Download className="h-5 w-5 mr-2 text-indigo-600" />
                Your Downloads
              </h3>
              <div className="space-y-3">
                {downloads.files.map((file) => (
                  <a
                    key={file.file_id}
                    href={`${BACKEND_URL}${file.download_url}`}
                    className="flex items-center justify-between p-3 bg-white rounded-lg hover:bg-indigo-100 transition-colors"
                    data-testid={`download-${file.file_id}`}
                  >
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">📄</span>
                      <div>
                        <p className="font-medium text-sm">{file.file_name}</p>
                        <p className="text-xs text-gray-500 uppercase">{file.file_type}</p>
                      </div>
                    </div>
                    <Download className="h-5 w-5 text-indigo-600" />
                  </a>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-4">
                Downloads available: {downloads.download_count || 0}/{downloads.max_downloads || 5}
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/dashboard">
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                View My Downloads
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <Link to="/store">
              <Button variant="outline">Continue Shopping</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
