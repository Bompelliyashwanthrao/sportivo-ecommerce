import { X, RotateCcw } from 'lucide-react';

const FilterContent = ({
  filters,
  setFilters,
  availableSports = [],
  availableBrands = [],
  availableSizes = [],
  availableColors = [],
  showGenderFilter = false,
  onReset,
}) => {
  const toggleArrayValue = (key, value) => {
    setFilters((prev) => {
      const current = prev[key] || [];
      const exists = current.includes(value);
      return {
        ...prev,
        [key]: exists ? current.filter((v) => v !== value) : [...current, value],
      };
    });
  };

  return (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <h3 className="font-heading text-xl font-bold uppercase tracking-wider text-white">
          Filters
        </h3>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#C6F432] hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Collection / Gender Filter (for Sportswear) */}
      {showGenderFilter && (
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2.5">
            Collection
          </h4>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'All', value: 'all' },
              { label: "Men's", value: 'men' },
              { label: "Women's", value: 'women' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilters((p) => ({ ...p, gender: opt.value }))}
                className={`px-3 py-1.5 text-xs font-bold uppercase border transition-colors ${
                  filters.gender === opt.value
                    ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                    : 'bg-[#181818] text-neutral-300 border-white/15 hover:border-white/40'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sport Filter */}
      {availableSports.length > 0 && (
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2.5">
            Sport
          </h4>
          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {availableSports.map((sport) => (
              <label key={sport} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={(filters.sports || []).includes(sport)}
                  onChange={() => toggleArrayValue('sports', sport)}
                  className="accent-[#C6F432] w-4 h-4"
                />
                <span className="text-neutral-300 group-hover:text-white">{sport}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Brand Filter */}
      {availableBrands.length > 0 && (
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2.5">
            Brand
          </h4>
          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {availableBrands.map((brand) => (
              <label key={brand} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={(filters.brands || []).includes(brand)}
                  onChange={() => toggleArrayValue('brands', brand)}
                  className="accent-[#C6F432] w-4 h-4"
                />
                <span className="text-neutral-300 group-hover:text-white">{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#888888]">
            Max Price
          </h4>
          <span className="text-xs font-bold text-[#C6F432]">
            ₹{Number(filters.maxPrice || 10000).toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={400}
          max={10000}
          step={200}
          value={filters.maxPrice || 10000}
          onChange={(e) => setFilters((p) => ({ ...p, maxPrice: Number(e.target.value) }))}
          className="w-full accent-[#C6F432] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#888888] mt-1">
          <span>₹400</span>
          <span>₹10,000+</span>
        </div>
      </div>

      {/* Size Filter */}
      {availableSizes.length > 0 && (
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2.5">
            Size
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {availableSizes.slice(0, 12).map((size) => {
              const active = (filters.sizes || []).includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleArrayValue('sizes', size)}
                  className={`px-2.5 py-1 text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                      : 'bg-[#181818] text-neutral-300 border-white/15 hover:border-white/40'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Color Filter */}
      {availableColors.length > 0 && (
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2.5">
            Color
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {availableColors.slice(0, 10).map((color) => {
              const active = (filters.colors || []).includes(color);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => toggleArrayValue('colors', color)}
                  className={`px-2.5 py-1 text-xs border transition-colors ${
                    active
                      ? 'bg-[#C6F432] text-[#101010] border-[#C6F432] font-bold'
                      : 'bg-[#181818] text-neutral-300 border-white/15 hover:border-white/40'
                  }`}
                >
                  {color}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Minimum Rating */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2">
          Minimum Rating
        </h4>
        <div className="flex flex-col gap-1.5">
          {[4.5, 4.0, 0].map((r) => (
            <label key={r} className="flex items-center gap-2 cursor-pointer text-neutral-300">
              <input
                type="radio"
                name="minRating"
                checked={filters.minRating === r}
                onChange={() => setFilters((p) => ({ ...p, minRating: r }))}
                className="accent-[#C6F432]"
              />
              <span>{r === 0 ? 'All Ratings' : `${r}★ & above`}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(filters.inStockOnly)}
            onChange={(e) => setFilters((p) => ({ ...p, inStockOnly: e.target.checked }))}
            className="accent-[#C6F432] w-4 h-4"
          />
          <span className="text-neutral-200 font-medium">In Stock Only</span>
        </label>
      </div>
    </div>
  );
};

const FilterSidebar = ({
  mobileOpen,
  onCloseMobile,
  ...props
}) => {
  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#141414] border border-white/10 p-5 h-fit sticky top-28">
        <FilterContent {...props} />
      </aside>

      {/* Mobile Slide-Out Filter Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/75" onClick={onCloseMobile} />
          <div className="relative w-80 max-w-[85vw] bg-[#101010] border-r border-white/15 h-full overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="font-heading text-xl font-bold uppercase text-white">
                Filter Gear
              </span>
              <button
                onClick={onCloseMobile}
                className="p-1 text-[#888888] hover:text-white"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterContent {...props} />
            <button
              onClick={onCloseMobile}
              className="mt-6 w-full bg-[#C6F432] text-[#101010] font-bold uppercase text-xs py-3 tracking-wider"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default FilterSidebar;
