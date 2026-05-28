import { cn } from '../../utils/helpers';

export default function Spinner({ size = 'md', className = '' }) {
  const s = { sm: 'w-4 h-4 border-2', md: 'w-6 h-6 border-2', lg: 'w-9 h-9 border-[3px]' };
  return (
    <div className={cn('rounded-full border-brand-600 border-t-transparent animate-spin', s[size], className)} />
  );
}

export function PageSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-gray-950">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg" />
        <span className="text-sm text-gray-400 font-medium">Loading…</span>
      </div>
    </div>
  );
}
