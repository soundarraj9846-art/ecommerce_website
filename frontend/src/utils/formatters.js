export function formatPrice(amount) {
  const numeric = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function formatDate(dateString) {
  if (!dateString) return '';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateString));
}

export const ORDER_STATUSES = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const ORDER_PROGRESS_STEPS = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
];

export function getStatusClasses(status) {
  switch (status) {
    case 'Pending':
      return 'bg-amber-50 text-amber-700 ring-amber-600/20';
    case 'Processing':
      return 'bg-sky-50 text-sky-700 ring-sky-600/20';
    case 'Shipped':
      return 'bg-indigo-50 text-indigo-700 ring-indigo-600/20';
    case 'Delivered':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-700 ring-rose-600/20';
    default:
      return 'bg-slate-100 text-slate-700 ring-slate-600/20';
  }
}

export function handleImageFallback(event) {
  if (event.currentTarget.dataset.fallbackApplied) return;
  event.currentTarget.dataset.fallbackApplied = 'true';
  event.currentTarget.src = '/images/placeholder.svg';
}
