import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice, handleImageFallback } from '../utils/formatters';
import { getApiErrorMessage } from '../api/axios';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

export default function CartPage() {
  const { cart, loading, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const handleQtyChange = async (productId, nextQty) => {
    setError('');
    setBusyId(productId);
    try {
      await updateQuantity(productId, nextQty);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update quantity.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (productId) => {
    setError('');
    setBusyId(productId);
    try {
      await removeFromCart(productId);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not remove item.'));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <Spinner label="Loading your cart..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review items and adjust quantities before checkout.
          </p>
        </div>
        <Link
          to="/products"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          ← Continue Shopping
        </Link>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {cart.hasStockIssue && (
        <Alert
          type="error"
          message="Some items in your cart exceed available stock or are out of stock. Please adjust them before proceeding to checkout."
        />
      )}

      {cart.items.length === 0 ? (
        <div className="card flex flex-col items-center p-12 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <ShoppingBag className="h-8 w-8" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Your cart is empty
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Looks like you haven&apos;t added anything yet. Explore our catalog to
            find something you like.
          </p>
          <Link to="/products" className="btn-primary mt-6">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => {
              const isBusy = busyId === item.product_id;
              return (
                <div
                  key={item.product_id}
                  className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/products/${item.product_id}`}
                    className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-24"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={handleImageFallback}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/products/${item.product_id}`}
                      className="font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-slate-500">{item.category}</p>
                    <p className="mt-1 text-sm font-bold text-slate-800">
                      {formatPrice(item.price)} each
                    </p>
                    {(item.out_of_stock || item.exceeds_stock) && (
                      <p className="mt-1 text-xs font-semibold text-rose-600">
                        {item.out_of_stock
                          ? 'Currently out of stock'
                          : `Only ${item.stock} available in stock`}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                      <button
                        type="button"
                        disabled={isBusy || item.quantity <= 1}
                        onClick={() =>
                          handleQtyChange(item.product_id, item.quantity - 1)
                        }
                        className="p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[34px] text-center text-sm font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isBusy || item.quantity >= item.stock}
                        onClick={() =>
                          handleQtyChange(item.product_id, item.quantity + 1)
                        }
                        className="p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-base font-extrabold text-slate-900">
                        {formatPrice(item.line_total)}
                      </span>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemove(item.product_id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title="Remove item"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24 p-6">
              <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

              <dl className="mt-4 space-y-3 border-b border-slate-100 pb-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <dt>Subtotal ({cart.totalItems} items)</dt>
                  <dd className="font-semibold text-slate-900">
                    {formatPrice(cart.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt>Delivery Charges</dt>
                  <dd className="font-semibold text-emerald-600">Free</dd>
                </div>
              </dl>

              <div className="mt-4 flex justify-between text-base font-extrabold text-slate-900">
                <span>Total Amount</span>
                <span>{formatPrice(cart.totalAmount)}</span>
              </div>

              <button
                type="button"
                disabled={cart.hasStockIssue}
                onClick={() => navigate('/checkout')}
                className="btn-primary mt-6 w-full py-3"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="mt-3 text-center text-xs text-slate-500">
                Simulated payment: Cash on Delivery
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
