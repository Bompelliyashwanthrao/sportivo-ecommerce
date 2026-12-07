import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ShoppingBag, Sparkles } from 'lucide-react';
import { fetchProducts } from '../services/catalogService';
import { useCart } from '../context/CartContext';

const SPORT_BLUEPRINTS = {
  Cricket: [
    { key: 'primary', title: 'Select Cricket Bat', filter: (p) => p.sport === 'Cricket' && p.subCategory?.includes('Bat') },
    { key: 'ball', title: 'Select Cricket Ball', filter: (p) => p.sport === 'Cricket' && p.subCategory?.includes('Ball') },
    { key: 'protection', title: 'Select Helmet & Protective Gear', filter: (p) => p.sport === 'Cricket' && ['Helmets', 'Batting Gloves', 'Batting Pads', 'Wicketkeeping Gloves'].includes(p.subCategory) },
    { key: 'apparel', title: 'Select Jersey & Trousers', filter: (p) => p.category === 'sportswear' && ['Jerseys', 'Track Pants', 'Sports T-shirts'].includes(p.subCategory) },
    { key: 'shoes', title: 'Select Shoes & Kit Bag', filter: (p) => p.subCategory === 'Sports Shoes' || p.subCategory === 'Cricket Accessories' },
  ],
  Badminton: [
    { key: 'primary', title: 'Select Badminton Racket', filter: (p) => p.sport === 'Badminton' && p.subCategory?.includes('Racket') },
    { key: 'ball', title: 'Select Shuttlecocks', filter: (p) => p.sport === 'Badminton' && p.subCategory?.includes('Shuttle') },
    { key: 'protection', title: 'Select Racket Cover & Grips', filter: (p) => p.sport === 'Badminton' && ['Racket Covers', 'Grip Tapes', 'Badminton Accessories'].includes(p.subCategory) },
    { key: 'apparel', title: 'Select Match T-Shirt & Shorts', filter: (p) => p.category === 'sportswear' && ['Sports T-shirts', 'Shorts', 'Sports Shorts'].includes(p.subCategory) },
    { key: 'shoes', title: 'Select Non-Marking Court Shoes', filter: (p) => p.subCategory === 'Sports Shoes' },
  ],
  Basketball: [
    { key: 'primary', title: 'Select Basketball', filter: (p) => p.sport === 'Basketball' && p.subCategory?.includes('Basketballs') },
    { key: 'ball', title: 'Select Hoop or Net', filter: (p) => p.sport === 'Basketball' && ['Basketball Hoops', 'Basketball Nets'].includes(p.subCategory) },
    { key: 'protection', title: 'Select Training Accessories', filter: (p) => p.sport === 'Basketball' && p.subCategory?.includes('Accessories') },
    { key: 'apparel', title: 'Select Jersey & Training Shorts', filter: (p) => p.category === 'sportswear' && ['Jerseys', 'Shorts', 'Training Outfits'].includes(p.subCategory) },
    { key: 'shoes', title: 'Select Court Shoes', filter: (p) => p.subCategory === 'Sports Shoes' },
  ],
  Volleyball: [
    { key: 'primary', title: 'Select Match Volleyball', filter: (p) => p.sport === 'Volleyball' && p.subCategory === 'Volleyballs' },
    { key: 'ball', title: 'Select Volleyball Net', filter: (p) => p.sport === 'Volleyball' && p.subCategory === 'Volleyball Nets' },
    { key: 'protection', title: 'Select Knee Pads & Tape', filter: (p) => p.sport === 'Volleyball' && ['Knee Pads', 'Volleyball Accessories'].includes(p.subCategory) },
    { key: 'apparel', title: 'Select Sportswear & Tracksuit', filter: (p) => p.category === 'sportswear' && ['Sports T-shirts', 'Tracksuits', 'Training Outfits'].includes(p.subCategory) },
    { key: 'shoes', title: 'Select Court Shoes', filter: (p) => p.subCategory === 'Sports Shoes' },
  ],
  Football: [
    { key: 'primary', title: 'Select Match Football', filter: (p) => p.sport === 'Football' && p.subCategory === 'Footballs' },
    { key: 'ball', title: 'Select Football Boots', filter: (p) => p.sport === 'Football' && p.subCategory === 'Football Boots' },
    { key: 'protection', title: 'Select Shin Guards & Keeper Gloves', filter: (p) => p.sport === 'Football' && ['Shin Guards', 'Goalkeeper Gloves'].includes(p.subCategory) },
    { key: 'apparel', title: 'Select Team Jersey & Shorts', filter: (p) => p.category === 'sportswear' && ['Jerseys', 'Shorts', 'Tracksuits'].includes(p.subCategory) },
    { key: 'shoes', title: 'Select Training Shoes / Kit Bag', filter: (p) => p.subCategory === 'Sports Shoes' || p.subCategory === 'Cricket Accessories' },
  ],
};

