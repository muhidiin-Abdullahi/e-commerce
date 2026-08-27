import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderAPI } from '../services';
import { formatPrice, formatDate, getStatusColor } from '../utils/helpers';
import { PageLoader, EmptyState } from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

const OrdersPage = () => {
  const { id } = useParams();
  const [orders, setOrders] = useState([]);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      orderAPI.getOne(id)
        .then(({ data }) => setOrder(data.data.order))
        .catch(() => toast.error('Order not found'))
        .finally(() => setLoading(false));
    } else {
      orderAPI.getAll()
        .then(({ data }) => setOrders(data.data.orders))
        .catch(() => toast.error('Failed to load orders'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleCancel = async () => {
    try {
      await orderAPI.cancel(order._id);
      toast.success('Order cancelled');
      setOrder((o) => ({ ...o, orderStatus: 'Cancelled' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    }
  };

  if (loading) return <PageLoader />;

  if (id && order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/orders" className="text-sm text-lumina-green hover:underline mb-4 inline-block">← Back to Orders</Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold">Order #{order.orderNumber}</h1>
            <p className="text-sm text-lumina-muted">{formatDate(order.createdAt)}</p>
          </div>
          <div className="flex gap-2">
            <span className={`text-xs px-3 py-1 rounded-full ${getStatusColor(order.orderStatus)}`}>{order.orderStatus}</span>
            <span className={`text-xs px-3 py-1 rounded-full ${getStatusColor(order.paymentStatus)}`}>{order.paymentStatus}</span>
          </div>
        </div>

        <div className="border border-lumina-border rounded-xl p-5 mb-6">
          <h2 className="font-semibold mb-3">Items</h2>
          {order.items.map((item, i) => (
            <div key={i} className="flex gap-4 py-3 border-b border-lumina-border last:border-0">
              <img src={item.image} alt="" className="w-16 h-16 object-cover rounded" />
              <div className="flex-1">
                <p className="font-medium text-sm">{item.name}</p>
                <p className="text-xs text-lumina-muted">Qty: {item.quantity}</p>
              </div>
              <span className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="border border-lumina-border rounded-xl p-5">
            <h2 className="font-semibold mb-3">Shipping Address</h2>
            <p className="text-sm text-lumina-muted leading-relaxed">
              {order.shippingAddress.firstName} {order.shippingAddress.lastName}<br />
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
            </p>
          </div>
          <div className="border border-lumina-border rounded-xl p-5">
            <h2 className="font-semibold mb-3">Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(order.shipping)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatPrice(order.tax)}</span></div>
              <div className="flex justify-between font-bold pt-2 border-t"><span>Total</span><span>{formatPrice(order.total)}</span></div>
            </div>
          </div>
        </div>

        {['Pending', 'Confirmed'].includes(order.orderStatus) && (
          <Button variant="danger" className="mt-6" onClick={handleCancel}>Cancel Order</Button>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Order History</h1>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" description="Your order history will appear here." action={<Link to="/shop"><Button>Start Shopping</Button></Link>} />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Link key={o._id} to={`/orders/${o._id}`} className="block border border-lumina-border rounded-xl p-5 hover:border-lumina-green transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-medium">#{o.orderNumber}</p>
                  <p className="text-sm text-lumina-muted">{formatDate(o.createdAt)} · {o.items.length} item(s)</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(o.orderStatus)}`}>{o.orderStatus}</span>
                  <span className="font-semibold">{formatPrice(o.total)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
