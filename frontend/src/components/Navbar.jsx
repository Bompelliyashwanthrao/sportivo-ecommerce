import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  ShieldCheck,
  Database,
  LogOut,
  Package,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const EQUIPMENT_LINKS = [
  'Cricket',
  'Badminton',
  'Basketball',
  'Volleyball',
  'Football',
  'Tennis',
  'Fitness',
];

const ANNOUNCEMENTS = [
  'FREE SHIPPING ON ORDERS ABOVE ₹999',
  'GEAR UP FOR THE GAME – EXPLORE OUR LATEST COLLECTION',
  'BUILD YOUR OWN SPORTS KIT & SAVE AN EXTRA 10%',
];

const Navbar = () => {
  const { user, wishlist, logout, backendStatus } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/equipment?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#101010]/95 backdrop-blur-md border-b border-white/10">
      {/* Announcement Bar */}
      <div
        className="bg-[#C6F432] text-[#101010] text-xs font-bold tracking-wider uppercase py-2 px-4 flex items-center justify-center gap-4 cursor-pointer"
        onClick={() => setAnnouncementIdx((i) => (i + 1) % ANNOUNCEMENTS.length)}
        title="Click to cycle announcement"
      >
        <span className="truncate">{ANNOUNCEMENTS[announcementIdx]}</span>
      </div>

      {/* MongoDB Demo Mode Setup Notice when MONGO_URI is not configured */}
      {backendStatus.checked && !backendStatus.dbConnected && (
        <div className="bg-[#242424] border-b border-white/10 px-4 py-1.5 text-[11px] text-neutral-300 flex flex-wrap items-center justify-center gap-2 text-center">
          <Database className="w-3.5 h-3.5 text-[#C6F432] shrink-0" />
          <span>
            <strong className="text-[#C6F432]">Demo Mode Active:</strong> MongoDB credentials are not configured in{' '}
            <code className="bg-black/50 px-1.5 py-0.5 rounded text-white">backend/.env</code>. Browsing sample catalog (51 products &amp; 13 kits).
          </span>
        </div>
      )}

      {/* Main Sticky Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Hamburger + Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 text-white hover:text-[#C6F432] transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <Link to="/" className="flex items-center gap-2 group">
            <span className="inline-flex items-center justify-center w-8 h-8 bg-[#C6F432] text-[#101010] font-heading font-extrabold text-xl tracking-tighter">
              S
            </span>
            <div className="leading-none">
              <span className="font-heading text-2xl font-extrabold tracking-wider text-white group-hover:text-[#C6F432] transition-colors">
                SPORTIVO
              </span>
              <span className="hidden sm:block text-[9px] tracking-[0.25em] text-[#888888] font-semibold">
                GEAR UP. GAME ON.
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Mega-Menu Navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold tracking-wide uppercase">
          <Link to="/" className="text-neutral-200 hover:text-[#C6F432] transition-colors">
            Home
          </Link>

          {/* Sports Equipment Mega Menu */}
          <div
            className="relative py-5"
            onMouseEnter={() => setActiveDropdown('equipment')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <Link
              to="/equipment"
              className="flex items-center gap-1 text-neutral-200 hover:text-[#C6F432] transition-colors"
            >
              Sports Equipment <ChevronDown className="w-4 h-4" />
            </Link>
            {activeDropdown === 'equipment' && (
              <div className="absolute left-0 top-full w-64 bg-[#181818] border border-white/15 shadow-2xl p-4 grid grid-cols-1 gap-1.5">
                <Link
                  to="/equipment"
                  className="px-3 py-2 text-xs font-bold text-[#C6F432] uppercase tracking-wider hover:bg-[#242424]"
                  onClick={() => setActiveDropdown(null)}
                >
                  All Sports Equipment →
                </Link>
                <div className="border-t border-white/10 my-1" />
                {EQUIPMENT_LINKS.map((sport) => (
                  <Link
                    key={sport}
                    to={`/equipment/${sport.toLowerCase()}`}
                    onClick={() => setActiveDropdown(null)}
                    className="px-3 py-2 text-sm text-neutral-200 hover:bg-[#242424] hover:text-[#C6F432] transition-colors normal-case"
                  >
                    {sport} Gear
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Sportswear Mega Menu */}
          <div
            className="relative py-5"
            onMouseEnter={() => setActiveDropdown('sportswear')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <Link
              to="/sportswear"
              className="flex items-center gap-1 text-neutral-200 hover:text-[#C6F432] transition-colors"
            >
              Sportswear <ChevronDown className="w-4 h-4" />
            </Link>
            {activeDropdown === 'sportswear' && (
              <div className="absolute left-0 top-full w-72 bg-[#181818] border border-white/15 shadow-2xl p-4 space-y-2">
                <Link
                  to="/sportswear"
                  onClick={() => setActiveDropdown(null)}
                  className="block px-3 py-2 text-xs font-bold text-[#C6F432] uppercase tracking-wider hover:bg-[#242424]"
                >
                  All Sportswear →
                </Link>
                <Link
                  to="/sportswear?gender=men"
                  onClick={() => setActiveDropdown(null)}
                  className="block px-3 py-2 text-sm text-neutral-200 hover:bg-[#242424] hover:text-[#C6F432] normal-case"
                >
                  Men&apos;s Collection (Tees, Jerseys, Shoes)
                </Link>
                <Link
                  to="/sportswear?gender=women"
                  onClick={() => setActiveDropdown(null)}
                  className="block px-3 py-2 text-sm text-neutral-200 hover:bg-[#242424] hover:text-[#C6F432] normal-case"
                >
                  Women&apos;s Collection (Bras, Leggings, Shoes)
                </Link>
              </div>
            )}
          </div>

          {/* Sports Kits Mega Menu */}
          <div
            className="relative py-5"
            onMouseEnter={() => setActiveDropdown('kits')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <Link
              to="/kits"
              className="flex items-center gap-1 text-neutral-200 hover:text-[#C6F432] transition-colors"
            >
              Sports Kits <ChevronDown className="w-4 h-4" />
            </Link>
            {activeDropdown === 'kits' && (
              <div className="absolute left-0 top-full w-72 bg-[#181818] border border-white/15 shadow-2xl p-4 space-y-2">
                <Link
                  to="/kits"
                  onClick={() => setActiveDropdown(null)}
                  className="block px-3 py-2 text-xs font-bold text-[#C6F432] uppercase tracking-wider hover:bg-[#242424]"
                >
                  Pre-Built Complete Kits →
                </Link>
                <Link
                  to="/build-kit"
                  onClick={() => setActiveDropdown(null)}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-white bg-[#242424] hover:bg-[#C6F432] hover:text-[#101010] transition-colors normal-case"
                >
                  <Wrench className="w-4 h-4" /> Build Your Own Kit (Custom)
                </Link>
                <div className="border-t border-white/10 my-1" />
                {['Cricket', 'Badminton', 'Basketball', 'Volleyball', 'Football'].map((s) => (
                  <Link
                    key={s}
                    to={`/kits?sport=${s.toLowerCase()}`}
                    onClick={() => setActiveDropdown(null)}
                    className="block px-3 py-1.5 text-sm text-neutral-300 hover:text-[#C6F432] normal-case"
                  >
                    {s} Kits
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/equipment?offers=true"
            className="text-[#C6F432] hover:text-white transition-colors"
          >
            Offers
          </Link>
        </nav>

        {/* Right: Search, Account, Wishlist, Cart */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setSearchOpen((prev) => !prev)}
            className="p-2 text-neutral-200 hover:text-[#C6F432] transition-colors"
            aria-label="Search products"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Account Menu */}
          <div className="relative">
            <button
              onClick={() => setAccountOpen((prev) => !prev)}
              className="flex items-center gap-1.5 p-2 text-neutral-200 hover:text-[#C6F432] transition-colors"
              aria-label="Account"
            >
              <User className="w-5 h-5" />
              {user && (
                <span className="hidden md:inline text-xs font-semibold max-w-[90px] truncate">
                  {user.name.split(' ')[0]}
                </span>
              )}
            </button>

            {accountOpen && (
              <div
                className="absolute right-0 mt-2 w-56 bg-[#181818] border border-white/15 shadow-2xl p-2 z-50"
                onMouseLeave={() => setAccountOpen(false)}
              >
                {user ? (
                  <>
                    <div className="px-3 py-2 border-b border-white/10">
                      <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                      <p className="text-xs text-[#888888] truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/my-orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-200 hover:bg-[#242424] hover:text-[#C6F432]"
                    >
                      <Package className="w-4 h-4" /> My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-200 hover:bg-[#242424] hover:text-[#C6F432]"
                    >
                      <Heart className="w-4 h-4" /> Wishlist ({wishlist.length})
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-[#C6F432] hover:bg-[#242424]"
                      >
                        <ShieldCheck className="w-4 h-4" /> Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setAccountOpen(false);
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-[#242424] text-left"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-sm font-semibold text-white hover:bg-[#242424] hover:text-[#C6F432]"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-sm text-neutral-300 hover:bg-[#242424] hover:text-[#C6F432]"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="relative p-2 text-neutral-200 hover:text-[#C6F432] transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-white text-[#101010] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="relative p-2 text-neutral-200 hover:text-[#C6F432] transition-colors"
            aria-label="Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-[#C6F432] text-[#101010] text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="bg-[#181818] border-t border-white/10 px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cricket bats, badminton rackets, running shoes, kits..."
              className="flex-1 bg-[#101010] border border-white/15 px-4 py-2.5 text-sm text-white placeholder-[#888888] focus:outline-none focus:border-[#C6F432]"
              autoFocus
            />
            <button
              type="submit"
              className="bg-[#C6F432] text-[#101010] font-bold px-5 py-2.5 text-sm uppercase tracking-wider hover:bg-[#d8fa64] transition-colors"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-2.5 text-[#888888] hover:text-white"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Slide-Out Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#101010] border-r border-white/15 h-full overflow-y-auto p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="font-heading text-2xl font-extrabold tracking-wider text-white">
                SPORTIVO
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 text-[#888888] hover:text-white"
                aria-label="Close menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gear..."
                className="flex-1 bg-[#242424] border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C6F432]"
              />
              <button
                type="submit"
                className="bg-[#C6F432] text-[#101010] px-3 py-2 font-bold text-xs uppercase"
              >
                Go
              </button>
            </form>

            <div className="flex flex-col gap-4 text-sm font-semibold">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="text-white hover:text-[#C6F432] uppercase tracking-wider"
              >
                Home
              </Link>

              <div>
                <Link
                  to="/equipment"
                  onClick={() => setMobileOpen(false)}
                  className="text-[#C6F432] uppercase tracking-wider block mb-2"
                >
                  Sports Equipment
                </Link>
                <div className="pl-3 flex flex-col gap-2 border-l border-white/10">
                  {EQUIPMENT_LINKS.map((sport) => (
                    <Link
                      key={sport}
                      to={`/equipment/${sport.toLowerCase()}`}
                      onClick={() => setMobileOpen(false)}
                      className="text-neutral-300 hover:text-white"
                    >
                      {sport}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <Link
                  to="/sportswear"
                  onClick={() => setMobileOpen(false)}
                  className="text-[#C6F432] uppercase tracking-wider block mb-2"
                >
                  Sportswear
                </Link>
                <div className="pl-3 flex flex-col gap-2 border-l border-white/10">
                  <Link
                    to="/sportswear?gender=men"
                    onClick={() => setMobileOpen(false)}
                    className="text-neutral-300 hover:text-white"
                  >
                    Men&apos;s Collection
                  </Link>
                  <Link
                    to="/sportswear?gender=women"
                    onClick={() => setMobileOpen(false)}
                    className="text-neutral-300 hover:text-white"
                  >
                    Women&apos;s Collection
                  </Link>
                </div>
              </div>

              <Link
                to="/kits"
                onClick={() => setMobileOpen(false)}
                className="text-white hover:text-[#C6F432] uppercase tracking-wider"
              >
                Complete Sports Kits
              </Link>
              <Link
                to="/build-kit"
                onClick={() => setMobileOpen(false)}
                className="bg-[#C6F432] text-[#101010] px-4 py-2.5 font-bold uppercase tracking-wider text-center"
              >
                Build Your Own Kit
              </Link>
              <Link
                to="/equipment?offers=true"
                onClick={() => setMobileOpen(false)}
                className="text-[#C6F432] uppercase tracking-wider"
              >
                Special Offers
              </Link>
            </div>

            <div className="mt-auto pt-4 border-t border-white/10 flex flex-col gap-2 text-sm">
              {user ? (
                <>
                  <Link
                    to="/my-orders"
                    onClick={() => setMobileOpen(false)}
                    className="text-neutral-200 hover:text-[#C6F432]"
                  >
                    My Orders
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="text-[#C6F432] font-semibold"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="text-left text-red-400"
                  >
                    Logout ({user.name})
                  </button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center border border-white/20 py-2 text-white"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center bg-white text-[#101010] font-bold py-2"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
