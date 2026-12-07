import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import Hero from '../components/Hero';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import { fetchKits, fetchProducts } from '../services/catalogService';

const SPORTS_GRID = [
  { name: 'Cricket', image: '/images/cricket-bat.jpg', count: 'Bats, Balls & Gear' },
  { name: 'Badminton', image: '/images/badminton.jpg', count: 'Rackets & Shuttles' },
  { name: 'Basketball', image: '/images/basketball.jpg', count: 'Hoops & Match Balls' },
  { name: 'Volleyball', image: '/images/volleyball.jpg', count: 'Pro Balls & Nets' },
  { name: 'Football', image: '/images/football.jpg', count: 'Boots, Balls & Guards' },
  { name: 'Tennis', image: '/images/tennis.jpg', count: 'Rackets & Felt Balls' },
  { name: 'Fitness', image: '/images/fitness-dumbbells.jpg', count: 'Dumbbells & Mats' },
];

const CUSTOMER_REVIEWS = [
  {
    name: 'Aarav Kulkarni',
    sport: 'Club Cricketer • Pune',
    rating: 5,
    text: 'Ordered the Cricket Pro Tournament Kit. Every item from the willow bat to the titanium helmet arrived match-ready and saved me ₹5,900 compared to buying individually.',
  },
  {
    name: 'Sneha Nair',
    sport: 'State Badminton Player • Kochi',
    rating: 5,
    text: 'The Yonex Astrox racket and non-marking court shoes arrived in 48 hours. Build Your Kit made putting together my tournament bag effortless.',
  },
  {
    name: 'Rohan Mehta',
    sport: 'Marathoner & Trainer • Bengaluru',
    rating: 5,
    text: 'Sportivo AeroDry tees and hex dumbbells are unbeatable for the price. Clean checkout, crisp packaging, zero compromises.',
  },
];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [kits, setKits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      setLoading(true);
      const [prodRes, kitRes] = await Promise.all([fetchProducts(), fetchKits()]);
      setProducts(prodRes.data || []);
      setKits(kitRes.data || []);
      setLoading(false);
    };
    loadHomeData();
  }, []);

  const trending = products.filter((p) => p.isTrending).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestsellers = products.filter((p) => p.isBestseller).slice(0, 4);
  const specialOffers = [...products]
    .sort((a, b) => (b.discount || 0) - (a.discount || 0))
    .slice(0, 4);

  return (
    <div className="bg-[#101010]">
      {/* C. Hero Section */}
      <Hero />

      {/* D. Shop by Category (3 Large Category Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
              CORE COLLECTIONS
            </p>
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
              SHOP BY CATEGORY
            </h2>
          </div>
          <Link
            to="/equipment"
            className="text-sm font-semibold text-neutral-300 hover:text-[#C6F432] inline-flex items-center gap-1"
          >
            Explore Full Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CategoryCard
            title="Sports Equipment"
            subtitle="Match-grade bats, rackets, balls, nets & protective gear."
            image="/images/cricket-gear.jpg"
            to="/equipment"
            badge="7 Sports"
          />
          <CategoryCard
            title="Sportswear"
            subtitle="Men's & Women's performance tees, leggings, tracksuits & shoes."
            image="/images/mens-sportswear.jpg"
            to="/sportswear"
            badge="Men & Women"
          />
          <CategoryCard
            title="Complete Sports Kits"
            subtitle="Beginner, Intermediate & Pro full-sport bundles up to 25% off."
            image="/images/football-boots.jpg"
            to="/kits"
            badge="Save 25%"
          />
        </div>
      </section>

      {/* E. Shop by Sport */}
      <section className="bg-[#161616] border-y border-white/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
              PICK YOUR ARENA
            </p>
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
              SHOP BY SPORT
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
            {SPORTS_GRID.map((sport) => (
              <Link
                key={sport.name}
                to={`/equipment/${sport.name.toLowerCase()}`}
                className="group relative bg-[#242424] border border-white/10 hover:border-[#C6F432] overflow-hidden transition-all"
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <img
                    src={sport.image}
                    alt={sport.name}
                    onError={(e) => {
                      e.currentTarget.src = '/images/fallback-sport.svg';
                    }}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-85"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <h3 className="font-heading text-xl font-extrabold uppercase text-white group-hover:text-[#C6F432]">
                    {sport.name}
                  </h3>
                  <p className="text-[11px] text-neutral-300">{sport.count}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* F. Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
              ATHLETE FAVORITES
            </p>
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
              TRENDING NOW
            </h2>
          </div>
          <Link
            to="/equipment"
            className="text-sm font-semibold text-neutral-300 hover:text-[#C6F432] inline-flex items-center gap-1"
          >
            View All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-96 bg-[#181818] animate-pulse border border-white/10" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trending.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* G. Complete Sports Kits Showcase */}
      <section className="bg-[#F5F5F0] text-[#101010] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <span className="inline-block bg-[#101010] text-[#C6F432] text-xs font-extrabold uppercase tracking-widest px-3 py-1 mb-4">
                COMPLETE BUNDLES &amp; CUSTOM BUILDER
              </span>
              <h2 className="font-heading text-4xl sm:text-6xl font-extrabold uppercase leading-[0.95] text-[#101010] mb-4">
                EVERYTHING YOU NEED. ONE COMPLETE KIT.
              </h2>
              <p className="text-neutral-700 text-base leading-relaxed mb-6">
                Stop hunting item by item. Choose from curated Beginner, Intermediate, and
                Professional kits for Cricket, Badminton, Basketball, Volleyball, and Football—or
                customize every piece yourself and save an extra 10%.
              </p>

              <ul className="space-y-2.5 mb-8 text-sm font-medium text-neutral-800">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#101010]" />
                  Up to 25% bundle savings vs. individual retail prices
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#101010]" />
                  Available in Beginner, Intermediate &amp; Professional tiers
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#101010]" />
                  Interactive 8-step Custom Kit Builder included
                </li>
              </ul>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/kits"
                  className="bg-[#101010] text-white font-bold uppercase tracking-wider text-xs px-7 py-4 hover:bg-[#242424] transition-colors inline-flex items-center gap-2"
                >
                  EXPLORE COMPLETE KITS <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/build-kit"
                  className="bg-[#C6F432] text-[#101010] font-bold uppercase tracking-wider text-xs px-7 py-4 border border-[#101010] hover:bg-white transition-colors inline-flex items-center gap-2"
                >
                  <Wrench className="w-4 h-4" /> BUILD YOUR OWN KIT
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {kits.slice(0, 4).map((kit) => (
                <Link
                  key={kit._id}
                  to={`/kits?sport=${kit.sport.toLowerCase()}`}
                  className="bg-white border border-neutral-200 hover:border-[#101010] p-4 transition-all group"
                >
                  <div className="aspect-[16/10] bg-neutral-100 overflow-hidden mb-3">
                    <img
                      src={kit.image}
                      alt={kit.name}
                      onError={(e) => {
                        e.currentTarget.src = '/images/fallback-sport.svg';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider bg-[#C6F432] text-[#101010] px-2 py-0.5 mb-1.5">
                    {kit.sport} • {kit.level}
                  </span>
                  <h3 className="font-heading text-xl font-bold uppercase text-[#101010] line-clamp-1">
                    {kit.name}
                  </h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-bold text-base text-[#101010]">
                      ₹{Number(kit.kitPrice).toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-neutral-500 line-through">
                      ₹{Number(kit.originalPrice).toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 ml-auto">
                      {kit.discount}% OFF
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* H. Sportswear Showcase (Separate Men's & Women's Collections) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
            ENGINEERED APPAREL
          </p>
          <h2 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
            SPORTSWEAR COLLECTIONS
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Men's Collection Promo */}
          <div className="relative bg-[#181818] border border-white/10 overflow-hidden group">
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src="/images/mens-sportswear.jpg"
                alt="Men's Sportswear Collection"
                onError={(e) => {
                  e.currentTarget.src = '/images/fallback-sport.svg';
                }}
                className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/50 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C6F432]">
                MEN&apos;S PERFORMANCE
              </span>
              <h3 className="font-heading text-3xl sm:text-4xl font-extrabold uppercase text-white mt-1 mb-2">
                BUILT FOR ENDURANCE
              </h3>
              <p className="text-sm text-neutral-300 mb-4 max-w-md">
                AeroDry tees, match jerseys, compression wear, tapered track pants, and court shoes.
              </p>
              <Link
                to="/sportswear?gender=men"
                className="inline-flex items-center gap-2 bg-[#C6F432] text-[#101010] font-bold uppercase text-xs tracking-wider px-5 py-3 hover:bg-white transition-colors"
              >
                SHOP MEN&apos;S <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Women's Collection Promo */}
          <div className="relative bg-[#181818] border border-white/10 overflow-hidden group">
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src="/images/womens-sportswear.jpg"
                alt="Women's Sportswear Collection"
                onError={(e) => {
                  e.currentTarget.src = '/images/fallback-sport.svg';
                }}
                className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/50 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C6F432]">
                WOMEN&apos;S PERFORMANCE
              </span>
              <h3 className="font-heading text-3xl sm:text-4xl font-extrabold uppercase text-white mt-1 mb-2">
                UNSTOPPABLE MOTION
              </h3>
              <p className="text-sm text-neutral-300 mb-4 max-w-md">
                High-support sports bras, squat-proof leggings, breathable tops, tracksuits &amp; shoes.
              </p>
              <Link
                to="/sportswear?gender=women"
                className="inline-flex items-center gap-2 bg-white text-[#101010] font-bold uppercase text-xs tracking-wider px-5 py-3 hover:bg-[#C6F432] transition-colors"
              >
                SHOP WOMEN&apos;S <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* I1. New Arrivals */}
      <section className="bg-[#151515] border-t border-white/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
                JUST DROPPED
              </p>
              <h2 className="font-heading text-4xl font-extrabold uppercase text-white">
                NEW ARRIVALS
              </h2>
            </div>
            <Link
              to="/equipment?sort=newest"
              className="text-sm font-semibold text-neutral-300 hover:text-[#C6F432]"
            >
              See All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* I2. Bestselling Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
              TOP RATED GEAR
            </p>
            <h2 className="font-heading text-4xl font-extrabold uppercase text-white">
              BESTSELLING PRODUCTS
            </h2>
          </div>
          <Link
            to="/equipment?sort=popularity"
            className="text-sm font-semibold text-neutral-300 hover:text-[#C6F432]"
          >
            View Bestsellers →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestsellers.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>

      {/* I3. Special Offers */}
      <section className="bg-[#181818] border-y border-white/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block bg-[#C6F432] text-[#101010] text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 mb-2">
                LIMITED TIME DEALS
              </span>
              <h2 className="font-heading text-4xl font-extrabold uppercase text-white">
                SPECIAL OFFERS — UP TO 33% OFF
              </h2>
            </div>
            <Link
              to="/equipment?offers=true"
              className="text-sm font-semibold text-[#C6F432] hover:underline"
            >
              Shop All Deals →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {specialOffers.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* I4. Why Choose Sportivo? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
            THE SPORTIVO STANDARD
          </p>
          <h2 className="font-heading text-4xl sm:text-5xl font-extrabold uppercase text-white">
            WHY CHOOSE SPORTIVO?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Award,
              title: '100% Authentic Gear',
              desc: 'Sourced directly from top brands including Yonex, SG, Spalding, Nike, and Adidas.',
            },
            {
              icon: Truck,
              title: 'Free Express Shipping',
              desc: 'Zero delivery charges across India on all orders above ₹999 with fast dispatch.',
            },
            {
              icon: Zap,
              title: 'All-In-One Kit Savings',
              desc: 'Save up to 25% on curated Beginner, Intermediate & Pro complete sport kits.',
            },
            {
              icon: ShieldCheck,
              title: 'Verified Quality & Returns',
              desc: '7-day hassle-free size exchanges and strict inspection on every bat, racket & shoe.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-[#181818] border border-white/10 p-6">
                <div className="w-11 h-11 bg-[#C6F432] text-[#101010] flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl font-bold uppercase text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#888888] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* I5. Customer Reviews */}
      <section className="bg-[#141414] border-t border-white/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
              COMMUNITY FEEDBACK
            </p>
            <h2 className="font-heading text-4xl font-extrabold uppercase text-white">
              TRUSTED BY PLAYERS ACROSS INDIA
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_REVIEWS.map((rev) => (
              <div key={rev.name} className="bg-[#1C1C1C] border border-white/10 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-[#C6F432] text-[#C6F432]"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-neutral-200 leading-relaxed mb-6">
                    &ldquo;{rev.text}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-white/10">
                  <p className="font-semibold text-white text-sm">{rev.name}</p>
                  <p className="text-xs text-[#888888]">{rev.sport}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
