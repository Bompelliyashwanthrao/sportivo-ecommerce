const Review = require('../models/Review');
const Product = require('../models/Product');

// GET /api/reviews/:productId
const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId }).sort({ createdAt: -1 });
    return res.json(reviews);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load reviews.' });
  }
};

// POST /api/reviews
const createReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    if (!productId || !rating || !comment) {
      return res.status(400).json({ message: 'Product, rating, and comment are required.' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const review = await Review.create({
      user: req.user._id,
      userName: req.user.name,
      product: productId,
      rating: Number(rating),
      comment: comment.trim(),
    });

    // Recalculate product average rating
    const allReviews = await Review.find({ product: productId });
    const avg =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    product.rating = Number(avg.toFixed(1));
    product.numReviews = allReviews.length;
    await product.save();

    return res.status(201).json(review);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to submit review.' });
  }
};

module.exports = { getProductReviews, createReview };
