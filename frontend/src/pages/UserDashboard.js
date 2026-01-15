import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ordersAPI } from "@/lib/api";
import { formatPrice, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Download, ShoppingBag, Package, ArrowRight } from "lucide-react";

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }
    fetchOrders();
  }, [user, navigate]);

  const fetchOrders = async () => {
    try {
      const response = await ordersAPI.list({});
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const paidOrders = orders.filter((o) => o.status === "paid");

  return (
    <div className="min-h-screen bg-gray-50" data-testid="user-dashboard">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
          <div className="flex items-center gap-4">
            {user?.picture && (
              <img src={user.picture} alt={user.name} className="w-16 h-16 rounded-full" />
            )}
            <div>
              <h1 className="text-2xl font-bold">Welcome, {user?.name?.split(" ")[0]}!</h1>
              <p className="text-gray-500">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                <ShoppingBag className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{orders.length}</p>
                <p className="text-sm text-gray-500">Total Orders</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Download className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{paidOrders.length}</p>
                <p className="text-sm text-gray-500">Downloads Available</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Package className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {formatPrice(paidOrders.reduce((sum, o) => sum + o.total, 0))}
                </p>
                <p className="text-sm text-gray-500">Total Spent</p>
              </div>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold">Your Orders</h2>
          </div>

          {orders.length > 0 ? (
            <div className="divide-y">
              {orders.map((order) => (
                <OrderCard key={order.order_id} order={order} />
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
              <p className="text-gray-500 mb-6">Start exploring our resources!</p>
              <Link to="/store">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  Browse Store
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function OrderCard({ order }) {
  const [downloads, setDownloads] = useState(null);
  const [showDownloads, setShowDownloads] = useState(false);

  const fetchDownloads = async () => {
    if (order.status !== "paid") return;
    try {
      const response = await ordersAPI.downloads(order.order_id);
      setDownloads(response.data);
      setShowDownloads(true);
    } catch (error) {
      console.error("Error fetching downloads:", error);
    }
  };

  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="font-mono text-sm text-gray-500">{order.order_id}</span>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-sm text-gray-500">{formatDate(order.created_at)}</p>
          <div className="mt-2">
            {order.items?.map((item, idx) => (
              <p key={idx} className="text-sm">
                {item.item_name} × {item.quantity}
              </p>
            ))}
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold">{formatPrice(order.total)}</p>
          {order.status === "paid" && (
            <Button
              variant="outline"
              size="sm"
              onClick={fetchDownloads}
              className="mt-2"
              data-testid={`download-order-${order.order_id}`}
            >
              <Download className="h-4 w-4 mr-2" />
              View Downloads
            </Button>
          )}
        </div>
      </div>

      {/* Downloads Section */}
      {showDownloads && downloads && (
        <div className="mt-4 p-4 bg-indigo-50 rounded-lg">
          <h4 className="font-semibold mb-3">Download Files</h4>
          <div className="space-y-2">
            {downloads.files?.map((file) => (
              <a
                key={file.file_id}
                href={`${BACKEND_URL}${file.download_url}`}
                className="flex items-center justify-between p-3 bg-white rounded-lg hover:bg-indigo-100 transition-colors"
              >
                <div className="flex items-center">
                  <span className="text-xl mr-3">📄</span>
                  <div>
                    <p className="font-medium text-sm">{file.file_name}</p>
                    <p className="text-xs text-gray-500 uppercase">{file.file_type}</p>
                  </div>
                </div>
                <Download className="h-4 w-4 text-indigo-600" />
              </a>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Downloads: {downloads.download_count}/{downloads.max_downloads}
          </p>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    paid: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    failed: "bg-red-100 text-red-700",
    expired: "bg-gray-100 text-gray-700",
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || "bg-gray-100"}`}>
      {status}
    </span>
  );
}
