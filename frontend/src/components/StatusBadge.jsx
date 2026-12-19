import { STATUS_LABELS } from '../utils/format.js';

export default function StatusBadge({ status }) {
  const [label, cls] = STATUS_LABELS[status] || [status, 'bg-slate-100 text-slate-700'];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{label}</span>;
}
