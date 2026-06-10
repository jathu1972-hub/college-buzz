import React from 'react';
import { cn } from '@/lib/utils';

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

export const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(
  ({ className, icon, ...props }, ref) => {
    return (
      <div className="input-group relative group">
        <div className="glass-input relative flex items-center w-full px-5 py-3.5">
          {icon && <span className="mr-3 text-on-surface-variant/70 flex-shrink-0">{icon}</span>}
          <input
            ref={ref}
            className={cn('flex-1 bg-transparent border-none focus:ring-0 text-on-surface placeholder:text-on-surface-variant/50 font-medium text-[15px] outline-none w-full', className)}
            {...props}
          />
        </div>
      </div>
    );
  }
);
GlassInput.displayName = 'GlassInput';