const KitBuilder = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [step, setStep] = useState(1);

  const [selectedSport, setSelectedSport] = useState('Cricket');
  const [skillLevel, setSkillLevel] = useState('Intermediate');
  const [selections, setSelections] = useState({});
  const [kitSize, setKitSize] = useState('M');
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    fetchProducts().then(({ data }) => setProducts(data || []));
  }, []);

  const blueprint = SPORT_BLUEPRINTS[selectedSport];

  // Auto-select sensible defaults when sport changes if none chosen
  const handleSelectSport = (sport) => {
    setSelectedSport(sport);
    setSelections({});
  };

  const currentGearStep = step >= 3 && step <= 7 ? blueprint[step - 3] : null;

  const currentOptions = useMemo(() => {
    if (!currentGearStep) return [];
    const matched = products.filter(currentGearStep.filter);
    return matched.length > 0 ? matched : products.slice(0, 4);
  }, [currentGearStep, products]);

  const chosenList = useMemo(() => {
    return Object.values(selections).filter(Boolean);
  }, [selections]);

  const individualTotal = chosenList.reduce((sum, item) => sum + Number(item.price), 0);
  const bundlePrice = Math.round(individualTotal * 0.9);
  const savings = individualTotal - bundlePrice;

  const handleSelectProduct = (key, prod) => {
    setSelections((prev) => ({ ...prev, [key]: prod }));
  };

  const handleAddCustomKit = () => {
    if (chosenList.length === 0) return;

    addToCart(
      {
        _id: `custom-${selectedSport.toLowerCase()}-${Date.now()}`,
        itemType: 'custom-kit',
        name: `Custom ${selectedSport} Kit (${skillLevel})`,
        brand: `SPORTIVO Custom`,
        sport: selectedSport,
        image: chosenList[0]?.images?.[0] || '/images/cricket-gear.jpg',
        price: bundlePrice,
        originalPrice: individualTotal,
        componentIds: chosenList.map((p) => p._id),
        customKitItems: chosenList.map((p) => `${p.name} (₹${p.price})`),
        stock: 15,
      },
      1,
      kitSize,
      ''
    );

    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#101010] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-white/10 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-[#C6F432] text-[#101010] text-xs font-extrabold uppercase tracking-wider px-3 py-1 mb-3">
              <Sparkles className="w-3.5 h-3.5" /> 8-STEP CUSTOMIZER • SAVE 10%
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
              BUILD YOUR OWN SPORTS KIT
            </h1>
            <p className="text-sm text-[#888888] mt-1">
              Hand-pick every item for your game and unlock an automatic 10% custom bundle discount.
            </p>
          </div>
          <div className="text-left md:text-right">
            <span className="text-xs uppercase text-[#888888] block">Step {step} of 8</span>
            <span className="font-heading text-2xl font-bold text-[#C6F432]">
              {selectedSport} • {skillLevel}
            </span>
          </div>
        </div>

        {/* 8-Step Progress Bar */}
        <div className="grid grid-cols-8 gap-1.5 mb-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <button
              key={s}
              onClick={() => setStep(s)}
              className={`h-2 transition-colors ${
                s <= step ? 'bg-[#C6F432]' : 'bg-[#242424]'
              }`}
              title={`Step ${s}`}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Interactive Step Panel */}
          <div className="lg:col-span-8 bg-[#181818] border border-white/10 p-6 sm:p-8">
            {/* STEP 1: SELECT SPORT */}
            {step === 1 && (
              <div>
                <h2 className="font-heading text-3xl font-extrabold uppercase text-white mb-2">
                  Step 1: Select Your Sport
                </h2>
                <p className="text-sm text-[#888888] mb-6">
                  Choose the sport you want to assemble a customized kit for.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {Object.keys(SPORT_BLUEPRINTS).map((sport) => (
                    <button
                      key={sport}
                      onClick={() => handleSelectSport(sport)}
                      className={`p-5 border text-left transition-all ${
                        selectedSport === sport
                          ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                          : 'bg-[#101010] text-white border-white/15 hover:border-white/40'
                      }`}
                    >
                      <span className="font-heading text-2xl font-extrabold uppercase block">
                        {sport}
                      </span>
                      <span
                        className={`text-xs ${
                          selectedSport === sport ? 'text-[#101010]/80' : 'text-[#888888]'
                        }`}
                      >
                        5 Gear Steps
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: SELECT SKILL LEVEL */}
            {step === 2 && (
              <div>
                <h2 className="font-heading text-3xl font-extrabold uppercase text-white mb-2">
                  Step 2: Select Skill Level
                </h2>
                <p className="text-sm text-[#888888] mb-6">
                  Tell us your playing level to personalize your kit profile.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      level: 'Beginner',
                      desc: 'Great for academy learners, school teams, and weekend players.',
                    },
                    {
                      level: 'Intermediate',
                      desc: 'Balanced performance and durability for regular club matches.',
                    },
                    {
                      level: 'Professional',
                      desc: 'Tournament-certified match gear for competitive athletes.',
                    },
                  ].map((item) => (
                    <button
                      key={item.level}
                      onClick={() => setSkillLevel(item.level)}
                      className={`p-5 border text-left transition-all ${
                        skillLevel === item.level
                          ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                          : 'bg-[#101010] text-white border-white/15 hover:border-white/40'
                      }`}
                    >
                      <span className="font-heading text-2xl font-extrabold uppercase block mb-1">
                        {item.level}
                      </span>
                      <span
                        className={`text-xs leading-relaxed block ${
                          skillLevel === item.level ? 'text-[#101010]/80' : 'text-[#888888]'
                        }`}
                      >
                        {item.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEPS 3-7: SELECT EACH GEAR PIECE */}
            {step >= 3 && step <= 7 && currentGearStep && (
              <div>
                <h2 className="font-heading text-3xl font-extrabold uppercase text-white mb-2">
                  Step {step}: {currentGearStep.title}
                </h2>
                <p className="text-sm text-[#888888] mb-6">
                  Pick one item below (or skip if you already own this item).
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {currentOptions.map((prod) => {
                    const isSelected = selections[currentGearStep.key]?._id === prod._id;
                    return (
                      <button
                        key={prod._id}
                        type="button"
                        onClick={() => handleSelectProduct(currentGearStep.key, prod)}
                        className={`flex gap-3 p-3.5 border text-left transition-all ${
                          isSelected
                            ? 'bg-[#242424] border-[#C6F432]'
                            : 'bg-[#101010] border-white/10 hover:border-white/30'
                        }`}
                      >
                        <img
                          src={prod.images?.[0] || '/images/fallback-sport.svg'}
                          alt={prod.name}
                          onError={(e) => {
                            e.currentTarget.src = '/images/fallback-sport.svg';
                          }}
                          className="w-16 h-16 object-cover bg-[#242424] shrink-0"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold uppercase text-[#C6F432]">
                              {prod.brand}
                            </p>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-[#C6F432]" />}
                          </div>
                          <p className="text-sm font-semibold text-white line-clamp-2">
                            {prod.name}
                          </p>
                          <p className="text-sm font-extrabold text-white mt-1">
                            ₹{Number(prod.price).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 8: FINAL KIT SUMMARY */}
            {step === 8 && (
              <div>
                <h2 className="font-heading text-3xl font-extrabold uppercase text-white mb-2">
                  Step 8: Final Custom Kit Summary
                </h2>
                <p className="text-sm text-[#888888] mb-6">
                  Review your custom {selectedSport} ({skillLevel}) kit and choose your apparel/shoe size.
                </p>

                {chosenList.length === 0 ? (
                  <div className="bg-[#101010] border border-white/10 p-8 text-center">
                    <p className="text-sm text-[#888888] mb-4">
                      You haven&apos;t selected any products yet. Go back to Steps 3–7 to pick gear.
                    </p>
                    <button
                      onClick={() => setStep(3)}
                      className="bg-[#C6F432] text-[#101010] font-bold uppercase text-xs px-5 py-3"
                    >
                      Select Gear Now
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 mb-6">
                      {chosenList.map((item) => (
                        <div
                          key={item._id}
                          className="flex items-center justify-between bg-[#101010] border border-white/10 p-3.5"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={item.images?.[0] || '/images/fallback-sport.svg'}
                              alt={item.name}
                              className="w-12 h-12 object-cover"
                            />
                            <div>
                              <p className="text-sm font-semibold text-white">{item.name}</p>
                              <p className="text-xs text-[#888888]">{item.brand} • {item.subCategory}</p>
                            </div>
                          </div>
                          <span className="font-bold text-white text-sm">
                            ₹{Number(item.price).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mb-6">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2">
                        Select Apparel / Shoe Size for Kit
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {['S', 'M', 'L', 'XL'].map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setKitSize(sz)}
                            className={`px-4 py-2 text-xs font-bold border ${
                              kitSize === sz
                                ? 'bg-[#C6F432] text-[#101010] border-[#C6F432]'
                                : 'bg-[#101010] text-white border-white/15'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={handleAddCustomKit}
                      className={`w-full py-4 font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors ${
                        addedToCart
                          ? 'bg-white text-[#101010]'
                          : 'bg-[#C6F432] text-[#101010] hover:bg-white'
                      }`}
                    >
                      {addedToCart ? (
                        <>
                          <Check className="w-4 h-4" /> Custom Kit Added to Cart!
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" /> Add Custom Kit to Cart • ₹
                          {bundlePrice.toLocaleString('en-IN')}
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-white/15 text-xs font-bold uppercase text-white disabled:opacity-40"
              >
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>
              {step < 8 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(8, s + 1))}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#C6F432] text-[#101010] text-xs font-bold uppercase hover:bg-white transition-colors"
                >
                  Next Step <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  to="/cart"
                  className="inline-flex items-center gap-2 px-6 py-2.5 border border-[#C6F432] text-[#C6F432] text-xs font-bold uppercase hover:bg-[#C6F432] hover:text-[#101010] transition-colors"
                >
                  Go to Cart →
                </Link>
              )}
            </div>
          </div>

          {/* Right: Live Kit Summary Panel */}
          <div className="lg:col-span-4">
            <div className="bg-[#181818] border border-white/10 p-6 sticky top-28">
              <h3 className="font-heading text-2xl font-extrabold uppercase text-white mb-1">
                Live Kit Builder
              </h3>
              <p className="text-xs text-[#C6F432] font-bold uppercase mb-4">
                {selectedSport} • {skillLevel}
              </p>

              <div className="space-y-2.5 mb-5 max-h-64 overflow-y-auto pr-1">
                {blueprint.map((bp, idx) => {
                  const picked = selections[bp.key];
                  return (
                    <div
                      key={bp.key}
                      onClick={() => setStep(idx + 3)}
                      className="cursor-pointer bg-[#101010] border border-white/10 hover:border-[#C6F432]/60 p-3 text-xs"
                    >
                      <span className="text-[#888888] block text-[10px] uppercase">
                        Step {idx + 3}: {bp.title}
                      </span>
                      {picked ? (
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-white font-semibold truncate pr-2">
                            {picked.name}
                          </span>
                          <span className="text-[#C6F432] font-bold shrink-0">
                            ₹{Number(picked.price).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ) : (
                        <span className="text-neutral-500 italic mt-1 block">
                          Not selected yet
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-neutral-300">
                  <span>Items Selected</span>
                  <span>{chosenList.length} / 5</span>
                </div>
                <div className="flex justify-between text-neutral-300">
                  <span>Individual Total</span>
                  <span className="line-through text-[#888888]">
                    ₹{individualTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>Custom Bundle Discount (10%)</span>
                  <span>-₹{savings.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-xl font-extrabold text-white pt-2 border-t border-white/10">
                  <span>Kit Price</span>
                  <span className="text-[#C6F432]">₹{bundlePrice.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KitBuilder;
