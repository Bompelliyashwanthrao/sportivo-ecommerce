import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import FilterSidebar from '../components/FilterSidebar';
import { fetchProducts } from '../services/catalogService';

const SPORT_DESCRIPTIONS = {
  cricket: 'English willow bats, match leather & tennis balls, stumps, gloves, pads, and ICC-spec helmets.',
  badminton: 'Full-graphite rackets, duck feather shuttlecocks, court nets, covers, and grip tapes.',
  basketball: 'Composite leather basketballs, breakaway hoops, all-weather nets, and agility cones.',
  volleyball: 'Aerodynamic match volleyballs, competition nets, gel knee pads, and court accessories.',
  football: 'Thermo-bonded match balls, firm-ground cleats, shin guards, and goalkeeper gloves.',
  tennis: 'Carbon tennis rackets, ITF pressurized balls, tournament nets, and vibration dampeners.',
  fitness: 'Rubber hex dumbbells, resistance loop bands, speed jump ropes, and non-slip yoga mats.',
};

const Equipment = () => {
  const { sport: sportParam } = useParams();
  const [searchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || 'popularity';
  const isOffers = searchParams.get('offers') === 'true';

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [sortBy, setSortBy] = useState(initialSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    sports: sportParam ? [sportParam.charAt(0).toUpperCase() + sportParam.slice(1)] : [],
    brands: [],
    sizes: [],
    colors: [],
    maxPrice: 10000,
    minRating: 0,
    inStockOnly: false,
  });

  // Sync URL sport param changes
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      sports: sportParam
        ? [sportParam.charAt(0).toUpperCase() + sportParam.slice(1)]
        : [],
    }));
  }, [sportParam]);

  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data } = await fetchProducts(
        initialSearch || isOffers ? {} : { category: 'equipment' }
      );
      setAllProducts(data || []);
      setLoading(false);
    };
    load();
  }, [initialSearch, isOffers]);

  const availableSports = useMemo(
    () => [...new Set(allProducts.map((p) => p.sport).filter(Boolean))],
    [allProducts]
  );
  const availableBrands = useMemo(
    () => [...new Set(allProducts.map((p) => p.brand).filter(Boolean))],
    [allProducts]
  );
  const availableSizes = useMemo(
    () => [...new Set(allProducts.flatMap((p) => p.sizes || []))],
    [allProducts]
  );
  const availableColors = useMemo(
    () => [...new Set(allProducts.flatMap((p) => p.colors || []))],
    [allProducts]
  );

  const filteredProducts = useMemo(() => {
    let list = [...allProducts];

    if (isOffers) {
      list = list.filter((p) => (p.discount || 0) >= 24);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sport.toLowerCase().includes(q) ||
          (p.subCategory || '').toLowerCase().includes(q)
      );
    }

    if (filters.sports.length > 0) {
      list = list.filter((p) =>
        filters.sports.some((s) => s.toLowerCase() === p.sport.toLowerCase())
      );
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

    // Sorting
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sortBy === 'newest')
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    else list.sort((a, b) => (b.numReviews || 0) - (a.numReviews || 0));

    return list;
  }, [allProducts, filters, searchTerm, sortBy, isOffers]);

  const resetFilters = () => {
    setSearchTerm('');
    setFilters({
      sports: sportParam ? [sportParam.charAt(0).toUpperCase() + sportParam.slice(1)] : [],
      brands: [],
      sizes: [],
      colors: [],
      maxPrice: 10000,
      minRating: 0,
      inStockOnly: false,
    });
  };

  const title = isOffers
    ? 'Special Offers & Flash Deals'
    : sportParam
    ? `${sportParam} Equipment`
    : 'Sports Equipment';

  const subtitle = isOffers
    ? 'Save big on top-rated equipment and athletic gear across all categories.'
    : sportParam
    ? SPORT_DESCRIPTIONS[sportParam.toLowerCase()] ||
      'Match-grade gear engineered for champions.'
    : 'Precision-engineered equipment for Cricket, Badminton, Basketball, Volleyball, Football, Tennis & Fitness.';

  return (
    <div className="min-h-screen bg-[#101010] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#888888] mb-4">
          <Link to="/" className="hover:text-[#C6F432]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/equipment" className="hover:text-[#C6F432]">Sports Equipment</Link>
          {sportParam && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white capitalize">{sportParam}</span>
            </>
          )}
        </nav>

        {/* Category Header */}
        <div className="border-b border-white/10 pb-6 mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
              {title}
            </h1>
            <p className="text-sm text-[#888888] mt-1 max-w-2xl">{subtitle}</p>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C6F432] bg-[#181818] border border-white/10 px-3 py-1.5 w-fit">
            {filteredProducts.length} Products
          </span>
        </div>

        {/* Sport Quick Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Link
            to="/equipment"
            className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors ${
              !sportParam
                ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                : 'bg-[#181818] text-neutral-300 border-white/10 hover:border-white/30'
            }`}
          >
            All Sports
          </Link>
          {['Cricket', 'Badminton', 'Basketball', 'Volleyball', 'Football', 'Tennis', 'Fitness'].map(
            (s) => {
              const active = sportParam?.toLowerCase() === s.toLowerCase();
              return (
                <Link
                  key={s}
                  to={`/equipment/${s.toLowerCase()}`}
                  className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors ${
                    active
                      ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                      : 'bg-[#181818] text-neutral-300 border-white/10 hover:border-white/30'
                  }`}
                >
                  {s}
                </Link>
              );
            }
          )}
        </div>

        {/* Search + Sort + Mobile Filter Trigger */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1">
            <SearchBar value={searchTerm} onChange={setSearchTerm} />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 bg-[#181818] border border-white/15 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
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

        {/* Main Sidebar + Grid */}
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
            onReset={resetFilters}
          />

          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-96 bg-[#181818] animate-pulse border border-white/10" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-[#181818] border border-white/10 p-12 text-center">
                <h3 className="font-heading text-2xl font-bold uppercase text-white mb-2">
                  No Gear Matches Your Filters
                </h3>
                <p className="text-sm text-[#888888] mb-5">
                  Try clearing some filters or searching for another sport or brand.
                </p>
                <button
                  onClick={resetFilters}
                  className="bg-[#C6F432] text-[#101010] font-bold uppercase text-xs px-6 py-3"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Equipment;
