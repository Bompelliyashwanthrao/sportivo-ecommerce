const SportsKit = require('../models/SportsKit');

// GET /api/kits
const getKits = async (req, res) => {
  try {
    const { sport, level } = req.query;
    const filter = {};
    if (sport) filter.sport = { $regex: new RegExp(`^${sport}$`, 'i') };
    if (level) filter.level = { $regex: new RegExp(`^${level}$`, 'i') };

    const kits = await SportsKit.find(filter).sort({ sport: 1, kitPrice: 1 });
    return res.json(kits);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load sports kits.' });
  }
};

// GET /api/kits/:id
const getKitById = async (req, res) => {
  try {
    const kit = await SportsKit.findById(req.params.id).populate('includedProducts.product');
    if (!kit) {
      return res.status(404).json({ message: 'Sports kit not found.' });
    }
    return res.json(kit);
  } catch (error) {
    return res.status(404).json({ message: 'Sports kit not found.' });
  }
};

// POST /api/kits (Admin)
const createKit = async (req, res) => {
  try {
    const { name, sport, level, description, includedProducts, originalPrice, kitPrice, sizes, image, stock } = req.body;
    if (!name || !sport || !level || !description || !kitPrice) {
      return res.status(400).json({ message: 'Please provide all required sports kit fields.' });
    }
    const orig = Number(originalPrice || kitPrice);
    const price = Number(kitPrice);
    const discount = orig > price ? Math.round(((orig - price) / orig) * 100) : 0;

    const kit = await SportsKit.create({
      name,
      sport,
      level,
      description,
      includedProducts: includedProducts || [],
      originalPrice: orig,
      kitPrice: price,
      discount,
      sizes: sizes || ['S', 'M', 'L', 'XL'],
      image: image || '/images/cricket-kit.png',
      stock: Number(stock ?? 15),
    });

    return res.status(201).json(kit);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Could not create sports kit.' });
  }
};

// DELETE /api/kits/:id (Admin)
const deleteKit = async (req, res) => {
  try {
    const kit = await SportsKit.findById(req.params.id);
    if (!kit) {
      return res.status(404).json({ message: 'Sports kit not found.' });
    }
    await kit.deleteOne();
    return res.json({ message: 'Sports kit deleted.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete sports kit.' });
  }
};

module.exports = {
  getKits,
  getKitById,
  createKit,
  deleteKit,
};
