import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingBag,
  Users,
  IndianRupee,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import { formatPrice, formatDate } from '../utils/formatters';
import OrderStatusBadge from '../components/OrderStatusBadge';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadStats() {
      try {
        const res = await api.get('/admin/stats');
        if (active) {
          setData(res.data);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load dashboard stats.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Spinner label="Loading admin dashboard..." />;
  }

  const stats = data?.stats || {
    totalProducts: 0,
    totalOrders: 0,
    registeredUsers: 0,
    totalSales: 0,
    pendingOrders: 0,
  };

  const cards = [
    {
      label: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      sub: `${stats.pendingOrders} pending`,
      icon: ShoppingBag,
      color: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Registered Users',
      value: stats.registeredUsers,
      icon: Users,
      color: 'bg-violet-50 text-violet-700',
    },
    {
      label: 'Completed Sales',
      value: formatPrice(stats.totalSales),
      sub: 'From Delivered orders',
      icon: IndianRupee,
      color: 'bg-emerald-50 text-emerald-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Overview of ShopEase inventory, users, orders, and completed sales.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/admin/products" className="btn-primary">
            Manage Products
          </Link>
          <Link to="/admin/orders" className="btn-secondary">
            Manage Orders
          </Link>
        </div>
      </div>

      {error && <Alert type="error" message={error} />}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {value}
                </p>
                {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
              </div>
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}
              >
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Orders */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {!data?.recentOrders?.length ? (
            <p className="mt-6 text-sm text-slate-500">No orders placed yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500">
                    <th className="py-3 pr-4">Order ID</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Total</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-mono text-xs font-bold text-indigo-700">
                        <Link to={`/orders/${order.id}`} className="hover:underline">
                          {order.order_code}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 font-medium text-slate-800">
                        {order.customer_name}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        {formatPrice(order.total_amount)}
                      </td>
                      <td className="py-3 pr-4">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="whitespace-nowrap py-3 text-xs text-slate-500">
                        {formatDate(order.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock */}
        <div className="card p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-bold text-slate-900">Low Stock Alert</h2>
          </div>

          {!data?.lowStockProducts?.length ? (
            <p className="mt-4 text-sm text-emerald-700">
              All products have healthy stock levels (above 10 units).
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {data.lowStockProducts.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-semibold text-slate-800">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-500">{product.category}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      product.stock === 0
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {product.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}

          <Link
            to="/admin/products"
            className="btn-secondary mt-5 w-full text-xs"
          >
            Update Inventory
          </Link>
        </div>
      </div>
    </div>
  );
}
