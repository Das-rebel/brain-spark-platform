import React from 'react';
import { cn } from '../../lib/utils';

interface GlassmorphismCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'subtle';
  blur?: 'sm' | 'md' | 'lg';
  border?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

const GlassmorphismCard: React.FC<GlassmorphismCardProps> = ({
  children,
  className,
  variant = 'default',
  blur = 'md',
  border = true,
  onClick,
  disabled = false,
}) => {
  const baseClasses = [
    'relative',
    'overflow-hidden',
    'rounded-2xl',
    'transition-all',
    'duration-300',
    'ease-out',
    'backdrop-blur-md',
    'border',
    'border-white/20',
    'shadow-xl',
    'hover:shadow-2xl',
    'hover:scale-[1.02]',
    'active:scale-[0.98]',
    'cursor-pointer',
    'select-none',
  ];

  const variantClasses = {
    default: [
      'bg-white/10',
      'hover:bg-white/15',
      'shadow-white/5',
      'hover:shadow-white/10',
    ],
    elevated: [
      'bg-white/15',
      'hover:bg-white/20',
      'shadow-white/10',
      'hover:shadow-white/15',
      'shadow-2xl',
      'hover:shadow-3xl',
    ],
    subtle: [
      'bg-white/5',
      'hover:bg-white/10',
      'shadow-white/3',
      'hover:shadow-white/5',
    ],
  };

  const blurClasses = {
    sm: 'backdrop-blur-sm',
    md: 'backdrop-blur-md',
    lg: 'backdrop-blur-lg',
  };

  const disabledClasses = disabled ? [
    'opacity-50',
    'cursor-not-allowed',
    'hover:scale-100',
    'hover:shadow-xl',
  ] : [];

  const allClasses = cn(
    baseClasses,
    variantClasses[variant],
    blurClasses[blur],
    disabledClasses,
    className
  );

  return (
    <div
      className={allClasses}
      onClick={!disabled ? onClick : undefined}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (onClick && !disabled) onClick();
        }
      }}
    >
      {/* Background gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/10 pointer-events-none" />
      
      {/* Content */}
      <div className="relative z-10 p-6">
        {children}
      </div>
      
      {/* Subtle border glow effect */}
      {border && (
        <div className="absolute inset-0 rounded-2xl border border-white/10 pointer-events-none" />
      )}
    </div>
  );
};

export default GlassmorphismCard;
