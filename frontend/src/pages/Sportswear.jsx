import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import FilterSidebar from '../components/FilterSidebar';
import { fetchProducts } from '../services/catalogService';

const Sportswear = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const genderParam = searchParams.get('gender') || 'all';

  const [allApparel, setAllApparel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('popularity');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    gender: genderParam,
    sports: [],
    brands: [],
    sizes: [],
    colors: [],
    maxPrice: 10000,
    minRating: 0,
    inStockOnly: false,
  });

  useEffect(() => {
    setFilters((prev) => ({ ...prev, gender: genderParam }));
  }, [genderParam]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data } = await fetchProducts({ category: 'sportswear' });
      setAllApparel(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const availableSports = useMemo(
    () => [...new Set(allApparel.map((p) => p.sport).filter(Boolean))],
    [allApparel]
  );
  const availableBrands = useMemo(
    () => [...new Set(allApparel.map((p) => p.brand).filter(Boolean))],
    [allApparel]
  );
  const availableSizes = useMemo(
    () => [...new Set(allApparel.flatMap((p) => p.sizes || []))],
    [allApparel]
  );
  const availableColors = useMemo(
    () => [...new Set(allApparel.flatMap((p) => p.colors || []))],
    [allApparel]
  );

  const filteredApparel = useMemo(() => {
    let list = [...allApparel];

    if (filters.gender && filters.gender !== 'all') {
      list = list.filter((p) => p.gender === filters.gender);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (p.subCategory || '').toLowerCase().includes(q)
      );
    }

    if (filters.sports.length > 0) {
      list = list.filter((p) => filters.sports.includes(p.sport));
    }
    if (filters.brands.length > 0) {
      list = list.filter((p) => filters.brands.includes(p.brand));
    }
    if (filters.sizes.length > 0) {
      list = list.filter((p) => (p.sizes || []).some((s) => filters.sizes.includes(s)));
    }
    if (filters.colors.length > 0) {
      list = list.filter((p) => (p.colors || []).some((c) => filters.colors.includes(c)));
    }

    list = list.filter((p) => p.price <= filters.maxPrice);

    if (filters.minRating > 0) {
      list = list.filter((p) => (p.rating || 0) >= filters.minRating);
    }
    if (filters.inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sortBy === 'newest')
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    else list.sort((a, b) => (b.numReviews || 0) - (a.numReviews || 0));

    return list;
  }, [allApparel, filters, searchTerm, sortBy]);

  const handleGenderTab = (val) => {
    setFilters((prev) => ({ ...prev, gender: val }));
    if (val === 'all') setSearchParams({});
    else setSearchParams({ gender: val });
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilters({
      gender: 'all',
      sports: [],
      brands: [],
      sizes: [],
      colors: [],
      maxPrice: 10000,
      minRating: 0,
      inStockOnly: false,
    });
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-[#101010] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#888888] mb-4">
          <Link to="/" className="hover:text-[#C6F432]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-white">Sportswear</span>
        </nav>

        {/* Header */}
        <div className="border-b border-white/10 pb-6 mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
              {filters.gender === 'men'
                ? "Men's Sportswear Collection"
                : filters.gender === 'women'
                ? "Women's Sportswear Collection"
                : 'Performance Sportswear'}
            </h1>
            <p className="text-sm text-[#888888] mt-1 max-w-2xl">
              Breathable dry-fit tees, jerseys, high-support sports bras, compression gear, tracksuits, and athletic shoes.
            </p>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C6F432] bg-[#181818] border border-white/10 px-3 py-1.5 w-fit">
            {filteredApparel.length} Styles
          </span>
        </div>

        {/* Men's / Women's Collection Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { label: 'All Collections', val: 'all' },
            { label: "Men's Collection", val: 'men' },
            { label: "Women's Collection", val: 'women' },
          ].map((tab) => (
            <button
              key={tab.val}
              onClick={() => handleGenderTab(tab.val)}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider border transition-colors ${
                filters.gender === tab.val
                  ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                  : 'bg-[#181818] text-neutral-300 border-white/10 hover:border-white/30'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search + Sort */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search jerseys, sports bras, leggings, tracksuits, shoes..."
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 bg-[#181818] border border-white/15 px-4 py-2.5 text-xs font-bold uppercase text-white"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#C6F432]" /> Filters
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#181818] border border-white/15 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6F432]"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        <div className="flex gap-8">
          <FilterSidebar
            mobileOpen={mobileFiltersOpen}
            onCloseMobile={() => setMobileFiltersOpen(false)}
            filters={filters}
            setFilters={setFilters}
            availableSports={availableSports}
            availableBrands={availableBrands}
            availableSizes={availableSizes}
            availableColors={availableColors}
            showGenderFilter={true}
            onReset={resetFilters}
          />

          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-96 bg-[#181818] animate-pulse border border-white/10" />
                ))}
              </div>
            ) : filteredApparel.length === 0 ? (
              <div className="bg-[#181818] border border-white/10 p-12 text-center">
                <h3 className="font-heading text-2xl font-bold uppercase text-white mb-2">
                  No Apparel Found
                </h3>
                <button
                  onClick={resetFilters}
                  className="mt-3 bg-[#C6F432] text-[#101010] font-bold uppercase text-xs px-6 py-3"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredApparel.map((item) => (
                  <ProductCard key={item._id} product={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sportswear;
