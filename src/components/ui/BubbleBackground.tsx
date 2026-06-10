import React from 'react';

interface BubbleBackgroundProps {
  variant?: 'default' | 'call';
  intensity?: number;
}

export const BubbleBackground: React.FC<BubbleBackgroundProps> = ({ variant = 'default', intensity = 5 }) => {
  const bubbles = Array.from({ length: intensity });
  return (
    <>
      <div className={variant === 'call' ? '' : 'mesh-bg'} />
      <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
        {bubbles.map((_, i) => (
          <div
            key={i}
            className="bubble"
            style={{
              width: 90 + ((i * 37) % 110),
              height: 90 + ((i * 37) % 110),
              top: `${(i * 19) % 85}%`,
              left: `${(i * 29) % 92}%`,
              animationDelay: `-${(i % 5) * 4.7}s`,
              opacity: 0.25 + ((i % 4) * 0.12),
            }}
          />
        ))}
      </div>
    </>
  );
};
