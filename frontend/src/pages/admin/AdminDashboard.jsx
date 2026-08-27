import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign, ShoppingBag, Users, TrendingUp, MoreHorizontal, Download
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminAPI } from '../../services';
import { formatPrice, formatDate, getStatusColor } from '../../utils/helpers';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, change, icon: Icon, positive = true }) => (
  <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 mb-1">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {change !== undefined && (
          <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full ${positive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {positive ? '+' : ''}{change}% vs last month
          </span>
        )}
      </div>
      <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
        <Icon size={20} className="text-lumina-emerald" />
      </div>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(({ data: res }) => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AdminLayout><PageLoader /></AdminLayout>;

  const { stats, recentOrders, topProducts, revenueByDay } = data || {};
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const maxRevenue = Math.max(...(revenueByDay?.map((d) => d.revenue) || [1]));

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Analytics Overview</h1>
        <Button size="sm"><Download size={16} /> Export Report</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Revenue" value={formatPrice(stats?.totalRevenue)} change={stats?.revenueChange} icon={DollarSign} />
        <StatCard title="Total Orders" value={stats?.totalOrders?.toLocaleString()} change={stats?.ordersChange} icon={ShoppingBag} />
        <StatCard title="Active Customers" value={stats?.totalCustomers?.toLocaleString()} change={stats?.customersChange} icon={Users} />
        <StatCard title="Conversion Rate" value={`${stats?.conversionRate}%`} change={-1.1} icon={TrendingUp} positive={false} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-semibold">Revenue Over Time</h2>
            <div className="flex gap-1 text-xs">
              {['7D', '30D', '1Y'].map((p) => (
                <button key={p} className={`px-2 py-1 rounded ${p === '30D' ? 'bg-lumina-emerald text-white' : 'text-gray-500'}`}>{p}</button>
              ))}
            </div>
          </div>
          <div className="flex items-end gap-2 h-40">
            {(revenueByDay?.length ? revenueByDay : Array.from({ length: 7 }, (_, i) => ({ _id: i + 1, revenue: 0 }))).map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-lumina-emerald/30 rounded-t"
                  style={{ height: `${Math.max(4, (d.revenue / maxRevenue) * 100)}%` }}
                />
                <span className="text-[10px] text-gray-400">{days[d._id - 1] || days[i]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold">Top Selling</h2>
            <Link to="/admin/products" className="text-xs text-lumina-emerald hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {topProducts?.map((product) => (
              <div key={product._id} className="flex items-center gap-3">
                <img src={product.images?.[0]} alt="" className="w-10 h-10 object-cover rounded" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{product.name}</p>
                  <p className="text-xs text-gray-400">{product.category?.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatPrice(product.discountPrice || product.price)}</p>
                  <p className="text-xs text-lumina-emerald">{product.soldCount} sales</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-sm tracking-wide">RECENT ORDERS</h2>
          <Link to="/admin/orders" className="text-xs text-lumina-emerald hover:underline">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="text-left px-5 py-3">Order ID</th>
                <th className="text-left px-5 py-3">Customer</th>
                <th className="text-left px-5 py-3 hidden sm:table-cell">Date</th>
                <th className="text-left px-5 py-3">Amount</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {recentOrders?.map((order) => (
                <tr key={order._id} className="border-t border-gray-50 hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium">#{order.orderNumber}</td>
                  <td className="px-5 py-3">{order.customer?.firstName} {order.customer?.lastName}</td>
                  <td className="px-5 py-3 hidden sm:table-cell text-gray-500">{formatDate(order.createdAt)}</td>
                  <td className="px-5 py-3 font-medium">{formatPrice(order.total)}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <Link to={`/admin/orders/${order._id}`}><MoreHorizontal size={16} className="text-gray-400" /></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
