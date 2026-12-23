import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, handleImageFallback } from '../utils/formatters';
import { getApiErrorMessage } from '../api/axios';

export default function ProductCard({ product }) {
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');

  const inStock = product.stock > 0;

  const handleAddToCart = async (event) => {
    event.preventDefault();
    setError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }

    setAdding(true);
    try {
      await addToCart(product.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not add item to cart.'));
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/products/${product.id}`} className="relative block overflow-hidden bg-slate-100">
        <img
          src={product.image}
          alt={product.name}
          onError={handleImageFallback}
          className="h-52 w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm">
          {product.category}
        </span>
        {!inStock && (
          <span className="absolute right-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link
          to={`/products/${product.id}`}
          className="line-clamp-1 text-base font-semibold text-slate-900 transition hover:text-indigo-600"
        >
          {product.name}
        </Link>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div>
            <p className="text-lg font-bold text-slate-900">
              {formatPrice(product.price)}
            </p>
            <p
              className={`text-xs font-medium ${
                product.stock === 0
                  ? 'text-rose-600'
                  : product.stock <= 5
                  ? 'text-amber-600'
                  : 'text-emerald-600'
              }`}
            >
              {product.stock === 0
                ? 'Unavailable'
                : product.stock <= 5
                ? `Only ${product.stock} left`
                : `${product.stock} in stock`}
            </p>
          </div>

          <button
            type="button"
            disabled={!inStock || adding}
            onClick={handleAddToCart}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
              added
                ? 'bg-emerald-600 text-white focus:ring-emerald-500'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500'
            }`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                Added
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                {adding ? 'Adding...' : 'Add'}
              </>
            )}
          </button>
        </div>

        {error && (
          <p className="mt-2 rounded-md bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
