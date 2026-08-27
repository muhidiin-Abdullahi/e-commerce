import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, Lock, ArrowRight } from 'lucide-react';
import { cartAPI } from '../services';
import { useAuth } from '../context/AuthContext';
import { formatPrice, getEffectivePrice } from '../utils/helpers';
import Button from '../components/ui/Button';
import { PageLoader, EmptyState } from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const CartPage = () => {
  const { refreshCart } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [updating, setUpdating] = useState(null);

  const fetchCart = async () => {
    try {
      const { data } = await cartAPI.get();
      setCart(data.data.cart);
      setSummary(data.data.summary);
    } catch {
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCart(); }, []);

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;
    setUpdating(itemId);
    try {
      const { data } = await cartAPI.updateItem(itemId, { quantity });
      setCart(data.data.cart);
      setSummary(data.data.summary);
      await refreshCart();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setUpdating(null);
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await cartAPI.removeItem(itemId);
      setCart(data.data.cart);
      setSummary(data.data.summary);
      await refreshCart();
      toast.success('Item removed');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  const applyPromo = async () => {
    try {
      const { data } = await cartAPI.applyPromo(promoCode);
      if (data.data.valid) {
        setDiscount(data.data.discount);
        toast.success('Promo code applied!');
      } else {
        toast.error('Invalid promo code');
        setDiscount(0);
      }
    } catch {
      toast.error('Failed to apply promo code');
    }
  };

  const total = (summary.subtotal || 0) - discount;

  if (loading) return <PageLoader />;

  return (
    <div className="bg-lumina-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">Shopping Bag</h1>

        {!cart?.items?.length ? (
          <EmptyState
            title="Your bag is empty"
            description="Explore our collection and find something you love."
            action={<Link to="/shop"><Button>Continue Shopping</Button></Link>}
          />
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="hidden sm:grid grid-cols-12 gap-4 text-xs font-semibold uppercase tracking-wide text-lumina-muted pb-3 border-b border-lumina-border">
                <div className="col-span-6">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Total</div>
              </div>

              {cart.items.map((item) => {
                const product = item.product;
                if (!product) return null;
                const price = getEffectivePrice(product);
                return (
                  <div key={item._id} className="grid grid-cols-1 sm:grid-cols-12 gap-4 py-6 border-b border-lumina-border items-center">
                    <div className="sm:col-span-6 flex gap-4">
                      <img
                        src={product.images?.[0] || 'https://via.placeholder.com/80'}
                        alt={product.name}
                        className="w-20 h-24 object-cover rounded"
                      />
                      <div>
                        <Link to={`/products/${product.slug}`} className="font-medium text-sm hover:text-lumina-green">
                          {product.name}
                        </Link>
                        {item.color && <p className="text-xs text-lumina-muted mt-1">Color: {item.color}</p>}
                        {item.size && <p className="text-xs text-lumina-muted">Size: {item.size}</p>}
                        <button
                          onClick={() => removeItem(item._id)}
                          className="flex items-center gap-1 text-xs text-lumina-muted hover:text-red-500 mt-2"
                        >
                          <Trash2 size={12} /> REMOVE
                        </button>
                      </div>
                    </div>
                    <div className="sm:col-span-2 text-center text-sm">{formatPrice(price)}</div>
                    <div className="sm:col-span-2 flex justify-center">
                      <div className="flex items-center border border-lumina-border rounded">
                        <button
                          onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          disabled={updating === item._id}
                          className="px-2.5 py-1.5 hover:bg-gray-50"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-3 py-1.5 text-sm min-w-[32px] text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          disabled={updating === item._id}
                          className="px-2.5 py-1.5 hover:bg-gray-50"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="sm:col-span-2 text-right font-semibold text-sm">
                      {formatPrice(price * item.quantity)}
                    </div>
                  </div>
                );
              })}

              {/* Saved for Later */}
              {cart.savedForLater?.length > 0 && (
                <div className="mt-10">
                  <h2 className="text-lg font-bold mb-4">Saved for Later</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {cart.savedForLater.map((item) => (
                      <div key={item._id} className="border border-lumina-border rounded p-3">
                        <img src={item.product?.images?.[0]} alt="" className="w-full aspect-square object-cover rounded mb-2" />
                        <p className="text-sm font-medium line-clamp-1">{item.product?.name}</p>
                        <p className="text-sm text-lumina-muted">{formatPrice(getEffectivePrice(item.product))}</p>
                        <button
                          onClick={async () => {
                            await cartAPI.moveToCart(item._id);
                            fetchCart();
                            refreshCart();
                          }}
                          className="w-full mt-2 py-1.5 text-xs border border-lumina-border rounded hover:border-lumina-green"
                        >
                          MOVE TO CART
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
                <h2 className="font-bold text-lg mb-4">Order Summary</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-lumina-muted">Subtotal</span>
                    <span>{formatPrice(summary.subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-lumina-muted">Estimated Shipping</span>
                    <span className="text-lumina-muted text-xs">Calculated at checkout</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-lumina-muted">Tax</span>
                    <span>$0.00</span>
                  </div>
                  <div className="border-t border-lumina-border pt-3 flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <input
                    placeholder="Enter code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 px-3 py-2 border border-lumina-border rounded text-sm outline-none"
                  />
                  <Button variant="secondary" size="sm" onClick={applyPromo}>APPLY</Button>
                </div>

                <Button
                  className="w-full mt-4 uppercase tracking-wide"
                  size="lg"
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to Checkout <ArrowRight size={18} />
                </Button>

                <p className="flex items-center justify-center gap-1 text-xs text-lumina-muted mt-3">
                  <Lock size={12} /> Secure Checkout
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
