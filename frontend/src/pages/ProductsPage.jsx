import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'All'
  );
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load distinct categories once
  useEffect(() => {
    api
      .get('/products/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async (search, category, sort) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category && category !== 'All') params.category = category;
      if (sort && sort !== 'newest') params.sort = sort;

      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load products.'));
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce search typing while updating immediately on category/sort change
  useEffect(() => {
    const timer = setTimeout(() => {
      const nextParams = {};
      if (searchInput.trim()) nextParams.search = searchInput.trim();
      if (selectedCategory !== 'All') nextParams.category = selectedCategory;
      if (sortBy !== 'newest') nextParams.sort = sortBy;
      setSearchParams(nextParams, { replace: true });
      fetchProducts(searchInput, selectedCategory, sortBy);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchInput, selectedCategory, sortBy, fetchProducts, setSearchParams]);

  const clearFilters = () => {
    setSearchInput('');
    setSelectedCategory('All');
    setSortBy('newest');
  };

  const hasActiveFilters =
    searchInput.trim() !== '' || selectedCategory !== 'All' || sortBy !== 'newest';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            All Products
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search by name, filter by category, and sort by price.
          </p>
        </div>
        {!loading && (
          <p className="text-sm font-medium text-slate-600">
            Showing <span className="font-bold text-slate-900">{products.length}</span>{' '}
            {products.length === 1 ? 'product' : 'products'}
          </p>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="card p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products by name..."
              className="input-field pl-10"
              aria-label="Search products"
            />
          </div>

          <div className="relative md:col-span-3">
            <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field pl-10"
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field"
              aria-label="Sort products"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 flex items-center justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {error && <Alert type="error" message={error} />}

      {loading ? (
        <Spinner label="Loading products..." />
      ) : products.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-lg font-semibold text-slate-800">No products found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try changing your search keywords or selecting another category.
          </p>
          {hasActiveFilters && (
            <button type="button" onClick={clearFilters} className="btn-primary mt-5">
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
