const Product = require('../models/Product');

// GET /api/products
const getProducts = async (req, res) => {
  try {
    const {
      category,
      sport,
      gender,
      brand,
      minPrice,
      maxPrice,
      minRating,
      inStock,
      size,
      color,
      search,
      sort,
      trending,
      newArrival,
      bestseller,
      subCategory,
      limit,
    } = req.query;

    const filter = {};

    if (category) filter.category = category.toLowerCase();
    if (sport) filter.sport = { $regex: new RegExp(`^${sport}$`, 'i') };
    if (gender && gender !== 'all') filter.gender = gender.toLowerCase();
    if (subCategory) filter.subCategory = { $regex: new RegExp(subCategory, 'i') };
    if (brand) {
      const brands = brand.split(',').map((b) => new RegExp(`^${b.trim()}$`, 'i'));
      filter.brand = { $in: brands };
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (minRating) filter.rating = { $gte: Number(minRating) };
    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (size) filter.sizes = { $in: size.split(',').map((s) => s.trim()) };
    if (color) filter.colors = { $in: color.split(',').map((c) => new RegExp(`^${c.trim()}$`, 'i')) };
    if (trending === 'true') filter.isTrending = true;
    if (newArrival === 'true') filter.isNewArrival = true;
    if (bestseller === 'true') filter.isBestseller = true;

    if (search && search.trim()) {
      const term = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: term },
        { brand: term },
        { sport: term },
        { description: term },
        { subCategory: term },
      ];
    }

    let sortOption = { isBestseller: -1, rating: -1 };
    if (sort === 'price-asc') sortOption = { price: 1 };
    else if (sort === 'price-desc') sortOption = { price: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };
    else if (sort === 'rating') sortOption = { rating: -1 };
    else if (sort === 'popularity') sortOption = { numReviews: -1, rating: -1 };

    let query = Product.find(filter).sort(sortOption);
    if (limit) query = query.limit(Number(limit));

    const products = await query;
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load products.' });
  }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    return res.json(product);
  } catch (error) {
    return res.status(404).json({ message: 'Invalid product ID.' });
  }
};

// POST /api/products (Admin)
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      subCategory,
      gender,
      sport,
      brand,
      price,
      originalPrice,
      discount,
      images,
      sizes,
      colors,
      specifications,
      stock,
      isTrending,
      isNewArrival,
      isBestseller,
    } = req.body;

    if (!name || !description || !category || !sport || !brand || price === undefined) {
      return res.status(400).json({ message: 'Please provide all required product fields.' });
    }

    const orig = Number(originalPrice || price);
    const sell = Number(price);
    const computedDiscount =
      discount !== undefined
        ? Number(discount)
        : orig > sell
        ? Math.round(((orig - sell) / orig) * 100)
        : 0;

    const product = await Product.create({
      name,
      description,
      category,
      subCategory: subCategory || '',
      gender: gender || 'unisex',
      sport,
      brand,
      price: sell,
      originalPrice: orig,
      discount: computedDiscount,
      images: images && images.length > 0 ? images : ['/images/sports-shoes.png'],
      sizes: Array.isArray(sizes) ? sizes : [],
      colors: Array.isArray(colors) ? colors : [],
      specifications: specifications || {},
      stock: Number(stock ?? 20),
      isTrending: Boolean(isTrending),
      isNewArrival: Boolean(isNewArrival),
      isBestseller: Boolean(isBestseller),
    });

    return res.status(201).json(product);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Could not create product.' });
  }
};

// PUT /api/products/:id (Admin)
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const updates = { ...req.body };
    if (updates.price !== undefined && updates.originalPrice !== undefined && updates.discount === undefined) {
      const orig = Number(updates.originalPrice);
      const sell = Number(updates.price);
      updates.discount = orig > sell ? Math.round(((orig - sell) / orig) * 100) : 0;
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    return res.json(updated);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Could not update product.' });
  }
};

// DELETE /api/products/:id (Admin)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    await product.deleteOne();
    return res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete product.' });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
