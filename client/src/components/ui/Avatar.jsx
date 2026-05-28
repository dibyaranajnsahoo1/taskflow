import { getInitials, cn } from '../../utils/helpers';

const SIZES = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-14 h-14 text-xl', xl: 'w-20 h-20 text-2xl' };
const RADIUS = { sm: 'rounded-lg', md: 'rounded-xl', lg: 'rounded-2xl', xl: 'rounded-2xl' };

export default function Avatar({ name = '', src = '', size = 'md', className = '' }) {
  return (
    <div className={cn(
      'flex-shrink-0 bg-brand-600 flex items-center justify-center font-bold text-white overflow-hidden',
      SIZES[size], RADIUS[size], className
    )}>
      {src
        ? <img src={src} alt={name} className="w-full h-full object-cover" />
        : getInitials(name)
      }
    </div>
  );
}
