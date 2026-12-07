import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Package, X } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getDemoOrders } from '../services/catalogService';

const STATUS_STYLE = {
  Pending: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
  Confirmed: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
  Shipped: 'bg-purple-500/20 text-purple-300 border-purple-400/30',
  Delivered: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  Cancelled: 'bg-red-500/20 text-red-300 border-red-400/30',
};

const MyOrders = () => {
  const { backendStatus, user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      if (backendStatus.online && backendStatus.dbConnected && user) {
        try {
          const { data } = await api.get('/orders/my-orders');
          setOrders(data || []);
          setLoading(false);
          return;
        } catch {
          // Fall back to local demo orders
        }
      }
      setOrders(getDemoOrders());
      setLoading(false);
    };
    loadOrders();
  }, [backendStatus, user]);

  return (
    <div className="min-h-screen bg-[#101010] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-white/10 pb-5 mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
              ACCOUNT ORDERS
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
              MY ORDER HISTORY
            </h1>
          </div>
          <Link to="/equipment" className="text-xs font-bold uppercase text-[#C6F432] hover:underline">
            Shop More →
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-32 bg-[#181818] animate-pulse border border-white/10" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-[#181818] border border-white/10 p-12 text-center">
            <Package className="w-12 h-12 text-[#888888] mx-auto mb-4" />
            <h2 className="font-heading text-3xl font-bold uppercase text-white mb-2">
              No Orders Placed Yet
            </h2>
            <p className="text-sm text-[#888888] mb-6">
              Once you place an order, you can track its status and view full item breakdowns here.
            </p>
            <Link
              to="/equipment"
              className="inline-block bg-[#C6F432] text-[#101010] font-bold uppercase text-xs px-6 py-3.5"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-[#181818] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-1.5">
                    <span className="font-heading text-xl font-bold text-white">
                      {order.orderNumber || order._id}
                    </span>
                    <span
                      className={`text-[11px] font-bold uppercase px-2.5 py-0.5 border ${
                        STATUS_STYLE[order.orderStatus] || 'bg-white/10 text-white'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                  <p className="text-xs text-[#888888]">
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')} •{' '}
                    {order.products?.length || 0} item(s) •{' '}
                    {order.paymentMethod === 'DEMO_ONLINE' ? 'Demo Online (Simulated)' : 'Cash on Delivery'}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="text-left sm:text-right">
                    <span className="text-xs text-[#888888] block">Total</span>
                    <span className="text-lg font-extrabold text-[#C6F432]">
                      ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="inline-flex items-center gap-1.5 bg-[#242424] hover:bg-[#C6F432] hover:text-[#101010] text-white text-xs font-bold uppercase px-4 py-2.5 transition-colors"
                  >
                    <Eye className="w-4 h-4" /> Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Order Detail Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-[#181818] border border-white/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                <div>
                  <h2 className="font-heading text-2xl font-extrabold uppercase text-white">
                    Order {selectedOrder.orderNumber}
                  </h2>
                  <p className="text-xs text-[#888888]">
                    Status: <strong className="text-[#C6F432]">{selectedOrder.orderStatus}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1 text-[#888888] hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 mb-6">
                {(selectedOrder.products || []).map((item, idx) => (
                  <div key={idx} className="flex justify-between gap-3 bg-[#101010] p-3 border border-white/10">
                    <div>
                      <p className="text-sm font-semibold text-white">{item.name}</p>
                      <p className="text-xs text-[#888888]">
                        Qty: {item.quantity}
                        {item.selectedSize ? ` • Size: ${item.selectedSize}` : ''}
                        {item.selectedColor ? ` • Color: ${item.selectedColor}` : ''}
                      </p>
                    </div>
                    <span className="font-bold text-white text-sm">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-[#101010] border border-white/10 p-4 text-xs text-neutral-300 space-y-1 mb-4">
                <p className="font-bold uppercase text-[#C6F432] mb-1">Shipping Address</p>
                <p className="text-white font-semibold">{selectedOrder.shippingAddress?.fullName}</p>
                <p>{selectedOrder.shippingAddress?.address}</p>
                <p>
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} -{' '}
                  {selectedOrder.shippingAddress?.pincode}
                </p>
                <p>Phone: {selectedOrder.shippingAddress?.phone}</p>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-white/10">
                <span className="text-sm text-[#888888]">Total Amount</span>
                <span className="text-xl font-extrabold text-[#C6F432]">
                  ₹{Number(selectedOrder.totalAmount).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
