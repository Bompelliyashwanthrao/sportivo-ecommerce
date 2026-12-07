import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#0A0A0A] border-t border-white/10 text-neutral-300">
      {/* Newsletter Strip */}
      <div className="border-b border-white/10 bg-[#141414]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <h3 className="font-heading text-3xl font-extrabold uppercase text-white tracking-wide">
              JOIN THE <span className="text-[#C6F432]">SPORTIVO</span> CLUB
            </h3>
            <p className="text-sm text-[#888888] mt-1">
              Get early access to pro gear drops, seasonal sales, and exclusive kit discounts.
            </p>
          </div>
          {subscribed ? (
            <div className="flex items-center gap-2 text-[#C6F432] font-semibold text-sm bg-[#242424] px-5 py-3 border border-[#C6F432]/40">
              <CheckCircle2 className="w-5 h-5" />
              Subscribed! Watch your inbox for 10% off your first kit.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 sm:w-80">
                <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full bg-[#101010] border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder-[#888888] focus:outline-none focus:border-[#C6F432]"
                />
              </div>
              <button
                type="submit"
                className="bg-[#C6F432] text-[#101010] font-bold uppercase tracking-wider text-xs px-6 py-3 hover:bg-white transition-colors"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <span className="inline-flex items-center justify-center w-8 h-8 bg-[#C6F432] text-[#101010] font-heading font-extrabold text-xl">
              S
            </span>
            <span className="font-heading text-2xl font-extrabold tracking-wider text-white">
              SPORTIVO
            </span>
          </Link>
          <p className="text-xs font-bold tracking-[0.2em] text-[#C6F432] mb-3">
            GEAR UP. GAME ON.
          </p>
          <p className="text-sm text-[#888888] leading-relaxed">
            India&apos;s multi-sport destination for match-grade equipment, breathable sportswear,
            and complete all-in-one athletic kits.
          </p>
        </div>

        <div>
          <h4 className="font-heading text-lg font-bold uppercase text-white tracking-wider mb-4">
            Sports Equipment
          </h4>
          <ul className="space-y-2 text-sm text-[#888888]">
            {['Cricket', 'Badminton', 'Basketball', 'Volleyball', 'Football', 'Tennis', 'Fitness'].map((sport) => (
              <li key={sport}>
                <Link
                  to={`/equipment/${sport.toLowerCase()}`}
                  className="hover:text-[#C6F432] transition-colors"
                >
                  {sport}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-lg font-bold uppercase text-white tracking-wider mb-4">
            Shop &amp; Kits
          </h4>
          <ul className="space-y-2 text-sm text-[#888888]">
            <li>
              <Link to="/sportswear?gender=men" className="hover:text-[#C6F432] transition-colors">
                Men&apos;s Sportswear
              </Link>
            </li>
            <li>
              <Link to="/sportswear?gender=women" className="hover:text-[#C6F432] transition-colors">
                Women&apos;s Sportswear
              </Link>
            </li>
            <li>
              <Link to="/kits" className="hover:text-[#C6F432] transition-colors">
                Complete Sports Kits
              </Link>
            </li>
            <li>
              <Link to="/build-kit" className="hover:text-[#C6F432] transition-colors">
                Build Your Own Kit
              </Link>
            </li>
            <li>
              <Link to="/equipment?offers=true" className="hover:text-[#C6F432] transition-colors">
                Special Offers
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-lg font-bold uppercase text-white tracking-wider mb-4">
            Account &amp; Support
          </h4>
          <ul className="space-y-2 text-sm text-[#888888]">
            <li>
              <Link to="/cart" className="hover:text-[#C6F432] transition-colors">
                Shopping Cart
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="hover:text-[#C6F432] transition-colors">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link to="/my-orders" className="hover:text-[#C6F432] transition-colors">
                Track My Orders
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-[#C6F432] transition-colors">
                Sign In / Register
              </Link>
            </li>
            <li className="pt-2 text-xs text-neutral-500">
              Free Shipping above ₹999 • Pan-India Delivery
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-[#888888]">
        © {CURRENT_YEAR} SPORTIVO Athletics Pvt. Ltd. Built with the MERN Stack.
      </div>
    </footer>
  );
};

export default Footer;
