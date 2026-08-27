import { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminAPI } from '../../services';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminInventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const fetch = () => {
    adminAPI.getInventory({ lowStock: lowStockOnly ? 'true' : undefined })
      .then(({ data }) => setProducts(data.data.products))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [lowStockOnly]);

  const updateStock = async (id, stock) => {
    try {
      await adminAPI.updateStock(id, Number(stock));
      toast.success('Stock updated');
      fetch();
    } catch {
      toast.error('Failed to update stock');
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
          Low stock only (≤10)
        </label>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {loading ? <PageLoader /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">SKU</th>
                  <th className="text-left px-4 py-3">Current Stock</th>
                  <th className="text-left px-4 py-3">Sold</th>
                  <th className="text-left px-4 py-3">Update Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-gray-500">{p.sku}</td>
                    <td className="px-4 py-3">
                      <span className={p.stock <= 10 ? 'text-red-600 font-semibold' : ''}>{p.stock}</span>
                    </td>
                    <td className="px-4 py-3">{p.soldCount || 0}</td>
                    <td className="px-4 py-3">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          updateStock(p._id, e.target.stock.value);
                        }}
                        className="flex gap-2"
                      >
                        <input name="stock" type="number" defaultValue={p.stock} className="w-20 border rounded px-2 py-1 text-sm" min="0" />
                        <button type="submit" className="text-xs text-lumina-emerald hover:underline">Save</button>
                      </form>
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

export default AdminInventory;
