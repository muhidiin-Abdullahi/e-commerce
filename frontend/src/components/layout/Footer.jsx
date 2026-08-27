import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';

const Footer = ({ variant = 'default' }) => {
  if (variant === 'minimal') {
    return (
      <footer className="bg-lumina-beige py-6 text-center text-sm text-lumina-muted">
        <p>© 2024 Lumina Premium Retail. Secure Checkout.</p>
      </footer>
    );
  }

  if (variant === 'cart') {
    return (
      <footer className="bg-lumina-beige mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/" className="font-serif text-lg font-bold text-lumina-green tracking-widest">
            LUMINA
          </Link>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-lumina-muted">
            <Link to="/privacy" className="hover:text-lumina-green">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-lumina-green">Terms of Service</Link>
            <Link to="/shipping" className="hover:text-lumina-green">Shipping Info</Link>
            <Link to="/contact" className="hover:text-lumina-green">Contact Us</Link>
          </div>
        </div>
        <div className="border-t border-lumina-border py-4 text-center text-xs text-lumina-muted">
          © 2024 Lumina Premium Retail. All rights reserved.
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-lumina-beige">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="font-serif text-xl font-bold text-lumina-green tracking-widest">
              LUMINA
            </Link>
            <p className="mt-3 text-sm text-lumina-muted leading-relaxed">
              Redefining modern retail through curated selection, uncompromising quality, and visionary design.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4 tracking-wide">SHOP</h4>
            <ul className="space-y-2 text-sm text-lumina-muted">
              <li><Link to="/shop?featured=true" className="hover:text-lumina-green">New Arrivals</Link></li>
              <li><Link to="/shop" className="hover:text-lumina-green">Best Sellers</Link></li>
              <li><Link to="/categories" className="hover:text-lumina-green">Collections</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4 tracking-wide">SUPPORT</h4>
            <ul className="space-y-2 text-sm text-lumina-muted">
              <li><Link to="/contact" className="hover:text-lumina-green">Contact Us</Link></li>
              <li><Link to="/shipping" className="hover:text-lumina-green">Shipping Info</Link></li>
              <li><Link to="/returns" className="hover:text-lumina-green">Returns</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4 tracking-wide">LEGAL</h4>
            <ul className="space-y-2 text-sm text-lumina-muted">
              <li><Link to="/privacy" className="hover:text-lumina-green">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-lumina-green">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-lumina-border mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-lumina-muted">© 2024 Lumina Premium Retail. All rights reserved.</p>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-lumina-muted hover:text-lumina-green">
            <ExternalLink size={18} />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
