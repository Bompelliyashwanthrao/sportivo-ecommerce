import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, ChevronRight, PackageCheck, ShoppingBag, Wrench } from 'lucide-react';
import { fetchKits } from '../services/catalogService';
import { useCart } from '../context/CartContext';

const SportsKits = () => {
  const [searchParams] = useSearchParams();
  const initialSport = searchParams.get('sport') || 'all';

  const [kits, setKits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSport, setSelectedSport] = useState(initialSport);
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [kitSizes, setKitSizes] = useState({});
  const [addedId, setAddedId] = useState(null);

  const { addToCart } = useCart();

  useEffect(() => {
    setSelectedSport(searchParams.get('sport') || 'all');
  }, [searchParams]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data } = await fetchKits();
      setKits(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const filteredKits = useMemo(() => {
    return kits.filter((k) => {
      const sportOk =
        selectedSport === 'all' || k.sport.toLowerCase() === selectedSport.toLowerCase();
      const levelOk =
        selectedLevel === 'all' || k.level.toLowerCase() === selectedLevel.toLowerCase();
      return sportOk && levelOk;
    });
  }, [kits, selectedSport, selectedLevel]);

  const handleAddKit = (kit) => {
    const chosenSize = kitSizes[kit._id] || kit.sizes?.[0] || 'M';
    addToCart(
      {
        ...kit,
        itemType: 'kit',
        brand: `${kit.sport} • ${kit.level}`,
      },
      1,
      chosenSize,
      ''
    );
    setAddedId(kit._id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="min-h-screen bg-[#101010] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-xs text-[#888888] mb-4">
          <Link to="/" className="hover:text-[#C6F432]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-white">Complete Sports Kits</span>
        </nav>

        {/* Header Banner */}
        <div className="bg-[#181818] border border-white/10 p-6 sm:p-10 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <span className="inline-block bg-[#C6F432] text-[#101010] text-xs font-extrabold uppercase tracking-widest px-3 py-1 mb-3">
              ALL-IN-ONE SPORT BUNDLES
            </span>
            <h1 className="font-heading text-4xl sm:text-6xl font-extrabold uppercase text-white leading-none">
              COMPLETE SPORTS KITS
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 mt-3 max-w-2xl">
              Pre-curated Beginner, Intermediate, and Professional bundles containing every essential piece of equipment, apparel, and footwear—with up to 25% bundle savings.
            </p>
          </div>
          <Link
            to="/build-kit"
            className="shrink-0 inline-flex items-center gap-2 bg-[#C6F432] text-[#101010] font-bold uppercase tracking-wider text-xs px-6 py-4 hover:bg-white transition-colors"
          >
            <Wrench className="w-4 h-4" /> Build Custom Kit Instead
          </Link>
        </div>

        {/* Sport & Skill Level Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {['all', 'Cricket', 'Badminton', 'Basketball', 'Volleyball', 'Football'].map((s) => (
              <button
                key={s}
                onClick={() => setSelectedSport(s)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors ${
                  selectedSport.toLowerCase() === s.toLowerCase()
                    ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                    : 'bg-[#181818] text-neutral-300 border-white/10 hover:border-white/30'
                }`}
              >
                {s === 'all' ? 'All Sports' : s}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {['all', 'Beginner', 'Intermediate', 'Professional'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                  selectedLevel === lvl
                    ? 'bg-white text-[#101010] border-white font-bold'
                    : 'bg-[#181818] text-neutral-300 border-white/10 hover:border-white/30'
                }`}
              >
                {lvl === 'all' ? 'All Levels' : lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Kits Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[460px] bg-[#181818] animate-pulse border border-white/10" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredKits.map((kit) => {
              const activeSize = kitSizes[kit._id] || kit.sizes?.[0] || 'M';
              const isAdded = addedId === kit._id;

              return (
                <div
                  key={kit._id}
                  className="bg-[#181818] border border-white/10 hover:border-[#C6F432]/60 transition-all flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-[#242424] overflow-hidden">
                    <img
                      src={kit.image}
                      alt={kit.name}
                      onError={(e) => {
                        e.currentTarget.src = '/images/fallback-sport.svg';
                      }}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="bg-[#C6F432] text-[#101010] text-[11px] font-extrabold uppercase px-2.5 py-0.5">
                        {kit.sport}
                      </span>
                      <span className="bg-[#101010]/90 text-white text-[11px] font-bold uppercase px-2.5 py-0.5 border border-white/20">
                        {kit.level}
                      </span>
                    </div>
                    <span className="absolute top-3 right-3 bg-emerald-500 text-[#101010] text-[11px] font-extrabold px-2 py-0.5">
                      SAVE {kit.discount}%
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h2 className="font-heading text-2xl font-extrabold uppercase text-white">
                        {kit.name}
                      </h2>
                      <p className="text-xs text-[#888888] mt-1 leading-relaxed">
                        {kit.description}
                      </p>

                      {/* Included Items Breakdown */}
                      <div className="mt-4 bg-[#121212] border border-white/10 p-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#C6F432] flex items-center gap-1.5 mb-2">
                          <PackageCheck className="w-3.5 h-3.5" />
                          Included in this Kit ({kit.includedProducts?.length || 0} items):
                        </p>
                        <ul className="grid grid-cols-1 gap-1 text-xs text-neutral-300">
                          {(kit.includedProducts || []).map((item, idx) => (
                            <li key={idx} className="flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-[#C6F432] shrink-0" />
                              {item.name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div>
                      {/* Size Selector */}
                      <div className="mb-4">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#888888] mb-1.5">
                          Select Kit Apparel / Shoe Size
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {(kit.sizes || ['S', 'M', 'L', 'XL']).map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() =>
                                setKitSizes((prev) => ({ ...prev, [kit._id]: sz }))
                              }
                              className={`px-2.5 py-1 text-xs font-bold border transition-colors ${
                                activeSize === sz
                                  ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                                  : 'bg-[#101010] text-neutral-300 border-white/15 hover:border-white/40'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Pricing */}
                      <div className="flex items-baseline justify-between border-t border-white/10 pt-3 mb-4">
                        <div>
                          <span className="text-[11px] text-[#888888] block">
                            Individual Total: <span className="line-through">₹{Number(kit.originalPrice).toLocaleString('en-IN')}</span>
                          </span>
                          <span className="text-2xl font-extrabold text-white">
                            ₹{Number(kit.kitPrice).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[#C6F432]">
                          You save ₹{Number(kit.originalPrice - kit.kitPrice).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <button
                        onClick={() => handleAddKit(kit)}
                        className={`w-full py-3 font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors ${
                          isAdded
                            ? 'bg-white text-[#101010]'
                            : 'bg-[#C6F432] text-[#101010] hover:bg-white'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-4 h-4" /> Kit Added to Cart
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-4 h-4" /> Add Complete Kit to Cart
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SportsKits;
