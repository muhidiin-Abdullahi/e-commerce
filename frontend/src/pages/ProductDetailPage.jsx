import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, ShoppingBag, Truck, RotateCcw, Star, ZoomIn, Minus, Plus } from 'lucide-react';
import { productAPI, cartAPI, reviewAPI } from '../services';
import { useAuth } from '../context/AuthContext';
import { formatPrice, getEffectivePrice, getDiscountPercent, cn } from '../utils/helpers';
import Button from '../components/ui/Button';
import ProductCard from '../components/products/ProductCard';
import { PageLoader } from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { slugOrId } = useParams();
  const { isAuthenticated, refreshCart } = useAuth();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setLoading(true);
    productAPI.getOne(slugOrId)
      .then(({ data }) => {
        setProduct(data.data.product);
        setRelated(data.data.related || []);
        if (data.data.product.colors?.length) {
          setSelectedColor(data.data.product.colors[0]);
        }
        if (data.data.product.sizes?.length) {
          const available = data.data.product.sizes.find((s) => s.stock > 0);
          if (available) setSelectedSize(available);
        }
      })
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));

    reviewAPI.getProductReviews(slugOrId)
      .then(({ data }) => setReviews(data.data.reviews))
      .catch(() => {});
  }, [slugOrId]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to add to cart');
      return;
    }
    setAdding(true);
    try {
      await cartAPI.addItem({
        productId: product._id,
        quantity,
        color: selectedColor?.name || '',
        size: selectedSize?.name || '',
      });
      await refreshCart();
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!product) return null;

  const effectivePrice = getEffectivePrice(product);
  const discount = getDiscountPercent(product);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <nav className="text-xs text-lumina-muted mb-6 flex items-center gap-1 flex-wrap">
        <Link to="/" className="hover:text-lumina-green">Home</Link>
        <ChevronRight size={12} />
        <Link to="/shop" className="hover:text-lumina-green">Collections</Link>
        <ChevronRight size={12} />
        <span className="text-lumina-dark">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Gallery */}
        <div className="flex gap-3">
          <div className="hidden sm:flex flex-col gap-2">
            {(product.images?.length ? product.images : ['']).map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={cn(
                  'w-16 h-20 rounded overflow-hidden border-2',
                  activeImage === i ? 'border-lumina-green' : 'border-transparent'
                )}
              >
                <img src={img || 'https://via.placeholder.com/80'} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="flex-1 relative aspect-[4/5] bg-lumina-beige rounded overflow-hidden">
            <img
              src={product.images?.[activeImage] || 'https://via.placeholder.com/600'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <button className="absolute top-4 right-4 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center">
              <ZoomIn size={16} />
            </button>
          </div>
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            {product.isFeatured && (
              <span className="bg-lumina-green text-white text-xs font-bold px-2.5 py-1 rounded">New Season</span>
            )}
            {product.stock > 0 ? (
              <span className="flex items-center gap-1 text-xs text-green-600">
                <span className="w-2 h-2 bg-green-500 rounded-full" /> In Stock
              </span>
            ) : (
              <span className="text-xs text-red-500">Out of Stock</span>
            )}
          </div>

          <h1 className="text-2xl lg:text-3xl font-bold mb-1">{product.name}</h1>
          <p className="text-xs text-lumina-muted mb-4">SKU: {product.sku}</p>

          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl font-bold">{formatPrice(effectivePrice)}</span>
            {discount > 0 && (
              <span className="text-lg text-lumina-muted line-through">{formatPrice(product.price)}</span>
            )}
          </div>

          {product.colors?.length > 0 && (
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-wide mb-2">
                Color: {selectedColor?.name}
              </p>
              <div className="flex gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => setSelectedColor(color)}
                    className={cn(
                      'w-8 h-8 rounded-full border-2',
                      selectedColor?.name === color.name ? 'border-lumina-green' : 'border-gray-200'
                    )}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          )}

          {product.sizes?.length > 0 && (
            <div className="mb-5">
              <div className="flex justify-between items-center mb-2">
                <p className="text-xs font-semibold uppercase tracking-wide">Size</p>
                <button className="text-xs text-lumina-green underline">Size Guide</button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((size) => (
                  <button
                    key={size.name}
                    onClick={() => size.stock > 0 && setSelectedSize(size)}
                    disabled={size.stock === 0}
                    className={cn(
                      'w-12 h-10 border rounded text-sm font-medium relative',
                      selectedSize?.name === size.name ? 'border-lumina-green text-lumina-green' : 'border-gray-200',
                      size.stock === 0 && 'opacity-40 cursor-not-allowed line-through'
                    )}
                  >
                    {size.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center border border-lumina-border rounded">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2.5 hover:bg-gray-50">
                <Minus size={14} />
              </button>
              <span className="px-4 py-2.5 text-sm font-medium min-w-[40px] text-center">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-2.5 hover:bg-gray-50">
                <Plus size={14} />
              </button>
            </div>
            <Button
              onClick={handleAddToCart}
              loading={adding}
              disabled={product.stock === 0}
              className="flex-1"
              size="lg"
            >
              <ShoppingBag size={18} /> Add to Cart
            </Button>
          </div>

          <Button variant="secondary" className="w-full mb-6" size="lg" disabled={product.stock === 0}>
            Buy Now
          </Button>

          <div className="space-y-2 text-xs text-lumina-muted border-t border-lumina-border pt-4">
            <p className="flex items-center gap-2"><Truck size={14} /> Free worldwide shipping on orders over $500</p>
            <p className="flex items-center gap-2"><RotateCcw size={14} /> Free returns within 30 days</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-12 border-t border-lumina-border pt-8">
        <div className="flex gap-6 border-b border-lumina-border mb-6">
          {['description', 'specifications', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'pb-3 text-sm font-medium capitalize transition-colors',
                activeTab === tab ? 'text-lumina-green border-b-2 border-lumina-green' : 'text-lumina-muted'
              )}
            >
              {tab === 'reviews' ? `Reviews (${product.reviewCount || 0})` : tab}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="grid md:grid-cols-2 gap-8 text-sm leading-relaxed text-lumina-muted">
            <p>{product.description}</p>
            {product.specifications?.length > 0 && (
              <ul className="space-y-2">
                {product.specifications.map((spec) => (
                  <li key={spec.key} className="flex gap-2">
                    <span className="text-lumina-dark font-medium">{spec.key}:</span> {spec.value}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'specifications' && (
          <div className="grid sm:grid-cols-2 gap-4 max-w-lg">
            {product.specifications?.map((spec) => (
              <div key={spec.key} className="flex justify-between py-2 border-b border-lumina-border text-sm">
                <span className="font-medium">{spec.key}</span>
                <span className="text-lumina-muted">{spec.value}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4 max-w-2xl">
            {reviews.length === 0 ? (
              <p className="text-sm text-lumina-muted">No reviews yet.</p>
            ) : (
              reviews.map((review) => (
                <div key={review._id} className="border-b border-lumina-border pb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} size={14} className={i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'} />
                      ))}
                    </div>
                    <span className="text-sm font-medium">{review.user?.firstName} {review.user?.lastName?.[0]}.</span>
                    {review.isVerifiedPurchase && (
                      <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded">Verified</span>
                    )}
                  </div>
                  {review.title && <p className="font-medium text-sm mb-1">{review.title}</p>}
                  <p className="text-sm text-lumina-muted">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold mb-6">Related Products</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailPage;
