import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { adminAPI, categoriesAPI, productsAPI, filesAPI, siteAPI } from "@/lib/api";
import { formatPrice, formatDate, formatFileSize } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  LayoutDashboard, Package, FileText, Users, ShoppingCart, Upload,
  Plus, Edit, Trash2, Eye, CheckCircle, Clock, DollarSign, Settings,
  FolderUp, Archive
} from "lucide-react";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState([]);

  // Bulk upload state
  const [uploadFiles, setUploadFiles] = useState([]);
  const [uploadCategory, setUploadCategory] = useState("");
  const [uploadPrice, setUploadPrice] = useState(0);
  const [uploadTags, setUploadTags] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user?.is_admin) {
      navigate("/");
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dashRes, catsRes] = await Promise.all([
        adminAPI.dashboard(),
        categoriesAPI.list(),
      ]);
      setStats(dashRes.data.stats);
      setOrders(dashRes.data.recent_orders || []);
      setCategories(catsRes.data.categories || []);
    } catch (error) {
      console.error("Error fetching admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async (status = null) => {
    try {
      const response = await adminAPI.products({ status });
      setProducts(response.data.products || []);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchFiles = async () => {
    try {
      const response = await filesAPI.list({});
      setFiles(response.data.files || []);
    } catch (error) {
      console.error("Error fetching files:", error);
    }
  };

  const handleInitStore = async () => {
    try {
      await siteAPI.init();
      toast.success("Store initialized with default categories!");
      fetchData();
    } catch (error) {
      toast.error("Failed to initialize store");
    }
  };

  const handleBulkPublish = async () => {
    if (selectedProducts.length === 0) {
      toast.error("No products selected");
      return;
    }
    try {
      await productsAPI.bulkPublish(selectedProducts);
      toast.success(`Published ${selectedProducts.length} products!`);
      setSelectedProducts([]);
      fetchProducts();
    } catch (error) {
      toast.error("Failed to publish products");
    }
  };

  const handleBulkUpload = async () => {
    if (uploadFiles.length === 0) {
      toast.error("Please select files to upload");
      return;
    }
    if (!uploadCategory) {
      toast.error("Please select a category");
      return;
    }

    setUploading(true);
    try {
      const response = await adminAPI.bulkUpload(
        uploadFiles,
        uploadCategory,
        uploadPrice,
        uploadTags
      );
      toast.success(`Created ${response.data.created_products} draft products!`);
      setUploadFiles([]);
      setUploadCategory("");
      setUploadPrice(0);
      setUploadTags("");
      fetchProducts("draft");
    } catch (error) {
      console.error("Bulk upload error:", error);
      toast.error("Bulk upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await productsAPI.delete(productId);
      toast.success("Product deleted");
      fetchProducts();
    } catch (error) {
      toast.error("Failed to delete product");
    }
  };

  const tabs = [
    { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
    { id: "products", name: "Products", icon: Package },
    { id: "orders", name: "Orders", icon: ShoppingCart },
    { id: "bulk-upload", name: "Bulk Upload", icon: FolderUp },
    { id: "files", name: "Files", icon: FileText },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100" data-testid="admin-dashboard">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm min-h-screen">
          <div className="p-6">
            <h2 className="text-xl font-bold text-indigo-600">Admin Panel</h2>
            <p className="text-sm text-gray-500">ChurchFiles.Online</p>
          </div>
          <nav className="mt-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === "products") fetchProducts();
                  if (tab.id === "files") fetchFiles();
                }}
                className={`w-full flex items-center px-6 py-3 text-left transition-colors ${
                  activeTab === tab.id
                    ? "bg-indigo-50 text-indigo-600 border-r-4 border-indigo-600"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
                data-testid={`admin-tab-${tab.id}`}
              >
                <tab.icon className="h-5 w-5 mr-3" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {/* Dashboard Tab */}
          {activeTab === "dashboard" && stats && (
            <div>
              <h1 className="text-2xl font-bold mb-6">Dashboard Overview</h1>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard icon={Package} label="Total Products" value={stats.total_products} color="indigo" />
                <StatCard icon={CheckCircle} label="Published" value={stats.published_products} color="green" />
                <StatCard icon={Clock} label="Drafts" value={stats.draft_products} color="yellow" />
                <StatCard icon={ShoppingCart} label="Total Orders" value={stats.total_orders} color="blue" />
                <StatCard icon={DollarSign} label="Paid Orders" value={stats.paid_orders} color="green" />
                <StatCard icon={Archive} label="Bundles" value={stats.total_bundles} color="purple" />
                <StatCard icon={FileText} label="Files" value={stats.total_files} color="gray" />
                <StatCard icon={Users} label="Users" value={stats.total_users} color="indigo" />
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold">Total Revenue</h2>
                </div>
                <p className="text-3xl font-bold text-green-600">
                  {formatPrice(stats.total_revenue)} {stats.currency}
                </p>
              </div>

              {/* Init Store Button */}
              {categories.length === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-6">
                  <h3 className="font-semibold text-amber-800 mb-2">Initialize Store</h3>
                  <p className="text-amber-700 text-sm mb-4">Set up default categories and membership plans.</p>
                  <Button onClick={handleInitStore} className="bg-amber-600 hover:bg-amber-700">
                    <Settings className="h-4 w-4 mr-2" />
                    Initialize Store
                  </Button>
                </div>
              )}

              {/* Recent Orders */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>
                {orders.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-sm text-gray-500 border-b">
                          <th className="pb-3">Order ID</th>
                          <th className="pb-3">Email</th>
                          <th className="pb-3">Total</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.order_id} className="border-b last:border-0">
                            <td className="py-3 font-mono text-sm">{order.order_id}</td>
                            <td className="py-3 text-sm">{order.user_email}</td>
                            <td className="py-3 font-semibold">{formatPrice(order.total)}</td>
                            <td className="py-3">
                              <StatusBadge status={order.status} />
                            </td>
                            <td className="py-3 text-sm text-gray-500">
                              {formatDate(order.created_at)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No orders yet</p>
                )}
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === "products" && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Products</h1>
                <div className="flex gap-3">
                  {selectedProducts.length > 0 && (
                    <Button onClick={handleBulkPublish} className="bg-green-600 hover:bg-green-700">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Publish Selected ({selectedProducts.length})
                    </Button>
                  )}
                  <Link to="/admin/product/new">
                    <Button className="bg-indigo-600 hover:bg-indigo-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Product
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Filter Buttons */}
              <div className="flex gap-2 mb-6">
                <Button variant="outline" size="sm" onClick={() => fetchProducts()}>
                  All
                </Button>
                <Button variant="outline" size="sm" onClick={() => fetchProducts("published")}>
                  Published
                </Button>
                <Button variant="outline" size="sm" onClick={() => fetchProducts("draft")}>
                  Drafts
                </Button>
              </div>

              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 bg-gray-50">
                      <th className="p-4">
                        <input
                          type="checkbox"
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedProducts(products.map((p) => p.product_id));
                            } else {
                              setSelectedProducts([]);
                            }
                          }}
                        />
                      </th>
                      <th className="p-4">Product</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Downloads</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.product_id} className="border-b hover:bg-gray-50">
                        <td className="p-4">
                          <input
                            type="checkbox"
                            checked={selectedProducts.includes(product.product_id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedProducts([...selectedProducts, product.product_id]);
                              } else {
                                setSelectedProducts(selectedProducts.filter((id) => id !== product.product_id));
                              }
                            }}
                          />
                        </td>
                        <td className="p-4">
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-gray-500">{product.slug}</p>
                          </div>
                        </td>
                        <td className="p-4 font-semibold">{formatPrice(product.price)}</td>
                        <td className="p-4">
                          <StatusBadge status={product.status} />
                        </td>
                        <td className="p-4 text-sm">{product.download_count || 0}</td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Link to={`/product/${product.slug}`} target="_blank">
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Link to={`/admin/product/${product.product_id}`}>
                              <Button variant="ghost" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteProduct(product.product_id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {products.length === 0 && (
                  <p className="text-gray-500 text-center py-12">No products found</p>
                )}
              </div>
            </div>
          )}

          {/* Bulk Upload Tab */}
          {activeTab === "bulk-upload" && (
            <div>
              <h1 className="text-2xl font-bold mb-6">Bulk Upload</h1>
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-4">Upload Multiple Files</h2>
                <p className="text-gray-600 mb-6">
                  Select multiple files to automatically create draft products. You can review and edit them before publishing.
                </p>

                <div className="space-y-4">
                  {/* File Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Files</label>
                    <input
                      type="file"
                      multiple
                      onChange={(e) => setUploadFiles(Array.from(e.target.files))}
                      className="w-full p-3 border rounded-lg"
                      data-testid="bulk-upload-input"
                    />
                    {uploadFiles.length > 0 && (
                      <p className="text-sm text-green-600 mt-2">
                        {uploadFiles.length} file(s) selected
                      </p>
                    )}
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="w-full p-3 border rounded-lg"
                      data-testid="bulk-upload-category"
                    >
                      <option value="">Select category...</option>
                      {categories.map((cat) => (
                        <option key={cat.category_id} value={cat.category_id}>
                          {cat.icon} {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Default Price */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Default Price (₱)</label>
                    <Input
                      type="number"
                      value={uploadPrice}
                      onChange={(e) => setUploadPrice(parseFloat(e.target.value) || 0)}
                      min="0"
                      step="0.01"
                      data-testid="bulk-upload-price"
                    />
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Default Tags (comma-separated)</label>
                    <Input
                      type="text"
                      value={uploadTags}
                      onChange={(e) => setUploadTags(e.target.value)}
                      placeholder="e.g., sermon, faith, prayer"
                      data-testid="bulk-upload-tags"
                    />
                  </div>

                  <Button
                    onClick={handleBulkUpload}
                    disabled={uploading || uploadFiles.length === 0 || !uploadCategory}
                    className="w-full bg-indigo-600 hover:bg-indigo-700"
                    data-testid="bulk-upload-btn"
                  >
                    {uploading ? (
                      <span className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Uploading...
                      </span>
                    ) : (
                      <span className="flex items-center">
                        <Upload className="h-4 w-4 mr-2" />
                        Upload & Create Draft Products
                      </span>
                    )}
                  </Button>
                </div>
              </div>

              {/* ZIP Upload */}
              <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
                <h2 className="text-lg font-semibold mb-4">Upload ZIP Archive</h2>
                <p className="text-gray-600 mb-4">
                  Upload a ZIP file containing multiple resources. Files will be extracted and converted to draft products.
                </p>
                <ZipUploader categories={categories} onSuccess={() => fetchProducts("draft")} />
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === "orders" && (
            <div>
              <h1 className="text-2xl font-bold mb-6">All Orders</h1>
              <OrdersTable />
            </div>
          )}

          {/* Files Tab */}
          {activeTab === "files" && (
            <div>
              <h1 className="text-2xl font-bold mb-6">Uploaded Files</h1>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 bg-gray-50">
                      <th className="p-4">File Name</th>
                      <th className="p-4">Type</th>
                      <th className="p-4">Size</th>
                      <th className="p-4">Version</th>
                      <th className="p-4">Uploaded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.map((file) => (
                      <tr key={file.file_id} className="border-b">
                        <td className="p-4">
                          <p className="font-medium">{file.file_name}</p>
                          <p className="text-xs text-gray-500 font-mono">{file.file_id}</p>
                        </td>
                        <td className="p-4 uppercase text-sm">{file.file_type}</td>
                        <td className="p-4 text-sm">{formatFileSize(file.file_size)}</td>
                        <td className="p-4 text-sm">v{file.current_version}</td>
                        <td className="p-4 text-sm text-gray-500">
                          {formatDate(file.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {files.length === 0 && (
                  <p className="text-gray-500 text-center py-12">No files uploaded yet</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper Components
function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    indigo: "bg-indigo-100 text-indigo-600",
    green: "bg-green-100 text-green-600",
    yellow: "bg-yellow-100 text-yellow-600",
    blue: "bg-blue-100 text-blue-600",
    purple: "bg-purple-100 text-purple-600",
    gray: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className={`w-12 h-12 rounded-lg ${colors[color]} flex items-center justify-center mb-4`}>
        <Icon className="h-6 w-6" />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    published: "bg-green-100 text-green-700",
    draft: "bg-yellow-100 text-yellow-700",
    archived: "bg-gray-100 text-gray-700",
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

function ZipUploader({ categories, onSuccess }) {
  const [file, setFile] = useState(null);
  const [category, setCategory] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    if (!file || !category) {
      toast.error("Please select a ZIP file and category");
      return;
    }

    setUploading(true);
    try {
      await filesAPI.uploadZip(file);
      toast.success("ZIP uploaded and extracted!");
      setFile(null);
      onSuccess?.();
    } catch (error) {
      toast.error("Failed to upload ZIP");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <input
        type="file"
        accept=".zip"
        onChange={(e) => setFile(e.target.files?.[0])}
        className="w-full p-3 border rounded-lg"
      />
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="w-full p-3 border rounded-lg"
      >
        <option value="">Select category...</option>
        {categories.map((cat) => (
          <option key={cat.category_id} value={cat.category_id}>
            {cat.icon} {cat.name}
          </option>
        ))}
      </select>
      <Button
        onClick={handleUpload}
        disabled={uploading || !file || !category}
        variant="outline"
        className="w-full"
      >
        {uploading ? "Uploading..." : "Upload ZIP"}
      </Button>
    </div>
  );
}

function OrdersTable() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await adminAPI.orders({});
        setOrders(response.data.orders || []);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return <div className="animate-pulse bg-gray-100 h-64 rounded-xl" />;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="text-left text-sm text-gray-500 bg-gray-50">
            <th className="p-4">Order ID</th>
            <th className="p-4">Customer</th>
            <th className="p-4">Items</th>
            <th className="p-4">Total</th>
            <th className="p-4">Status</th>
            <th className="p-4">Date</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.order_id} className="border-b">
              <td className="p-4 font-mono text-sm">{order.order_id}</td>
              <td className="p-4 text-sm">{order.user_email}</td>
              <td className="p-4 text-sm">{order.items?.length || 0} item(s)</td>
              <td className="p-4 font-semibold">{formatPrice(order.total)}</td>
              <td className="p-4">
                <StatusBadge status={order.status} />
              </td>
              <td className="p-4 text-sm text-gray-500">{formatDate(order.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {orders.length === 0 && (
        <p className="text-gray-500 text-center py-12">No orders yet</p>
      )}
    </div>
  );
}
