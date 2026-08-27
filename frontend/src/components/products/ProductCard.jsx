import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { useState } from 'react';
import { formatPrice, getEffectivePrice, getDiscountPercent, cn } from '../../utils/helpers';
import { wishlistAPI } from '../../services';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ProductCard = ({ product, onAddToCart }) => {
  const { isAuthenticated, refreshWishlist } = useAuth();
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const effectivePrice = getEffectivePrice(product);
  const discount = getDiscountPercent(product);
  const isLowStock = product.stock <= 10 && product.stock > 0;
  const isNew = product.isFeatured;

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please log in to add to wishlist');
      return;
    }
    setWishlistLoading(true);
    try {
      await wishlistAPI.add(product._id);
      await refreshWishlist();
      toast.success('Added to wishlist');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to wishlist');
    } finally {
      setWishlistLoading(false);
    }
  };

  return (
    <Link to={`/products/${product.slug || product._id}`} className="group block">
      <div className="relative aspect-[3/4] bg-lumina-beige rounded-sm overflow-hidden mb-3">
        <img
          src={product.images?.[0] || 'https://via.placeholder.com/400x500?text=No+Image'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {isNew && (
          <span className="absolute top-3 left-3 bg-white text-lumina-dark text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
            New
          </span>
        )}
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
            Sale -{discount}%
          </span>
        )}
        {isLowStock && !discount && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
            Low Stock
          </span>
        )}
        <button
          onClick={handleWishlist}
          disabled={wishlistLoading}
          className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
        >
          <Heart size={14} />
        </button>
        {onAddToCart && (
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button
              onClick={(e) => { e.preventDefault(); onAddToCart(product); }}
              className="bg-white text-lumina-dark text-xs font-semibold px-4 py-2 rounded hover:bg-lumina-green hover:text-white transition-colors"
            >
              Add to Cart
            </button>
          </div>
        )}
      </div>
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium text-lumina-dark line-clamp-1">{product.name}</h3>
          {product.averageRating > 0 && (
            <span className="flex items-center gap-0.5 text-xs text-lumina-muted bg-gray-100 px-1.5 py-0.5 rounded-full shrink-0">
              <Star size={10} className="fill-yellow-400 text-yellow-400" />
              {product.averageRating}
            </span>
          )}
        </div>
        {product.colors?.[0] && (
          <p className="text-xs text-lumina-muted mt-0.5">{product.colors[0].name}</p>
        )}
        <div className="flex items-center gap-2 mt-1">
          <span className={cn('text-sm font-semibold', discount > 0 && 'text-orange-500')}>
            {formatPrice(effectivePrice)}
          </span>
          {discount > 0 && (
            <span className="text-xs text-lumina-muted line-through">{formatPrice(product.price)}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
