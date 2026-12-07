import api, { isDbReady } from './api';
import { demoCategories, demoKits, demoProducts } from '../data/demoData';

const DEMO_PRODUCTS_KEY = 'sportivo_demo_products';
const DEMO_ORDERS_KEY = 'sportivo_demo_orders';

export const getDemoProducts = () => {
  try {
    const saved = localStorage.getItem(DEMO_PRODUCTS_KEY);
    return saved ? JSON.parse(saved) : demoProducts;
  } catch {
    return demoProducts;
  }
};

export const saveDemoProducts = (list) => {
  localStorage.setItem(DEMO_PRODUCTS_KEY, JSON.stringify(list));
};

export const getDemoOrders = () => {
  try {
    const saved = localStorage.getItem(DEMO_ORDERS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const saveDemoOrders = (orders) => {
  localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(orders));
};

export const fetchProducts = async (params = {}) => {
  try {
    if (!(await isDbReady())) throw new Error('demo');
    const { data } = await api.get('/products', { params });
    return { data, isDemo: false };
  } catch {
    let list = [...getDemoProducts()];

    if (params.category) {
      list = list.filter((p) => p.category.toLowerCase() === params.category.toLowerCase());
    }
    if (params.sport) {
      list = list.filter((p) => p.sport.toLowerCase() === params.sport.toLowerCase());
    }
    if (params.gender && params.gender !== 'all') {
      list = list.filter((p) => p.gender.toLowerCase() === params.gender.toLowerCase());
    }
    if (params.trending === 'true') list = list.filter((p) => p.isTrending);
    if (params.newArrival === 'true') list = list.filter((p) => p.isNewArrival);
    if (params.bestseller === 'true') list = list.filter((p) => p.isBestseller);
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sport.toLowerCase().includes(q) ||
          p.subCategory?.toLowerCase().includes(q)
      );
    }

    return { data: list, isDemo: true };
  }
};

export const fetchProductById = async (id) => {
  try {
    if (!(await isDbReady())) throw new Error('demo');
    const { data } = await api.get(`/products/${id}`);
    return { data, isDemo: false };
  } catch {
    const found = getDemoProducts().find((p) => p._id === id);
    return { data: found || null, isDemo: true };
  }
};

export const fetchKits = async (params = {}) => {
  try {
    if (!(await isDbReady())) throw new Error('demo');
    const { data } = await api.get('/kits', { params });
    return { data, isDemo: false };
  } catch {
    let list = [...demoKits];
    if (params.sport) {
      list = list.filter((k) => k.sport.toLowerCase() === params.sport.toLowerCase());
    }
    if (params.level) {
      list = list.filter((k) => k.level.toLowerCase() === params.level.toLowerCase());
    }
    return { data: list, isDemo: true };
  }
};

export const fetchCategories = async () => {
  try {
    if (!(await isDbReady())) throw new Error('demo');
    const { data } = await api.get('/categories');
    return { data, isDemo: false };
  } catch {
    return { data: demoCategories, isDemo: true };
  }
};
