import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import {
  formatPrice,
  formatDate,
  ORDER_STATUSES,
} from '../utils/formatters';
import OrderStatusBadge from '../components/OrderStatusBadge';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadOrders = useCallback(async (filter) => {
    setLoading(true);
    try {
      const params = filter && filter !== 'All' ? { status: filter } : {};
      const { data } = await api.get('/admin/orders', { params });
      setOrders(data.orders || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Failed to load orders.'),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders(statusFilter);
  }, [statusFilter, loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setFeedback({ type: '', message: '' });
    setUpdatingId(orderId);
    try {
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, {
        status: nextStatus,
      });
      setFeedback({ type: 'success', message: data.message });
      await loadOrders(statusFilter);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not update order status.'),
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Manage Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View all customer orders and update their fulfillment status.
          </p>
        </div>

        <div className="w-full sm:w-52">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
            aria-label="Filter orders by status"
          >
            <option value="All">All Statuses</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {feedback.message && (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback({ type: '', message: '' })}
        />
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <Spinner label="Loading customer orders..." />
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            No orders found for the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Items / Total</th>
                  <th className="px-5 py-3.5">Current Status</th>
                  <th className="px-5 py-3.5">Update Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-mono text-xs font-bold text-indigo-700">
                        {order.order_code}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatDate(order.created_at)}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {order.customer_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.account_email} • {order.phone}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">
                        {formatPrice(order.total_amount)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.item_count} {order.item_count === 1 ? 'item' : 'items'}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
                        aria-label={`Change status for ${order.order_code}`}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/orders/${order.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
