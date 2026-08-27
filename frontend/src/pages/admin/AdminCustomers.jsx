import { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminAPI } from '../../services';
import { formatPrice } from '../../utils/helpers';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminAPI.getCustomers({ search: search || undefined })
      .then(({ data }) => setCustomers(data.data.customers))
      .finally(() => setLoading(false));
  }, [search]);

  const toggleActive = async (id, isActive) => {
    try {
      await adminAPI.updateCustomer(id, { isActive: !isActive });
      setCustomers((prev) => prev.map((c) => c._id === id ? { ...c, isActive: !isActive } : c));
      toast.success('Customer updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Customers</h1>
        <input
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 text-sm w-full sm:w-64"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {loading ? <PageLoader /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  <th className="text-left px-4 py-3">Name</th>
                  <th className="text-left px-4 py-3">Email</th>
                  <th className="text-left px-4 py-3 hidden sm:table-cell">Orders</th>
                  <th className="text-left px-4 py-3">Spent</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c._id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{c.firstName} {c.lastName}</td>
                    <td className="px-4 py-3 text-gray-500">{c.email}</td>
                    <td className="px-4 py-3 hidden sm:table-cell">{c.orderCount}</td>
                    <td className="px-4 py-3">{formatPrice(c.totalSpent)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleActive(c._id, c.isActive)} className="text-xs text-lumina-emerald hover:underline">
                        {c.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCustomers;
