const Order = require('../models/Order');
const Product = require('../models/Product');
const SportsKit = require('../models/SportsKit');
const User = require('../models/User');

// POST /api/orders
// Validates stock and authoritative server-side prices before saving the order
const placeOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    const requiredFields = ['fullName', 'email', 'phone', 'address', 'city', 'state', 'pincode'];
    for (const field of requiredFields) {
      if (!shippingAddress || !shippingAddress[field] || !String(shippingAddress[field]).trim()) {
        return res.status(400).json({ message: `Shipping ${field} is required.` });
      }
    }

    const validatedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const qty = Math.max(1, Number(item.quantity || 1));

      if (item.itemType === 'kit' && item.kitId) {
        const kit = await SportsKit.findById(item.kitId);
        if (!kit) {
          return res.status(404).json({ message: `Sports kit "${item.name}" no longer exists.` });
        }
        if (kit.stock < qty) {
          return res.status(400).json({ message: `Insufficient stock for ${kit.name}. Available: ${kit.stock}` });
        }
        kit.stock -= qty;
        await kit.save();

        subtotal += kit.kitPrice * qty;
        validatedItems.push({
          kit: kit._id,
          itemType: 'kit',
          name: kit.name,
          image: kit.image,
          price: kit.kitPrice,
          quantity: qty,
          selectedSize: item.selectedSize || '',
          selectedColor: '',
        });
      } else if (item.itemType === 'custom-kit') {
        // Validate every component product in custom kit against DB prices & stock
        let customKitTotal = 0;
        const componentNames = [];
        const componentIds = Array.isArray(item.componentIds) ? item.componentIds : [];

        for (const compId of componentIds) {
          const prod = await Product.findById(compId);
          if (!prod) {
            return res.status(404).json({ message: 'One of the custom kit products was not found.' });
          }
          if (prod.stock < qty) {
            return res.status(400).json({ message: `Insufficient stock for ${prod.name}.` });
          }
          prod.stock -= qty;
          await prod.save();
          customKitTotal += prod.price;
          componentNames.push(`${prod.name} (₹${prod.price})`);
        }

        // Apply 10% custom kit bundle discount on server
        const finalKitPrice = componentIds.length > 0 ? Math.round(customKitTotal * 0.9) : Number(item.price || 0);
        subtotal += finalKitPrice * qty;

        validatedItems.push({
          itemType: 'custom-kit',
          name: item.name || 'Custom Sports Kit',
          image: item.image || '/images/cricket-kit.png',
          price: finalKitPrice,
          quantity: qty,
          selectedSize: item.selectedSize || '',
          selectedColor: '',
          customKitItems: componentNames.length > 0 ? componentNames : item.customKitItems || [],
        });
      } else {
        const product = await Product.findById(item.productId || item._id);
        if (!product) {
          return res.status(404).json({ message: `Product "${item.name}" not found.` });
        }
        if (product.stock < qty) {
          return res.status(400).json({
            message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
          });
        }
        product.stock -= qty;
        await product.save();

        subtotal += product.price * qty;
        validatedItems.push({
          product: product._id,
          itemType: 'product',
          name: product.name,
          image: product.images?.[0] || '',
          price: product.price,
          quantity: qty,
          selectedSize: item.selectedSize || '',
          selectedColor: item.selectedColor || '',
        });
      }
    }

    // Free shipping on orders above ₹999
    const shippingFee = subtotal >= 999 ? 0 : 99;
    const totalAmount = subtotal + shippingFee;

    const method = paymentMethod === 'DEMO_ONLINE' ? 'DEMO_ONLINE' : 'COD';
    const paymentStatus = method === 'DEMO_ONLINE' ? 'Simulated Paid' : 'Pending';

    const order = await Order.create({
      user: req.user._id,
      products: validatedItems,
      shippingAddress,
      subtotal,
      shippingFee,
      totalAmount,
      paymentMethod: method,
      paymentStatus,
      orderStatus: method === 'DEMO_ONLINE' ? 'Confirmed' : 'Pending',
    });

    return res.status(201).json(order);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to place order.' });
  }
};

// GET /api/orders/my-orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load your orders.' });
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order.' });
    }

    return res.json(order);
  } catch (error) {
    return res.status(404).json({ message: 'Order not found.' });
  }
};

// GET /api/orders (Admin)
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch orders.' });
  }
};

// GET /api/orders/stats/dashboard (Admin)
const getDashboardStats = async (req, res) => {
  try {
    const [totalProducts, totalCustomers, orders, lowStockProducts] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Order.find().populate('user', 'name email').sort({ createdAt: -1 }),
      Product.find({ stock: { $lte: 10 } }).sort({ stock: 1 }).limit(8),
    ]);

    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    return res.json({
      totalProducts,
      totalCustomers,
      totalOrders,
      totalRevenue,
      recentOrders: orders.slice(0, 6),
      lowStockProducts,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load dashboard metrics.' });
  }
};

// PUT /api/orders/:id/status (Admin)
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    order.orderStatus = orderStatus;
    await order.save();

    const updated = await Order.findById(order._id).populate('user', 'name email phone');
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update order status.' });
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  getDashboardStats,
  updateOrderStatus,
};
