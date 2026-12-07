import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('sportivo_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('sportivo_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  /**
   * Add a product, pre-built sports kit, or custom-built kit to the cart.
   * Differentiates cart rows by item ID + selected size + selected color.
   */
  const addToCart = (item, quantity = 1, selectedSize = '', selectedColor = '') => {
    const itemType = item.itemType || (item.kitPrice ? 'kit' : 'product');
    const unitPrice = Number(item.kitPrice ?? item.price);
    const originalPrice = Number(item.originalPrice ?? unitPrice);
    const image = item.image || item.images?.[0] || '/images/sports-shoes.png';
    const itemId = item._id || `custom-${Date.now()}`;
    const size = selectedSize || item.sizes?.[0] || '';
    const color = selectedColor || item.colors?.[0] || '';
    const cartKey =
      itemType === 'custom-kit'
        ? `custom-${itemId}`
        : `${itemType}-${itemId}-${size}-${color}`;

    setCartItems((prev) => {
      const existing = prev.find((c) => c.cartKey === cartKey);
      if (existing) {
        return prev.map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: c.quantity + quantity } : c
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: itemType === 'product' ? itemId : undefined,
          kitId: itemType === 'kit' ? itemId : undefined,
          itemType,
          name: item.name,
          brand: item.brand || item.sport || 'SPORTIVO',
          sport: item.sport || '',
          image,
          price: unitPrice,
          originalPrice,
          quantity,
          selectedSize: size,
          selectedColor: color,
          componentIds: item.componentIds || [],
          customKitItems: item.customKitItems || [],
          stock: item.stock ?? 20,
        },
      ];
    });
  };

  const removeFromCart = (cartKey) => {
    setCartItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const updateQuantity = (cartKey, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.cartKey !== cartKey) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          if (item.stock && nextQty > item.stock) return item;
          return { ...item, quantity: nextQty };
        })
        .filter(Boolean)
    );
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const mrpTotal = cartItems.reduce(
    (sum, item) => sum + (item.originalPrice || item.price) * item.quantity,
    0
  );
  const totalSavings = Math.max(0, mrpTotal - subtotal);
  const shippingFee = subtotal === 0 || subtotal >= 999 ? 0 : 99;
  const finalTotal = subtotal + shippingFee;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        subtotal,
        mrpTotal,
        totalSavings,
        shippingFee,
        finalTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
