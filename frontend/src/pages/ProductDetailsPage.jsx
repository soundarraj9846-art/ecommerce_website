import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  CheckCircle2,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, handleImageFallback } from '../utils/formatters';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    let active = true;

    async function fetchProduct() {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/products/${id}`);
        if (active) {
          setProduct(data.product);
          setQuantity(data.product.stock > 0 ? 1 : 0);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Product not found.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchProduct();
    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = async () => {
    setFeedback({ type: '', message: '' });
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }

    setAdding(true);
    try {
      await addToCart(product.id, quantity);
      setFeedback({
        type: 'success',
        message: `Added ${quantity} × "${product.name}" to your cart.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Failed to add product to cart.'),
      });
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <Spinner label="Loading product details..." />;
  }

  if (error || !product) {
    return (
      <div className="space-y-4">
        <Alert type="error" message={error || 'Product not found.'} />
        <Link to="/products" className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  const inStock = product.stock > 0;

  return (
    <div className="space-y-6">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <div className="card overflow-hidden p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl bg-slate-100">
            <img
              src={product.image}
              alt={product.name}
              onError={handleImageFallback}
              className="h-80 w-full object-cover sm:h-[420px]"
            />
          </div>

          <div className="flex flex-col">
            <span className="inline-flex w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {product.category}
            </span>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-4 text-3xl font-extrabold text-indigo-700">
              {formatPrice(product.price)}
            </p>

            <div className="mt-3 inline-flex items-center gap-2 text-sm font-semibold">
              {inStock ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="text-rose-600">Out of Stock</span>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
              {product.description}
            </p>

            {/* Quantity & Add to Cart */}
            {inStock && (
              <div className="mt-7 space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-slate-700">Quantity</span>
                  <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[44px] text-center text-sm font-bold text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(product.stock, q + 1))
                      }
                      disabled={quantity >= product.stock}
                      className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={adding}
                    onClick={handleAddToCart}
                    className="btn-primary px-6 py-3"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {adding ? 'Adding to Cart...' : 'Add to Cart'}
                  </button>
                  <Link to="/cart" className="btn-secondary px-6 py-3">
                    View Cart
                  </Link>
                </div>
              </div>
            )}

            {feedback.message && (
              <div className="mt-4">
                <Alert
                  type={feedback.type}
                  message={feedback.message}
                  onClose={() => setFeedback({ type: '', message: '' })}
                />
              </div>
            )}

            <div className="mt-auto grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <Truck className="h-4 w-4 text-indigo-600" />
                Cash on Delivery (Free Shipping)
              </div>
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Verified server-side stock & price
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
