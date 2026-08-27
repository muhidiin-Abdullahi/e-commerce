import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { categoryAPI } from '../services';
import { PageLoader } from '../components/ui/LoadingSpinner';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryAPI.getAll()
      .then(({ data }) => setCategories(data.data.categories))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Categories</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat._id}
            to={`/shop?category=${cat.slug}`}
            className="group block bg-lumina-beige rounded-lg p-6 text-center hover:bg-lumina-mint transition-colors"
          >
            <h3 className="font-semibold group-hover:text-lumina-green">{cat.name}</h3>
            {cat.description && <p className="text-xs text-lumina-muted mt-2">{cat.description}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoriesPage;
