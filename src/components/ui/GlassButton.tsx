import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GlassButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'ghost';
  children: React.ReactNode;
}

export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ className, variant = 'primary', children, ...props }, ref) => {
    const base = 'touch-target inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-full transition-all active:scale-[0.96] disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50';

    const variants = {
      primary: 'glass-button btn-magnetic text-[#fdf9ff]',
      secondary: 'bg-white/5 hover:bg-white/10 text-on-surface border border-white/10 rounded-full',
      ghost: 'bg-transparent hover:bg-white/5 text-on-surface-variant',
    };

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: variant === 'primary' ? 1.02 : 1.01 }}
        whileTap={{ scale: 0.965 }}
        className={cn(base, variants[variant], className)}
        {...props}
      >
        {children}
        {variant === 'primary' && <span className="shimmer absolute inset-0" aria-hidden />}
      </motion.button>
    );
  }
);
GlassButton.displayName = 'GlassButton';
