import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface NotificationBubbleProps {
  id: string;
  title: string;
  description?: string;
  time?: string;
  onDismiss?: (id: string) => void;
}

export const NotificationBubble: React.FC<NotificationBubbleProps> = ({ id, title, description, time, onDismiss }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      className="glass-card p-4 pr-10 relative mb-3"
    >
      <div className="font-semibold text-[15px]">{title}</div>
      {description && <div className="text-sm text-on-surface-variant mt-0.5">{description}</div>}
      {time && <div className="text-[11px] text-outline mt-2">{time}</div>}
      {onDismiss && (
        <button 
          onClick={() => onDismiss(id)} 
          className="absolute top-3 right-3 text-on-surface-variant/60 hover:text-on-surface"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </motion.div>
  );
};
