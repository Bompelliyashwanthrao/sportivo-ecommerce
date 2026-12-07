import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const CartItem = ({ item, onUpdateQty, onRemove }) => {
  const detailLink =
    item.itemType === 'product' && item.productId
      ? `/product/${item.productId}`
      : item.itemType === 'kit'
      ? '/kits'
      : '/build-kit';

  return (
    <div className="flex flex-col sm:flex-row gap-4 bg-[#181818] border border-white/10 p-4">
      <Link
        to={detailLink}
        className="w-full sm:w-28 h-36 sm:h-28 shrink-0 bg-[#242424] overflow-hidden"
      >
        <img
          src={item.image || '/images/fallback-sport.svg'}
          alt={item.name}
          onError={(e) => {
            e.currentTarget.src = '/images/fallback-sport.svg';
          }}
          className="w-full h-full object-cover"
        />
      </Link>

      <div className="flex-1 flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#C6F432]">
              {item.brand} {item.itemType === 'custom-kit' ? '• Custom Kit' : ''}
            </p>
            <Link to={detailLink}>
              <h3 className="text-base font-semibold text-white hover:text-[#C6F432] transition-colors">
                {item.name}
              </h3>
            </Link>
            <div className="flex flex-wrap gap-3 text-xs text-[#888888] mt-1">
              {item.selectedSize && <span>Size: <strong className="text-neutral-200">{item.selectedSize}</strong></span>}
              {item.selectedColor && <span>Color: <strong className="text-neutral-200">{item.selectedColor}</strong></span>}
            </div>
            {item.customKitItems && item.customKitItems.length > 0 && (
              <ul className="mt-2 text-xs text-neutral-400 list-disc list-inside space-y-0.5">
                {item.customKitItems.map((ci, idx) => (
                  <li key={idx}>{ci}</li>
                ))}
              </ul>
            )}
          </div>

          <button
            onClick={() => onRemove(item.cartKey)}
            aria-label="Remove item"
            className="p-1.5 text-[#888888] hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          {/* Quantity Controls */}
          <div className="inline-flex items-center border border-white/15 bg-[#101010]">
            <button
              onClick={() => onUpdateQty(item.cartKey, -1)}
              className="px-2.5 py-1.5 text-neutral-300 hover:text-[#C6F432]"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-3 text-sm font-bold text-white">{item.quantity}</span>
            <button
              onClick={() => onUpdateQty(item.cartKey, 1)}
              className="px-2.5 py-1.5 text-neutral-300 hover:text-[#C6F432]"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Line Total */}
          <div className="text-right">
            <span className="text-base font-bold text-white">
              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
            </span>
            {item.originalPrice > item.price && (
              <span className="block text-xs text-[#888888] line-through">
                ₹{(item.originalPrice * item.quantity).toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
