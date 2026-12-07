import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';

const Cart = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    subtotal,
    totalSavings,
    shippingFee,
    finalTotal,
  } = useCart();

  return (
    <div className="min-h-screen bg-[#101010] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-white/10 pb-5 mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
              YOUR BAG
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
              SHOPPING CART
            </h1>
          </div>
          <Link to="/equipment" className="text-xs font-bold uppercase text-[#C6F432] hover:underline">
            Continue Shopping →
          </Link>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-[#181818] border border-white/10 p-12 text-center">
            <ShoppingBag className="w-12 h-12 text-[#888888] mx-auto mb-4" />
            <h2 className="font-heading text-3xl font-bold uppercase text-white mb-2">
              Your Cart is Empty
            </h2>
            <p className="text-sm text-[#888888] mb-6">
              Add individual sports equipment, apparel, or build a custom sports kit to get started.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/equipment"
                className="bg-[#C6F432] text-[#101010] font-bold uppercase text-xs px-6 py-3.5"
              >
                Shop Equipment
              </Link>
              <Link
                to="/kits"
                className="border border-white/20 text-white font-bold uppercase text-xs px-6 py-3.5 hover:border-[#C6F432]"
              >
                Explore Kits
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              {cartItems.map((item) => (
                <CartItem
                  key={item.cartKey}
                  item={item}
                  onUpdateQty={updateQuantity}
                  onRemove={removeFromCart}
                />
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="bg-[#181818] border border-white/10 p-6 sticky top-28">
                <h2 className="font-heading text-2xl font-extrabold uppercase text-white mb-4 pb-3 border-b border-white/10">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm mb-5">
                  <div className="flex justify-between text-neutral-300">
                    <span>Subtotal</span>
                    <span className="font-semibold text-white">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-emerald-400">
                    <span>Total Discount Savings</span>
                    <span className="font-semibold">
                      -₹{totalSavings.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-300">
                    <span>Shipping</span>
                    <span className="font-semibold text-white">
                      {shippingFee === 0 ? (
                        <span className="text-[#C6F432]">FREE</span>
                      ) : (
                        `₹${shippingFee}`
                      )}
                    </span>
                  </div>
                </div>

                {subtotal > 0 && subtotal < 999 && (
                  <div className="bg-[#101010] border border-white/10 p-3 text-xs text-neutral-300 flex items-center gap-2 mb-5">
                    <Truck className="w-4 h-4 text-[#C6F432] shrink-0" />
                    Add ₹{(999 - subtotal).toLocaleString('en-IN')} more for FREE shipping!
                  </div>
                )}

                <div className="border-t border-white/10 pt-4 mb-6 flex justify-between items-baseline">
                  <span className="font-heading text-xl uppercase text-white">Final Total</span>
                  <span className="text-2xl font-extrabold text-[#C6F432]">
                    ₹{finalTotal.toLocaleString('en-IN')}
                  </span>
                </div>

                <Link
                  to="/checkout"
                  className="w-full bg-[#C6F432] text-[#101010] font-bold uppercase tracking-wider text-xs py-4 flex items-center justify-center gap-2 hover:bg-white transition-colors"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
