import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Phone, User, Banknote } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  formatPrice,
  formatDate,
  handleImageFallback,
} from '../utils/formatters';
import OrderStatusBadge from '../components/OrderStatusBadge';
import OrderTimeline from '../components/OrderTimeline';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

export default function OrderTrackingPage() {
  const { id } = useParams();
  const location = useLocation();
  const { isAdmin } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const justPlaced = Boolean(location.state?.justPlaced);

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/orders/${id}`);
        if (active) {
          setOrder(data.order);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Unable to load order details.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrder();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <Spinner label="Loading order details..." />;
  }

  if (error || !order) {
    return (
      <div className="space-y-4">
        <Alert type="error" message={error || 'Order not found.'} />
        <Link to={isAdmin ? '/admin/orders' : '/orders'} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to={isAdmin ? '/admin/orders' : '/orders'}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {isAdmin ? 'Manage Orders' : 'My Orders'}
      </Link>

      {justPlaced && (
        <Alert
          type="success"
          message={`Thank you! Your order ${order.order_code} has been placed successfully with Cash on Delivery.`}
        />
      )}

      {/* Header & Timeline */}
      <div className="card space-y-6 p-6 sm:p-8">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Order ID
            </p>
            <h1 className="font-mono text-2xl font-extrabold text-indigo-700">
              {order.order_code}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Placed on {formatDate(order.created_at)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <OrderStatusBadge status={order.status} />
            <span className="text-xl font-extrabold text-slate-900">
              {formatPrice(order.total_amount)}
            </span>
          </div>
        </div>

        <div>
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-slate-500">
            Delivery Progress
          </h2>
          <OrderTimeline status={order.status} />
        </div>
      </div>

      {/* Items & Shipping */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Items Ordered</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-4">
                <img
                  src={item.product_image}
                  alt={item.product_name}
                  onError={handleImageFallback}
                  className="h-16 w-16 rounded-xl bg-slate-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${item.product_id}`}
                    className="font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {item.product_name}
                  </Link>
                  <p className="text-xs text-slate-500">{item.product_category}</p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {item.quantity} × {formatPrice(item.price)}
                  </p>
                </div>
                <p className="text-sm font-extrabold text-slate-900">
                  {formatPrice(item.line_total)}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-base font-extrabold text-slate-900">
            <span>Total Amount</span>
            <span>{formatPrice(order.total_amount)}</span>
          </div>
        </div>

        <div className="card h-fit space-y-4 p-6">
          <h2 className="text-lg font-bold text-slate-900">Delivery Info</h2>
          <div className="space-y-3 text-sm text-slate-600">
            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div>
                <p className="font-semibold text-slate-900">
                  {order.customer_name}
                </p>
                <p className="text-xs text-slate-500">{order.account_email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-indigo-600" />
              <span>{order.phone}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <span>{order.delivery_address}</span>
            </div>
            <div className="flex items-center gap-2.5 border-t border-slate-100 pt-3">
              <Banknote className="h-4 w-4 shrink-0 text-emerald-600" />
              <span className="font-semibold text-slate-800">
                {order.payment_method}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
