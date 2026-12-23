import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, ShieldCheck, ArrowLeft } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, handleImageFallback } from '../utils/formatters';
import Alert from '../components/Alert';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, resetLocalCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: user?.name || '',
    phone: '',
    deliveryAddress: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim())) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (form.deliveryAddress.trim().length < 10) {
      setError('Please enter your complete delivery address (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        deliveryAddress: form.deliveryAddress.trim(),
      });
      resetLocalCart();
      navigate(`/orders/${data.order.id}`, {
        replace: true,
        state: { justPlaced: true },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not place your order.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="card mx-auto max-w-lg p-10 text-center">
        <h1 className="text-xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-500">
          Add products to your cart before checking out.
        </p>
        <Link to="/products" className="btn-primary mt-6">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter your delivery details and confirm your Cash on Delivery order.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Delivery Form */}
        <form
          onSubmit={handleSubmit}
          className="card space-y-5 p-6 lg:col-span-3"
          noValidate
        >
          <h2 className="text-lg font-bold text-slate-900">Delivery Details</h2>

          {error && <Alert type="error" message={error} />}

          <div>
            <label
              htmlFor="customerName"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Customer Name
            </label>
            <input
              id="customerName"
              name="customerName"
              type="text"
              required
              value={form.customerName}
              onChange={handleChange}
              placeholder="Full name for delivery"
              className="input-field"
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Phone Number
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              value={form.phone}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              className="input-field"
            />
          </div>

          <div>
            <label
              htmlFor="deliveryAddress"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Delivery Address
            </label>
            <textarea
              id="deliveryAddress"
              name="deliveryAddress"
              rows={3}
              required
              value={form.deliveryAddress}
              onChange={handleChange}
              placeholder="House/Flat No., Street, Landmark, City, State, PIN Code"
              className="input-field"
            />
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Banknote className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Payment Method: Cash on Delivery
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Simulated payment mode for college project demo. Pay when your
                  order is delivered to your address.
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || cart.hasStockIssue}
            className="btn-primary w-full py-3"
          >
            {submitting
              ? 'Placing your order...'
              : `Confirm Order (${formatPrice(cart.totalAmount)})`}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Final order total &amp; stock are securely verified on the server.
          </p>
        </form>

        {/* Summary */}
        <div className="lg:col-span-2">
          <div className="card sticky top-24 p-6">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {cart.items.map((item) => (
                <li
                  key={item.product_id}
                  className="flex items-center gap-3 py-3"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={handleImageFallback}
                    className="h-14 w-14 rounded-lg bg-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Qty {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {formatPrice(item.line_total)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-slate-900">
                  {formatPrice(cart.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Delivery</dt>
                <dd className="font-semibold text-emerald-600">Free</dd>
              </div>
              <div className="flex justify-between pt-2 text-base font-extrabold text-slate-900">
                <dt>Total Payable</dt>
                <dd>{formatPrice(cart.totalAmount)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
