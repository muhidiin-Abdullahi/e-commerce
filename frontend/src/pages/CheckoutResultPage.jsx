import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';
import { paymentAPI } from '../services';
import Button from '../components/ui/Button';
import { PageLoader } from '../components/ui/LoadingSpinner';

export const CheckoutSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (!sessionId) {
      setError(true);
      setLoading(false);
      return;
    }
    paymentAPI.verify(sessionId)
      .then(({ data }) => setOrder(data.data.order))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [searchParams]);

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-lumina-mint flex items-center justify-center px-4">
      <div className="bg-white rounded-xl p-8 max-w-md w-full text-center shadow-sm">
        {error ? (
          <>
            <XCircle className="mx-auto text-red-500 mb-4" size={48} />
            <h1 className="text-xl font-bold mb-2">Payment Verification Failed</h1>
            <p className="text-sm text-lumina-muted mb-6">We couldn't verify your payment. Please contact support.</p>
            <Link to="/orders"><Button>View Orders</Button></Link>
          </>
        ) : (
          <>
            <CheckCircle className="mx-auto text-lumina-green mb-4" size={48} />
            <h1 className="text-xl font-bold mb-2">Thank You!</h1>
            <p className="text-sm text-lumina-muted mb-2">Your order has been confirmed.</p>
            {order && <p className="text-sm font-medium mb-6">Order #{order.orderNumber}</p>}
            <div className="flex flex-col gap-3">
              <Link to={`/orders/${order?._id}`}><Button className="w-full">View Order</Button></Link>
              <Link to="/shop"><Button variant="outline" className="w-full">Continue Shopping</Button></Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const CheckoutCancelPage = () => (
  <div className="min-h-screen bg-lumina-mint flex items-center justify-center px-4">
    <div className="bg-white rounded-xl p-8 max-w-md w-full text-center shadow-sm">
      <XCircle className="mx-auto text-orange-500 mb-4" size={48} />
      <h1 className="text-xl font-bold mb-2">Payment Cancelled</h1>
      <p className="text-sm text-lumina-muted mb-6">Your payment was cancelled. Your cart items are still saved.</p>
      <div className="flex flex-col gap-3">
        <Link to="/cart"><Button className="w-full">Return to Cart</Button></Link>
        <Link to="/shop"><Button variant="outline" className="w-full">Continue Shopping</Button></Link>
      </div>
    </div>
  </div>
);
