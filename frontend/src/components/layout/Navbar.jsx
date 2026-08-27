import { Link } from 'react-router-dom';
import { Search, Heart, ShoppingBag, User, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/helpers';

const Navbar = ({ activeLink = '', variant = 'default' }) => {
  const { isAuthenticated, cartCount, wishlistCount, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navLinks = [
    { label: 'New Arrivals', path: '/shop?featured=true' },
    { label: 'Collections', path: '/shop?category=collections' },
    { label: 'Categories', path: '/categories' },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className={cn('sticky top-0 z-50 bg-white border-b border-lumina-border', variant === 'checkout' && 'border-none')}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Search - left on cart page */}
          <div className="hidden lg:flex items-center flex-1 max-w-xs">
            {variant === 'cart' ? (
              <form onSubmit={handleSearch} className="flex items-center gap-2 text-lumina-muted">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm w-full placeholder:text-gray-400"
                />
              </form>
            ) : (
              <div className="w-8" />
            )}
          </div>

          {/* Logo */}
          <Link to="/" className="font-serif text-xl lg:text-2xl font-bold text-lumina-green tracking-widest">
            LUMINA
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8 flex-1 justify-center">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className={cn(
                  'text-sm font-medium transition-colors hover:text-lumina-green',
                  activeLink === link.label.toLowerCase()
                    ? 'text-lumina-green border-b-2 border-lumina-green pb-0.5'
                    : 'text-lumina-dark'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Icons */}
          <div className="flex items-center gap-3 lg:gap-5">
            {variant !== 'cart' && (
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="lg:hidden p-1.5 text-lumina-dark hover:text-lumina-green"
                aria-label="Search"
              >
                <Search size={20} />
              </button>
            )}
            <Link to="/wishlist" className="relative p-1.5 text-lumina-dark hover:text-lumina-green transition-colors">
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-lumina-green text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link to="/cart" className="relative p-1.5 text-lumina-dark hover:text-lumina-green transition-colors">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-lumina-green text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              className={cn(
                'p-1.5 text-lumina-dark hover:text-lumina-green transition-colors',
                activeLink === 'profile' && 'text-lumina-green'
              )}
            >
              <User size={20} />
            </Link>
          </div>
        </div>

        {/* Mobile search */}
        {searchOpen && (
          <form onSubmit={handleSearch} className="lg:hidden pb-3">
            <div className="flex items-center gap-2 bg-lumina-bg rounded-lg px-3 py-2">
              <Search size={16} className="text-lumina-muted" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-sm w-full"
                autoFocus
              />
            </div>
          </form>
        )}

        {/* Mobile nav */}
        {mobileOpen && (
          <nav className="lg:hidden pb-4 border-t border-lumina-border pt-3 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className="block py-2 text-sm font-medium text-lumina-dark hover:text-lumina-green"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Navbar;
