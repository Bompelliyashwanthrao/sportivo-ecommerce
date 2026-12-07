import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const Hero = () => {
  return (
    <section className="relative bg-[#101010] overflow-hidden border-b border-white/10">
      {/* Background Sports Action Image + Dark Editorial Overlay */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-sportivo.jpg"
          alt="Athletes sprinting under stadium lights"
          onError={(e) => {
            e.currentTarget.src = '/images/fallback-sport.svg';
          }}
          className="w-full h-full object-cover object-center opacity-50 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101010] via-[#101010]/85 to-[#101010]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-transparent to-transparent" />
      </div>

      {/* Foreground Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-[#242424]/90 border border-white/15 px-3 py-1 mb-6">
            <span className="w-2 h-2 rounded-full bg-[#C6F432]" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432]">
              PRO PERFORMANCE COLLECTION 2026
            </span>
          </div>

          <h1 className="font-heading text-6xl sm:text-7xl lg:text-8xl font-extrabold uppercase leading-[0.9] tracking-tight text-white mb-6">
            GEAR UP.
            <br />
            <span className="text-[#C6F432]">GAME ON.</span>
          </h1>

          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed mb-9 max-w-xl">
            Everything you need to play, perform and win. Discover premium sports equipment,
            breathable athletic apparel, and complete sport-ready kits.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/equipment"
              className="inline-flex items-center gap-2 bg-[#C6F432] text-[#101010] font-bold uppercase tracking-wider text-sm px-8 py-4 hover:bg-white transition-colors"
            >
              SHOP NOW <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/build-kit"
              className="inline-flex items-center gap-2 bg-transparent border-2 border-white text-white font-bold uppercase tracking-wider text-sm px-8 py-4 hover:border-[#C6F432] hover:text-[#C6F432] transition-colors"
            >
              BUILD YOUR KIT
            </Link>
          </div>

          {/* Quick Trust Strip */}
          <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-3 gap-6 max-w-lg">
            <div>
              <p className="font-heading text-2xl sm:text-3xl font-bold text-white">50+</p>
              <p className="text-xs text-[#888888] uppercase tracking-wider">Pro Gear Items</p>
            </div>
            <div>
              <p className="font-heading text-2xl sm:text-3xl font-bold text-[#C6F432]">7</p>
              <p className="text-xs text-[#888888] uppercase tracking-wider">Major Sports</p>
            </div>
            <div>
              <p className="font-heading text-2xl sm:text-3xl font-bold text-white">25%</p>
              <p className="text-xs text-[#888888] uppercase tracking-wider">Kit Bundle Savings</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
