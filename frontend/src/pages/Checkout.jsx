import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, CreditCard, ShieldAlert, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../services/api';
import { getDemoOrders, saveDemoOrders } from '../services/catalogService';

const Checkout = () => {
  const { user, backendStatus } = useAuth();
  const { cartItems, subtotal, shippingFee, finalTotal, clearCart } = useCart();

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleChange = (e) => {
    setShipping((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (cartItems.length === 0) {
      return setError('Your cart is empty.');
    }
    if (!/^\d{6}$/.test(shipping.pincode.trim())) {
      return setError('Please enter a valid 6-digit PIN code.');
    }

    setSubmitting(true);
    try {
      if (backendStatus.online && backendStatus.dbConnected && user) {
        const { data } = await api.post('/orders', {
          items: cartItems,
          shippingAddress: shipping,
          paymentMethod,
        });
        setConfirmedOrder(data);
        clearCart();
      } else {
        // Demo Mode Order Persistence in localStorage
        const demoOrder = {
          _id: `demo-order-${Date.now()}`,
          orderNumber: `SPT-${Math.floor(100000 + Math.random() * 900000)}`,
          user: user?._id || 'demo-customer-1',
          products: cartItems.map((item) => ({
            name: item.name,
            image: item.image,
            price: item.price,
            quantity: item.quantity,
            selectedSize: item.selectedSize,
            selectedColor: item.selectedColor,
            customKitItems: item.customKitItems || [],
          })),
          shippingAddress: shipping,
          subtotal,
          shippingFee,
          totalAmount: finalTotal,
          paymentMethod,
          paymentStatus: paymentMethod === 'DEMO_ONLINE' ? 'Simulated Paid' : 'Pending',
          orderStatus: paymentMethod === 'DEMO_ONLINE' ? 'Confirmed' : 'Pending',
          createdAt: new Date().toISOString(),
          isDemoOrder: true,
        };
        const existing = getDemoOrders();
        saveDemoOrders([demoOrder, ...existing]);
        setConfirmedOrder(demoOrder);
        clearCart();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="min-h-[80vh] bg-[#101010] flex items-center justify-center px-4 py-12">
        <div className="max-w-xl w-full bg-[#181818] border border-[#C6F432]/50 p-8 text-center">
          <CheckCircle2 className="w-14 h-14 text-[#C6F432] mx-auto mb-4" />
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
            ORDER PLACED SUCCESSFULLY
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white mb-2">
            THANK YOU FOR YOUR ORDER!
          </h1>
          <p className="text-sm text-[#888888] mb-6">
            Order ID: <strong className="text-white">{confirmedOrder.orderNumber}</strong>
            {confirmedOrder.isDemoOrder && ' (Saved locally in Demo Mode)'}
          </p>

          <div className="bg-[#101010] border border-white/10 p-5 text-left text-sm space-y-2 mb-6">
            <div className="flex justify-between">
              <span className="text-[#888888]">Status</span>
              <span className="text-[#C6F432] font-bold">{confirmedOrder.orderStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#888888]">Payment</span>
              <span className="text-white">
                {confirmedOrder.paymentMethod === 'DEMO_ONLINE'
                  ? 'Demo Online Payment (Simulated)'
                  : 'Cash on Delivery'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#888888]">Total Paid / Payable</span>
              <span className="text-white font-bold">
                ₹{Number(confirmedOrder.totalAmount).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/my-orders"
              className="bg-[#C6F432] text-[#101010] font-bold uppercase text-xs px-6 py-3.5 hover:bg-white transition-colors"
            >
              View Order History
            </Link>
            <Link
              to="/equipment"
              className="border border-white/20 text-white font-bold uppercase text-xs px-6 py-3.5 hover:border-[#C6F432]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#101010] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-white/10 pb-5 mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
            FINAL STEP
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
            CHECKOUT
          </h1>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/40 text-red-300 text-sm p-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Shipping & Payment */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#181818] border border-white/10 p-6">
              <h2 className="font-heading text-2xl font-bold uppercase text-white mb-5">
                1. Shipping Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase text-[#888888] font-bold mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={shipping.fullName}
                    onChange={handleChange}
                    className="w-full bg-[#101010] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6F432]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#888888] font-bold mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={shipping.email}
                    onChange={handleChange}
                    className="w-full bg-[#101010] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6F432]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#888888] font-bold mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={shipping.phone}
                    onChange={handleChange}
                    className="w-full bg-[#101010] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6F432]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#888888] font-bold mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    required
                    maxLength={6}
                    value={shipping.pincode}
                    onChange={handleChange}
                    placeholder="560001"
                    className="w-full bg-[#101010] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6F432]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase text-[#888888] font-bold mb-1">
                    Shipping Address *
                  </label>
                  <input
                    type="text"
                    name="address"
                    required
                    value={shipping.address}
                    onChange={handleChange}
                    placeholder="House No, Street, Area, Landmark"
                    className="w-full bg-[#101010] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6F432]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#888888] font-bold mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={shipping.city}
                    onChange={handleChange}
                    className="w-full bg-[#101010] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6F432]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#888888] font-bold mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={shipping.state}
                    onChange={handleChange}
                    className="w-full bg-[#101010] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6F432]"
                  />
                </div>
              </div>
            </div>

            <div className="bg-[#181818] border border-white/10 p-6">
              <h2 className="font-heading text-2xl font-bold uppercase text-white mb-4">
                2. Payment Method
              </h2>

              <div className="space-y-3">
                <label
                  className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                    paymentMethod === 'COD'
                      ? 'bg-[#242424] border-[#C6F432]'
                      : 'bg-[#101010] border-white/15'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                    className="mt-1 accent-[#C6F432]"
                  />
                  <div>
                    <p className="font-semibold text-white text-sm flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#C6F432]" /> Cash on Delivery (COD)
                    </p>
                    <p className="text-xs text-[#888888] mt-1">
                      Pay in cash or UPI at your doorstep upon delivery.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                    paymentMethod === 'DEMO_ONLINE'
                      ? 'bg-[#242424] border-[#C6F432]'
                      : 'bg-[#101010] border-white/15'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="DEMO_ONLINE"
                    checked={paymentMethod === 'DEMO_ONLINE'}
                    onChange={() => setPaymentMethod('DEMO_ONLINE')}
                    className="mt-1 accent-[#C6F432]"
                  />
                  <div>
                    <p className="font-semibold text-white text-sm flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#C6F432]" /> Demo Online Payment
                      <span className="bg-amber-400/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 uppercase">
                        Simulated
                      </span>
                    </p>
                    <p className="text-xs text-[#888888] mt-1">
                      Simulates an instant online payment for testing purposes (no real money or card charged).
                    </p>
                  </div>
                </label>
              </div>

              {paymentMethod === 'DEMO_ONLINE' && (
                <div className="mt-4 bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-200 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Note: Real payment gateways (Razorpay/Stripe) are disabled in this version. This option marks your test order as Simulated Paid.
                </div>
              )}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-[#181818] border border-white/10 p-6 sticky top-28">
              <h2 className="font-heading text-2xl font-bold uppercase text-white mb-4 pb-3 border-b border-white/10">
                Order Summary ({cartItems.length} items)
              </h2>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1 mb-5">
                {cartItems.map((item) => (
                  <div key={item.cartKey} className="flex justify-between gap-3 text-sm">
                    <div className="flex gap-3">
                      <img
                        src={item.image || '/images/fallback-sport.svg'}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.src = '/images/fallback-sport.svg';
                        }}
                        className="w-12 h-12 object-cover bg-[#242424] shrink-0"
                      />
                      <div>
                        <p className="text-white font-medium line-clamp-1">{item.name}</p>
                        <p className="text-xs text-[#888888]">
                          Qty: {item.quantity}
                          {item.selectedSize ? ` • ${item.selectedSize}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-white shrink-0">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm border-t border-white/10 pt-4 mb-5">
                <div className="flex justify-between text-neutral-300">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-neutral-300">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold text-white pt-2 border-t border-white/10">
                  <span>Total Amount</span>
                  <span className="text-[#C6F432]">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || cartItems.length === 0}
                className="w-full bg-[#C6F432] text-[#101010] font-bold uppercase tracking-wider text-xs py-4 hover:bg-white transition-colors disabled:opacity-50"
              >
                {submitting ? 'Placing Order...' : `Place Order • ₹${finalTotal.toLocaleString('en-IN')}`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
