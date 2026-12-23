import { Check, Clock, Package, Truck, Home, XCircle } from 'lucide-react';
import { ORDER_PROGRESS_STEPS } from '../utils/formatters';

const STEP_ICONS = {
  Pending: Clock,
  Processing: Package,
  Shipped: Truck,
  Delivered: Home,
};

export default function OrderTimeline({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-4 text-rose-700">
        <XCircle className="h-6 w-6 shrink-0" />
        <div>
          <p className="font-semibold">Order Cancelled</p>
          <p className="text-sm text-rose-600">
            This order has been cancelled and any reserved stock has been restored.
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = ORDER_PROGRESS_STEPS.indexOf(status);

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {ORDER_PROGRESS_STEPS.map((step, index) => {
        const Icon = STEP_ICONS[step];
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <div key={step} className="relative flex flex-col items-center text-center">
            {index < ORDER_PROGRESS_STEPS.length - 1 && (
              <div
                className={`absolute left-1/2 top-5 hidden h-0.5 w-full sm:block ${
                  index < currentIndex ? 'bg-indigo-600' : 'bg-slate-200'
                }`}
              />
            )}

            <div
              className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition ${
                isCompleted
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : isCurrent
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-4 ring-indigo-100'
                  : 'border-slate-200 bg-white text-slate-400'
              }`}
            >
              {isCompleted ? (
                <Check className="h-5 w-5" />
              ) : (
                <Icon className="h-5 w-5" />
              )}
            </div>

            <p
              className={`mt-2.5 text-sm font-semibold ${
                isCompleted || isCurrent ? 'text-slate-900' : 'text-slate-400'
              }`}
            >
              {step}
            </p>
            <p className="text-xs text-slate-500">
              {isCompleted
                ? 'Completed'
                : isCurrent
                ? 'Current Stage'
                : 'Upcoming'}
            </p>
          </div>
        );
      })}
    </div>
  );
}
