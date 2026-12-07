import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import api, { isDbReady } from '../services/api';
import { fetchProductById, fetchProducts } from '../services/catalogService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user, backendStatus, isInWishlist, toggleWishlist } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Review form state
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revMessage, setRevMessage] = useState('');

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      setActiveImage(0);
      setQuantity(1);

      const { data } = await fetchProductById(id);
      setProduct(data);

      if (data) {
        setSelectedSize(data.sizes?.[0] || '');
        setSelectedColor(data.colors?.[0] || '');

        const relRes = await fetchProducts({ sport: data.sport });
        setRelated((relRes.data || []).filter((p) => p._id !== data._id).slice(0, 4));

        // Load reviews from API or fallback demo review
        try {
          if (!(await isDbReady())) throw new Error('demo');
          const revRes = await api.get(`/reviews/${data._id}`);
          setReviews(revRes.data || []);
        } catch {
          setReviews([
            {
              _id: 'demo-rev-1',
              userName: 'Karthik Rao',
              rating: 5,
              comment: 'Solid build quality and super comfortable for regular matches. Great value!',
              createdAt: new Date().toISOString(),
            },
          ]);
        }
      }
      setLoading(false);
    };

    loadDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#101010] py-16 max-w-7xl mx-auto px-4">
        <div className="h-96 bg-[#181818] animate-pulse border border-white/10" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] bg-[#101010] flex flex-col items-center justify-center px-4 text-center">
        <h2 className="font-heading text-4xl font-extrabold uppercase text-white mb-2">
          Product Not Found
        </h2>
        <Link to="/equipment" className="mt-4 bg-[#C6F432] text-[#101010] px-6 py-3 font-bold text-xs uppercase">
          Browse All Gear
        </Link>
      </div>
    );
  }

  const images = product.images?.length > 0 ? product.images : ['/images/fallback-sport.svg'];
  const wishlisted = isInWishlist(product._id);

  const handleAddToCart = () => {
    if (product.stock <= 0) return;
    addToCart(product, quantity, selectedSize, selectedColor);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!revComment.trim()) return;

    if (user && backendStatus.online && backendStatus.dbConnected) {
      try {
        const { data } = await api.post('/reviews', {
          productId: product._id,
          rating: revRating,
          comment: revComment,
        });
        setReviews((prev) => [data, ...prev]);
        setRevComment('');
        setRevMessage('Review submitted!');
        return;
      } catch (err) {
        setRevMessage(err.response?.data?.message || 'Could not submit review.');
        return;
      }
    }

    // Demo Mode local review preview
    setReviews((prev) => [
      {
        _id: `rev-${Date.now()}`,
        userName: user?.name || 'Guest Athlete',
        rating: revRating,
        comment: revComment,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setRevComment('');
    setRevMessage('Review posted (Demo preview)!');
  };

  return (
    <div className="min-h-screen bg-[#101010] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#888888] mb-6">
          <Link to="/" className="hover:text-[#C6F432]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            to={product.category === 'sportswear' ? '/sportswear' : `/equipment/${product.sport.toLowerCase()}`}
            className="hover:text-[#C6F432]"
          >
            {product.sport}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-white truncate">{product.name}</span>
        </nav>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16">
          {/* Left: Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-square bg-[#181818] border border-white/10 overflow-hidden">
              <img
                src={images[activeImage]}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = '/images/fallback-sport.svg';
                }}
                className="w-full h-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`w-20 h-20 border overflow-hidden transition-colors ${
                      activeImage === idx
                        ? 'border-[#C6F432]'
                        : 'border-white/15 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      onError={(e) => {
                        e.currentTarget.src = '/images/fallback-sport.svg';
                      }}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info & Controls */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#C6F432]">
                  {product.brand}
                </span>
                <span className="text-xs text-[#888888]">• {product.sport}</span>
                {product.subCategory && (
                  <span className="text-xs text-[#888888]">• {product.subCategory}</span>
                )}
              </div>

              <h1 className="font-heading text-3xl sm:text-5xl font-extrabold uppercase text-white leading-tight mb-3">
                {product.name}
              </h1>

              {/* Rating & Stock */}
              <div className="flex flex-wrap items-center gap-4 mb-5">
                <div className="inline-flex items-center gap-1.5 bg-[#181818] border border-white/10 px-3 py-1">
                  <Star className="w-4 h-4 fill-[#C6F432] text-[#C6F432]" />
                  <span className="text-sm font-bold text-white">
                    {Number(product.rating || 4.5).toFixed(1)}
                  </span>
                  <span className="text-xs text-[#888888]">
                    ({product.numReviews || reviews.length} reviews)
                  </span>
                </div>

                <span
                  className={`text-xs font-bold uppercase px-2.5 py-1 ${
                    product.stock > 0
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-red-500/15 text-red-400 border border-red-500/30'
                  }`}
                >
                  {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 pb-6 mb-6 border-b border-white/10">
                <span className="text-3xl sm:text-4xl font-extrabold text-white">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-lg text-[#888888] line-through">
                      ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                    </span>
                    <span className="bg-[#C6F432] text-[#101010] text-xs font-extrabold px-2 py-0.5 uppercase">
                      {product.discount}% OFF
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Size Selector */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2">
                    Select Size: <span className="text-white">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 text-xs font-bold border transition-colors ${
                          selectedSize === size
                            ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                            : 'bg-[#181818] text-neutral-200 border-white/15 hover:border-white/40'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selector */}
              {product.colors && product.colors.length > 0 && (
                <div className="mb-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2">
                    Select Color: <span className="text-white">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2 text-xs font-semibold border transition-colors ${
                          selectedColor === color
                            ? 'bg-white text-[#101010] border-white font-bold'
                            : 'bg-[#181818] text-neutral-200 border-white/15 hover:border-white/40'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity + Add to Cart + Wishlist */}
              <div className="flex flex-wrap items-center gap-3 mb-8">
                <div className="inline-flex items-center border border-white/20 bg-[#181818]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 py-3.5 text-neutral-300 hover:text-[#C6F432]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 font-bold text-white">{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock || 10, q + 1))
                    }
                    className="px-3.5 py-3.5 text-neutral-300 hover:text-[#C6F432]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0}
                  className={`flex-1 min-w-[200px] py-4 px-6 font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors ${
                    product.stock <= 0
                      ? 'bg-[#242424] text-[#888888] cursor-not-allowed'
                      : addedFeedback
                      ? 'bg-white text-[#101010]'
                      : 'bg-[#C6F432] text-[#101010] hover:bg-white'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" /> Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" /> Add to Cart
                    </>
                  )}
                </button>

                <button
                  onClick={() => toggleWishlist(product)}
                  aria-label="Add to Wishlist"
                  className={`p-4 border transition-colors ${
                    wishlisted
                      ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                      : 'bg-[#181818] text-white border-white/20 hover:border-[#C6F432]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Specifications Table */}
              {product.specifications && Object.keys(product.specifications).length > 0 && (
                <div className="bg-[#161616] border border-white/10 p-5 mb-6">
                  <h3 className="font-heading text-xl font-bold uppercase text-white mb-3">
                    Technical Specifications
                  </h3>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
                    {Object.entries(product.specifications).map(([key, val]) => (
                      <div key={key} className="flex justify-between sm:block border-b border-white/5 pb-2">
                        <dt className="text-xs uppercase tracking-wider text-[#888888]">{key}</dt>
                        <dd className="text-neutral-200 font-medium">{String(val)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs text-neutral-300">
                <div className="flex items-center gap-2 bg-[#181818] p-3 border border-white/10">
                  <Truck className="w-4 h-4 text-[#C6F432] shrink-0" />
                  Free delivery above ₹999
                </div>
                <div className="flex items-center gap-2 bg-[#181818] p-3 border border-white/10">
                  <ShieldCheck className="w-4 h-4 text-[#C6F432] shrink-0" />
                  100% Authentic Warranty
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <section className="border-t border-white/10 pt-12 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-[#181818] border border-white/10 p-6 h-fit">
              <h3 className="font-heading text-2xl font-bold uppercase text-white mb-2">
                Write a Product Review
              </h3>
              <p className="text-xs text-[#888888] mb-4">
                Share how this gear performs on the field or court.
              </p>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#888888] mb-1">
                    Rating
                  </label>
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="w-full bg-[#101010] border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    <option value={5}>5 Stars — Outstanding</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Good</option>
                    <option value={2}>2 Stars — Fair</option>
                    <option value={1}>1 Star — Poor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#888888] mb-1">
                    Comment
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Tell fellow athletes what you liked..."
                    className="w-full bg-[#101010] border border-white/15 p-3 text-sm text-white focus:outline-none focus:border-[#C6F432]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#C6F432] text-[#101010] font-bold uppercase text-xs tracking-wider px-5 py-3 hover:bg-white transition-colors"
                >
                  Post Review
                </button>
                {revMessage && (
                  <p className="text-xs text-[#C6F432] font-medium">{revMessage}</p>
                )}
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-heading text-2xl font-bold uppercase text-white">
                Customer Reviews ({reviews.length})
              </h3>
              {reviews.length === 0 ? (
                <p className="text-sm text-[#888888]">No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map((r) => (
                  <div key={r._id} className="bg-[#181818] border border-white/10 p-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-white text-sm">{r.userName}</span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#C6F432] text-[#C6F432]" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-neutral-300">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="border-t border-white/10 pt-12">
            <h2 className="font-heading text-3xl font-extrabold uppercase text-white mb-6">
              Related {product.sport} Gear
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
