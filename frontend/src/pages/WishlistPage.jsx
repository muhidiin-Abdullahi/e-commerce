import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import { wishlistAPI } from '../services';
import { useAuth } from '../context/AuthContext';
import { formatPrice, getEffectivePrice } from '../utils/helpers';
import { PageLoader, EmptyState } from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

const WishlistPage = () => {
  const { refreshWishlist, refreshCart } = useAuth();
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    try {
      const { data } = await wishlistAPI.get();
      setWishlist(data.data.wishlist);
    } catch {
      toast.error('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWishlist(); }, []);

  const removeItem = async (itemId) => {
    try {
      await wishlistAPI.remove(itemId);
      await refreshWishlist();
      fetchWishlist();
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Failed to remove');
    }
  };

  const moveToCart = async (itemId) => {
    try {
      await wishlistAPI.moveToCart(itemId);
      await Promise.all([refreshWishlist(), refreshCart()]);
      fetchWishlist();
      toast.success('Moved to cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to move to cart');
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Wishlist</h1>

      {!wishlist?.items?.length ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save items you love for later."
          action={<Link to="/shop"><Button>Browse Products</Button></Link>}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {wishlist.items.map((item) => (
            <div key={item._id} className="group relative">
              <Link to={`/products/${item.product?.slug}`}>
                <div className="aspect-[3/4] bg-lumina-beige rounded overflow-hidden mb-3">
                  <img src={item.product?.images?.[0]} alt={item.product?.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <h3 className="text-sm font-medium line-clamp-1">{item.product?.name}</h3>
                <p className="text-sm text-lumina-muted">{formatPrice(getEffectivePrice(item.product))}</p>
              </Link>
              <button
                onClick={() => removeItem(item._id)}
                className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm hover:text-red-500"
              >
                <Heart size={14} className="fill-red-500 text-red-500" />
              </button>
              <button
                onClick={() => moveToCart(item._id)}
                className="w-full mt-2 py-2 text-xs border border-lumina-border rounded hover:border-lumina-green hover:text-lumina-green transition-colors"
              >
                MOVE TO CART
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
