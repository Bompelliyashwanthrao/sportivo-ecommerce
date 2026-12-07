import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Wishlist = () => {
  const { wishlist, toggleWishlist } = useAuth();
  const { addToCart } = useCart();

  const handleMoveToCart = (product) => {
    addToCart(product, 1, product.sizes?.[0] || '', product.colors?.[0] || '');
    toggleWishlist(product);
  };

  return (
    <div className="min-h-screen bg-[#101010] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-white/10 pb-5 mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
              SAVED GEAR
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
              MY WISHLIST ({wishlist.length})
            </h1>
          </div>
          <Link to="/equipment" className="text-xs font-bold uppercase text-[#C6F432] hover:underline">
            Explore More →
          </Link>
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-[#181818] border border-white/10 p-12 text-center">
            <Heart className="w-12 h-12 text-[#888888] mx-auto mb-4" />
            <h2 className="font-heading text-3xl font-bold uppercase text-white mb-2">
              Your Wishlist is Empty
            </h2>
            <p className="text-sm text-[#888888] mb-6">
              Tap the heart icon on any product card to save it here for later.
            </p>
            <Link
              to="/equipment"
              className="inline-block bg-[#C6F432] text-[#101010] font-bold uppercase text-xs px-6 py-3.5"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlist.map((product) => (
              <div
                key={product._id}
                className="bg-[#181818] border border-white/10 flex flex-col justify-between"
              >
                <Link to={`/product/${product._id}`} className="block aspect-square bg-[#242424] overflow-hidden">
                  <img
                    src={product.images?.[0] || '/images/fallback-sport.svg'}
                    alt={product.name}
                    onError={(e) => {
                      e.currentTarget.src = '/images/fallback-sport.svg';
                    }}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase text-[#888888] font-semibold">{product.brand}</p>
                    <Link to={`/product/${product._id}`}>
                      <h3 className="text-sm font-semibold text-white hover:text-[#C6F432] line-clamp-2 mt-1">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-lg font-bold text-white mt-2">
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleMoveToCart(product)}
                      className="flex-1 bg-[#C6F432] text-[#101010] font-bold uppercase text-xs py-2.5 flex items-center justify-center gap-1.5 hover:bg-white transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Move to Cart
                    </button>
                    <button
                      onClick={() => toggleWishlist(product)}
                      aria-label="Remove from wishlist"
                      className="p-2.5 border border-white/15 text-[#888888] hover:text-red-400 hover:border-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
