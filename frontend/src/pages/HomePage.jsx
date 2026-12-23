import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  PackageCheck,
  Sparkles,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadHome() {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          api.get('/products'),
          api.get('/products/categories'),
        ]);
        if (active) {
          setProducts((productsRes.data.products || []).slice(0, 8));
          setCategories(categoriesRes.data.categories || []);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load featured products.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-14">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 px-6 py-14 text-white shadow-soft sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-72 w-72 rounded-full bg-violet-400/20 blur-3xl" />

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-50 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Smart, Simple Shopping
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Everyday essentials, delivered with ease.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-indigo-100 sm:text-lg">
            Discover curated electronics, fashion, books, and home favorites at
            transparent prices. Pay easily with Cash on Delivery and track every
            order step-by-step.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              Browse Products
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Truck,
            title: 'Cash on Delivery',
            desc: 'Pay comfortably when your order arrives at your doorstep.',
          },
          {
            icon: ShieldCheck,
            title: 'Secure Checkout',
            desc: 'Protected with JWT authentication and server-verified pricing.',
          },
          {
            icon: PackageCheck,
            title: 'Live Order Tracking',
            desc: 'Follow your order from Pending to Delivered anytime.',
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card flex items-start gap-4 p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-500">{desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Shop by Category
            </h2>
            <Link
              to="/products"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all →
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {categories.map((category) => (
              <Link
                key={category}
                to={`/products?category=${encodeURIComponent(category)}`}
                className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {category}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Popular picks ready to ship from our catalog.
            </p>
          </div>
          <Link
            to="/products"
            className="hidden items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 sm:inline-flex"
          >
            Explore all products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {error && <Alert type="error" message={error} />}

        {loading ? (
          <Spinner label="Loading featured products..." />
        ) : products.length === 0 ? (
          <div className="card p-10 text-center text-slate-500">
            No products available yet. An admin can add products from the Admin
            Dashboard.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
