import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ChevronRight, Grid3X3, List } from 'lucide-react';
import { productAPI, categoryAPI } from '../services';
import ProductCard from '../components/products/ProductCard';
import { PageLoader, EmptyState } from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');

  const page = searchParams.get('page') || 1;
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'featured';
  const featured = searchParams.get('featured') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';

  useEffect(() => {
    categoryAPI.getAll().then(({ data }) => setCategories(data.data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 12, sort, status: 'active' };
    if (search) params.search = search;
    if (category) params.category = category;
    if (featured) params.featured = featured;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (minRating) params.minRating = minRating;

    productAPI.getAll(params)
      .then(({ data }) => {
        setProducts(data.data.products);
        setPagination(data.data.pagination);
      })
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  }, [page, search, category, sort, featured, minPrice, maxPrice, minRating]);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  };

  const categoryName = categories.find((c) => c.slug === category)?.name || 'All Products';

  return (
    <div className="bg-lumina-beige min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumbs */}
        <nav className="text-xs text-lumina-muted mb-4 flex items-center gap-1">
          <Link to="/" className="hover:text-lumina-green">Home</Link>
          <ChevronRight size={12} />
          <Link to="/categories" className="hover:text-lumina-green">Categories</Link>
          {category && (
            <>
              <ChevronRight size={12} />
              <span className="text-lumina-dark font-medium">{categoryName}</span>
            </>
          )}
        </nav>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 shrink-0">
            <div className="bg-white rounded-lg p-5 space-y-6 sticky top-24">
              <div>
                <h3 className="font-semibold text-sm mb-3">Categories</h3>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <label key={cat._id} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={category === cat.slug}
                        onChange={() => updateParam('category', category === cat.slug ? '' : cat.slug)}
                        className="rounded text-lumina-green"
                      />
                      {cat.name}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-sm mb-3">Price Range</h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="$ Min"
                    value={minPrice}
                    onChange={(e) => updateParam('minPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-lumina-border rounded text-sm outline-none"
                  />
                  <input
                    type="number"
                    placeholder="$ Max"
                    value={maxPrice}
                    onChange={(e) => updateParam('maxPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-lumina-border rounded text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-sm mb-3">Rating</h3>
                {[4, 3, 2, 1].map((rating) => (
                  <label key={rating} className="flex items-center gap-2 text-sm mb-2 cursor-pointer">
                    <input
                      type="radio"
                      name="rating"
                      checked={minRating === String(rating)}
                      onChange={() => updateParam('minRating', String(rating))}
                      className="text-lumina-green"
                    />
                    {rating} stars & Up
                  </label>
                ))}
              </div>

              <button
                onClick={() => setSearchParams({})}
                className="w-full py-2 text-sm border border-lumina-border rounded hover:bg-gray-50"
              >
                Clear All Filters
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold">{categoryName}</h1>
                <p className="text-sm text-lumina-muted mt-1">
                  Showing {products.length} of {pagination.total || 0} products
                </p>
              </div>
              <div className="flex items-center gap-4">
                <select
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="text-sm border border-lumina-border rounded px-3 py-2 outline-none bg-white"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating-desc">Highest Rated</option>
                </select>
                <div className="flex border border-lumina-border rounded overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 ${viewMode === 'grid' ? 'bg-gray-100' : ''}`}
                  >
                    <Grid3X3 size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 ${viewMode === 'list' ? 'bg-gray-100' : ''}`}
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <PageLoader />
            ) : products.length === 0 ? (
              <EmptyState
                title="No products found"
                description="Try adjusting your filters or search terms."
                action={<Button onClick={() => setSearchParams({})}>Clear Filters</Button>}
              />
            ) : (
              <>
                <div className={`grid gap-4 lg:gap-6 ${viewMode === 'grid' ? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {pagination.pages > 1 && (
                  <div className="flex justify-center gap-2 mt-10">
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => updateParam('page', String(p))}
                        className={`w-9 h-9 rounded text-sm font-medium ${
                          Number(page) === p
                            ? 'bg-lumina-green text-white'
                            : 'border border-lumina-border hover:bg-gray-50'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
