const mongoose = require('mongoose');

const sportsKitSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Kit name is required'],
      trim: true,
    },
    sport: {
      type: String,
      required: [true, 'Sport is required'],
      trim: true,
    },
    level: {
      type: String,
      required: true,
      enum: ['Beginner', 'Intermediate', 'Professional'],
    },
    description: {
      type: String,
      required: true,
    },
    includedProducts: [
      {
        name: { type: String, required: true },
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
        },
      },
    ],
    originalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    kitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
    },
    sizes: {
      type: [String],
      default: ['S', 'M', 'L', 'XL'],
    },
    image: {
      type: String,
      required: true,
    },
    stock: {
      type: Number,
      default: 20,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SportsKit', sportsKitSchema);
