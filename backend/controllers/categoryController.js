const Category = require('../models/Category');

// GET /api/categories
const getCategories = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = type ? { type } : {};
    const categories = await Category.find(filter).sort({ name: 1 });
    return res.json(categories);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load categories.' });
  }
};

// GET /api/categories/:id
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    return res.json(category);
  } catch (error) {
    return res.status(404).json({ message: 'Category not found.' });
  }
};

// POST /api/categories (Admin)
const createCategory = async (req, res) => {
  try {
    const { name, type, description, image } = req.body;
    if (!name || !description || !image) {
      return res.status(400).json({ message: 'Name, description, and image are required.' });
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const category = await Category.create({ name, slug, type: type || 'sport', description, image });
    return res.status(201).json(category);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Could not create category.' });
  }
};

// DELETE /api/categories/:id (Admin)
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    await category.deleteOne();
    return res.json({ message: 'Category removed.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete category.' });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  deleteCategory,
};
