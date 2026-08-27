import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminAPI } from '../../services';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getReviews()
      .then(({ data }) => setReviews(data.data.reviews))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this review?')) return;
    try {
      await adminAPI.deleteReview(id);
      setReviews((prev) => prev.filter((r) => r._id !== id));
      toast.success('Review deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const toggleApproval = async (id, isApproved) => {
    try {
      await adminAPI.moderateReview(id, { isApproved: !isApproved });
      setReviews((prev) => prev.map((r) => r._id === id ? { ...r, isApproved: !isApproved } : r));
      toast.success('Review updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-6">Reviews</h1>
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {loading ? <PageLoader /> : (
          <div className="divide-y">
            {reviews.map((review) => (
              <div key={review._id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{review.user?.firstName} {review.user?.lastName}</span>
                    <span className="text-yellow-500 text-sm">{'★'.repeat(review.rating)}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${review.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {review.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{review.product?.name}</p>
                  <p className="text-sm mt-1">{review.comment}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => toggleApproval(review._id, review.isApproved)} className="text-xs text-lumina-emerald hover:underline">
                    {review.isApproved ? 'Unapprove' : 'Approve'}
                  </button>
                  <button onClick={() => handleDelete(review._id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminReviews;
