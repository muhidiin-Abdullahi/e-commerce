import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { orderAPI, paymentAPI } from '../services';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { PageLoader } from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const STEPS = ['Shipping', 'Delivery', 'Payment', 'Review'];

const CheckoutPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [totals, setTotals] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: '',
    apartment: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
  });

  useEffect(() => {
    const primaryAddress = user?.addresses?.find((a) => a.isPrimary);
    if (primaryAddress) {
      setForm((f) => ({ ...f, ...primaryAddress }));
    }
  }, [user]);

  useEffect(() => {
    orderAPI.preview({})
      .then(({ data }) => {
        setTotals(data.data.totals);
        setCartItems(data.data.items);
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Cart is empty');
        navigate('/cart');
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data: orderData } = await orderAPI.create({
        shippingAddress: form,
      });
      const order = orderData.data.order;

      const { data: paymentData } = await paymentAPI.createSession(order._id);

      if (paymentData.data.url) {
        window.location.href = paymentData.data.url;
      } else {
        toast.error('Payment session could not be created. Check Stripe configuration.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-lumina-mint">
      <header className="py-6 text-center border-b border-lumina-border/50 bg-white">
        <Link to="/" className="font-serif text-2xl font-bold text-lumina-green tracking-widest">
          LUMINA
        </Link>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Progress */}
            <div className="flex items-center mb-8 overflow-x-auto">
              {STEPS.map((s, i) => (
                <div key={s} className="flex items-center">
                  <div className={`flex items-center gap-2 ${i <= step ? 'text-lumina-green' : 'text-gray-400'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      i <= step ? 'bg-lumina-green text-white' : 'bg-gray-200 text-gray-500'
                    }`}>
                      {i + 1}
                    </div>
                    <span className="text-sm font-medium hidden sm:inline">{s}</span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`w-8 sm:w-16 h-0.5 mx-2 ${i < step ? 'bg-lumina-green' : 'bg-gray-200'}`} />
                  )}
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl p-6 lg:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-lumina-green mb-6">Shipping Address</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input label="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
                  <Input label="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
                </div>
                <Input label="Email address" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                <Input label="Street address" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} required />
                <Input label="Apartment, suite, etc. (optional)" value={form.apartment} onChange={(e) => setForm({ ...form, apartment: e.target.value })} />
                <div className="grid sm:grid-cols-3 gap-4">
                  <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
                  <Input label="State / Province" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required />
                  <Input label="ZIP / Postal code" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} required />
                </div>
                <Button type="submit" loading={submitting} size="lg">
                  Continue to Delivery <ArrowRight size={18} />
                </Button>
              </form>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div>
            <div className="bg-white/60 rounded-xl p-6 sticky top-8">
              <h3 className="font-bold text-lumina-green mb-4">Order Summary</h3>
              <div className="space-y-3 mb-4">
                {cartItems.map((item) => (
                  <div key={item._id} className="flex gap-3">
                    <img src={item.product?.images?.[0]} alt="" className="w-12 h-12 object-cover rounded" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.product?.name}</p>
                      <p className="text-xs text-lumina-muted">Qty {item.quantity}</p>
                    </div>
                    <span className="text-sm font-medium">{formatPrice((item.product?.discountPrice || item.product?.price || 0) * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-lumina-border pt-3 space-y-2 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(totals?.subtotal)}</span></div>
                <div className="flex justify-between text-lumina-muted"><span>Shipping</span><span>Calculated next step</span></div>
                <div className="flex justify-between text-lumina-muted"><span>Taxes</span><span>Calculated next step</span></div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t border-lumina-border">
                  <span>Total</span>
                  <span className="text-lumina-green">{formatPrice(totals?.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="text-center py-6 text-xs text-lumina-muted">
        © 2024 Lumina Premium Retail. Secure Checkout.
      </footer>
    </div>
  );
};

export default CheckoutPage;
