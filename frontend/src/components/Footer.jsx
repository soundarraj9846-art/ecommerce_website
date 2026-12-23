import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Truck, Headphones } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              to="/"
              className="flex items-center gap-2 text-lg font-extrabold text-slate-900"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <span>
                Shop<span className="text-indigo-600">Ease</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              A clean, beginner-friendly online shopping platform built with React,
              Express, and MySQL for everyday essentials.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Quick Links</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/products" className="hover:text-indigo-600">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-indigo-600">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-indigo-600">
                  My Orders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Account</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/login" className="hover:text-indigo-600">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-indigo-600">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Why ShopEase?</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-indigo-600" />
                Cash on Delivery available
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Secure JWT authentication
              </li>
              <li className="flex items-center gap-2">
                <Headphones className="h-4 w-4 text-indigo-600" />
                Real-time order tracking
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} ShopEase — B.Tech College Full-Stack Project.
        </div>
      </div>
    </footer>
  );
}
