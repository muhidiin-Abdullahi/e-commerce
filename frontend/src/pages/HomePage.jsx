import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { productAPI } from '../services';
import ProductCard from '../components/products/ProductCard';
import Button from '../components/ui/Button';
import { PageLoader } from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');

  useEffect(() => {
    productAPI.getAll({ featured: true, limit: 4 })
      .then(({ data }) => setProducts(data.data.products))
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      toast.success('Thank you for subscribing!');
      setEmail('');
    }
  };

  return (
    <>
      {/* Hero */}
      <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1600&q=80"
          alt="The Emerald Collection"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-8 lg:p-16 max-w-2xl">
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">The Emerald Collection</h1>
          <p className="text-white/90 text-sm lg:text-base leading-relaxed mb-6">
            Discover a curated selection of transitional pieces designed for the modern purist.
            Exquisite tailoring meets effortless style.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/shop?category=collections">
              <Button size="lg">Shop Collection</Button>
            </Link>
            <Link to="/shop">
              <button className="px-6 py-3 text-sm font-semibold text-white border border-white rounded hover:bg-white/10 transition-colors">
                View Lookbook
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-lumina-dark">New Arrivals</h2>
            <p className="text-sm text-lumina-muted mt-1">The latest additions to our curation.</p>
          </div>
          <Link to="/shop?featured=true" className="flex items-center gap-1 text-sm font-medium text-lumina-green hover:underline">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <PageLoader />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Newsletter */}
      <section className="bg-lumina-beige py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-lumina-dark mb-3">Join the Inner Circle</h2>
          <p className="text-sm text-lumina-muted mb-6 leading-relaxed">
            Subscribe to receive exclusive access to early releases, private sales, and editorial content.
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 px-4 py-3 bg-white border border-lumina-border rounded text-sm outline-none focus:border-lumina-green"
              required
            />
            <Button type="submit" variant="secondary">Subscribe</Button>
          </form>
          <p className="text-xs text-lumina-muted mt-4">
            By subscribing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </section>
    </>
  );
};

export default HomePage;
