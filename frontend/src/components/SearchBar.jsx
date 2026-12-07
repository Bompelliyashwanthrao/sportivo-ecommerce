import { Search, X } from 'lucide-react';

const SearchBar = ({ value, onChange, placeholder = 'Search gear, brands, sports...' }) => {
  return (
    <div className="relative w-full">
      <Search className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#181818] border border-white/15 pl-10 pr-9 py-2.5 text-sm text-white placeholder-[#888888] focus:outline-none focus:border-[#C6F432] transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888888] hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
