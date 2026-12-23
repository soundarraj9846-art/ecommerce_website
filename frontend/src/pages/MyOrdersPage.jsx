import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import { formatPrice, formatDate } from '../utils/formatters';
import OrderStatusBadge from '../components/OrderStatusBadge';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        const { data } = await api.get('/orders/my');
        if (active) {
          setOrders(data.orders || []);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Could not load your orders.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Spinner label="Loading your orders..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View your order history and click any order to track its live status.
        </p>
      </div>

      {error && <Alert type="error" message={error} />}

      {orders.length === 0 ? (
        <div className="card flex flex-col items-center p-12 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Package className="h-8 w-8" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-slate-900">No orders yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            When you place an order, it will show up here for easy tracking.
          </p>
          <Link to="/products" className="btn-primary mt-6">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="card flex flex-col gap-4 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-indigo-700">
                    {order.order_code}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="text-sm text-slate-600">
                  Placed on {formatDate(order.created_at)} • {order.item_count}{' '}
                  {order.item_count === 1 ? 'item' : 'items'} •{' '}
                  {order.payment_method}
                </p>
                <p className="text-xs text-slate-500">
                  Deliver to: {order.customer_name} — {order.delivery_address}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <p className="text-lg font-extrabold text-slate-900">
                  {formatPrice(order.total_amount)}
                </p>
                <Link
                  to={`/orders/${order.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Track Order
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
