import { cn } from '../../utils/helpers';

/**
 * Reusable Badge component.
 * Pass `variant` for preset styles or `className` for custom.
 */
export default function Badge({ children, className = '', dot, ...props }) {
  return (
    <span className={cn('badge', className)} {...props}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', dot)} />}
      {children}
    </span>
  );
}
