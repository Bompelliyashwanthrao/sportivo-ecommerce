import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { isInWishlist, toggleWishlist } = useAuth();
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const wishlisted = isInWishlist(product._id);
  const imgSrc = product.images?.[0] || '/images/fallback-sport.svg';

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    addToCart(product, 1, product.sizes?.[0] || '', product.colors?.[0] || '');
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <div className="group bg-[#181818] border border-white/10 hover:border-[#C6F432]/60 transition-all duration-300 flex flex-col">
      {/* Consistent 1:1 Image Ratio Container */}
      <Link
        to={`/product/${product._id}`}
        className="relative block aspect-square w-full overflow-hidden bg-[#242424]"
      >
        <img
          src={imgSrc}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = '/images/fallback-sport.svg';
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.discount > 0 && (
            <span className="bg-[#C6F432] text-[#101010] text-[11px] font-extrabold px-2 py-0.5 uppercase tracking-wider">
              -{product.discount}%
            </span>
          )}
          {product.stock <= 0 && (
            <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 uppercase">
              Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 flex items-center justify-center transition-colors ${
            wishlisted
              ? 'bg-[#C6F432] text-[#101010]'
              : 'bg-[#101010]/75 text-white hover:bg-[#C6F432] hover:text-[#101010]'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </Link>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#888888] mb-1">
            <span className="uppercase tracking-wider font-semibold">{product.brand}</span>
            <span className="inline-flex items-center gap-1 text-white font-semibold">
              <Star className="w-3.5 h-3.5 fill-[#C6F432] text-[#C6F432]" />
              {Number(product.rating || 4.5).toFixed(1)}
            </span>
          </div>

          <Link to={`/product/${product._id}`}>
            <h3 className="text-sm sm:text-base font-semibold text-white group-hover:text-[#C6F432] transition-colors line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-[#888888] mt-1">{product.sport}</p>
        </div>

        <div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-lg font-bold text-white">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-[#888888] line-through">
                ₹{Number(product.originalPrice).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className={`w-full py-2.5 px-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
              product.stock <= 0
                ? 'bg-[#242424] text-[#888888] cursor-not-allowed'
                : added
                ? 'bg-white text-[#101010]'
                : 'bg-[#242424] text-white hover:bg-[#C6F432] hover:text-[#101010]'
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" /> Added to Cart
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
